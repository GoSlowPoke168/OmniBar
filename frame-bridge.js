// Lets the OmniBar sidebar type a prompt into the chat box of the app loaded in its frame.
const bridgeOrigin = new URL(chrome.runtime.getURL('')).origin;

// Signs an app needs a sign-in (or a check) in its own tab: an error response (e.g. ChatGPT's 403),
// a Google sign-in page, or one of these messages shown by the app.
const SIGNIN_HOSTS = ['accounts.google.com'];
const SIGNIN_TEXT = /can’t (run|finish) in an embedded view|Max challenge attempts exceeded/i;
// Only alert boxes and short error-style pages are checked, so a chat's message history is never read.
const SHORT_PAGE_CHARS = 1500;

const TYPING_BOXES = 'textarea, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]';

// A box OmniBar can type a prompt into: visible, editable, not a tiny hidden helper, and not part of a site's search form.
function isChatBox(el) {
  return !el.disabled && !el.readOnly && el.offsetWidth >= 50 && el.offsetHeight >= 14
    && el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    && !el.closest('[role="search"], search');
}

function hasSignInError(doc) {
  if ([...doc.querySelectorAll('[role="alert"]')].some(el => SIGNIN_TEXT.test(el.textContent))) return true;
  const text = doc.body?.innerText ?? '';
  return text.length <= SHORT_PAGE_CHARS && SIGNIN_TEXT.test(text);
}

if (window.top !== window && location.ancestorOrigins?.[0] === bridgeOrigin) {
  // This runs from the start of the load, so "ready" goes out the moment the content is parsed, ahead of
  // the app's own startup code; the load event can wait seconds longer on background extras.
  const whenContentReady = fn => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();
  whenContentReady(() => window.parent.postMessage({ type: 'omnibar-frame-ready' }, bridgeOrigin));
  let signInNeeded = false;
  const notifySignIn = () => {
    signInNeeded = true;
    window.parent.postMessage({ type: 'omnibar-signin-needed' }, bridgeOrigin);
  };
  const status = performance.getEntriesByType('navigation')[0]?.responseStatus ?? 0;

  if (status >= 400 || SIGNIN_HOSTS.includes(location.hostname)) {
    notifySignIn();
  } else {
    let pending = false;
    const check = () => {
      pending = false;
      if (!hasSignInError(document)) return;
      observer.disconnect();
      notifySignIn();
    };
    const observer = new MutationObserver(() => {
      if (!pending) { pending = true; setTimeout(check, 500); }
    });
    observer.observe(document, { childList: true, subtree: true, characterData: true });
    check();
    setTimeout(() => observer.disconnect(), 30000);
  }

  // Lets the sidebar show Summarize/Ask only on pages with a chat box, re-checked as the page changes.
  let reportedChatBox = null;
  const reportChatBox = () => {
    const present = !!findInput();
    if (present === reportedChatBox) return;
    reportedChatBox = present;
    window.parent.postMessage({ type: 'omnibar-chat-box', present }, bridgeOrigin);
  };
  let chatBoxTimer = 0;
  new MutationObserver(() => {
    if (!chatBoxTimer) chatBoxTimer = setTimeout(() => { chatBoxTimer = 0; reportChatBox(); }, 500);
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'disabled'] });
  whenContentReady(reportChatBox);

  // The Navigation API covers this frame's own history, which the sidebar's back/forward buttons drive.
  const nav = window.navigation;
  const postNavState = () => window.parent.postMessage(
    { type: 'omnibar-nav-state', canGoBack: !!nav?.canGoBack, canGoForward: !!nav?.canGoForward }, bridgeOrigin);
  if (nav) {
    postNavState();
    nav.addEventListener('currententrychange', postNavState);
  }

  window.addEventListener('message', e => {
    if (e.origin !== bridgeOrigin) return;
    if (e.data?.type === 'omnibar-nav' && nav && ['back', 'forward'].includes(e.data.dir)) {
      const { committed, finished } = nav[e.data.dir]();
      committed.catch(() => { });
      finished.catch(() => { });
    }
    if (e.data?.type === 'omnibar-goto' && typeof e.data.url === 'string') goTo(e.data.url);
    // A page preloaded while hidden repeats its reports once the sidebar shows it.
    if (e.data?.type === 'omnibar-report') {
      window.parent.postMessage({ type: 'omnibar-frame-ready' }, bridgeOrigin);
      reportedChatBox = null;
      reportChatBox();
      if (nav) postNavState();
      if (signInNeeded) notifySignIn();
    }
    if (e.data?.type !== 'omnibar-insert') return;
    insertPrompt(e.data.text, e.data.send).then(ok => {
      window.parent.postMessage({ type: 'omnibar-insert-result', ok }, bridgeOrigin);
    });
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Same-site jumps go through the app's own router, which switches views without reloading.
// If the page doesn't react within a second (no router listening), it loads the address normally.
function goTo(url) {
  const target = new URL(url, location.href);
  if (target.origin !== location.origin) return location.assign(target.href);
  let changed = false;
  const observer = new MutationObserver(() => { changed = true; observer.disconnect(); });
  observer.observe(document.body, { childList: true, subtree: true });
  history.pushState(null, '', target.href);
  dispatchEvent(new PopStateEvent('popstate', { state: null }));
  setTimeout(() => {
    observer.disconnect();
    if (changed) return;
    // Undo the pushed address first; loading over it would merge both pages into one history step.
    addEventListener('popstate', () => location.assign(target.href), { once: true });
    history.back();
  }, 1000);
}

function findInput() {
  const active = document.activeElement;
  if (active?.matches(TYPING_BOXES) && isChatBox(active)) return active;
  const area = el => el.offsetWidth * el.offsetHeight;
  return [...document.querySelectorAll(TYPING_BOXES)]
    .filter(isChatBox)
    .sort((a, b) => area(b) - area(a))[0];
}

function findSendButton(input) {
  let node = input;
  for (let i = 0; i < 8 && node; i++, node = node.parentElement) {
    const btn = node.querySelector('button[aria-label*="send" i], button[data-testid*="send" i]');
    if (btn && !btn.disabled) return btn;
  }
  return null;
}

async function insertPrompt(text, send) {
  let input;
  for (let i = 0; i < 20 && !(input = findInput()); i++) await sleep(250);
  if (!input) return false;

  input.focus();
  if (input.tagName === 'TEXTAREA') input.select();
  else document.execCommand('selectAll');
  document.execCommand('insertText', false, text);

  if (send) {
    await sleep(300);
    const btn = findSendButton(input);
    if (btn) btn.click();
    else input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
  }
  return true;
}
