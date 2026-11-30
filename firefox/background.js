// Firefox shows apps as native sidebar pages: the dock swaps the panel to the
// app's URL. Closing OmniBar with the toolbar button or Alt+Z swaps it back, so
// the next open shows the dock without jumping straight to the default app.
const dockUrl = browser.runtime.getURL('sidebar.html');
const returnedKey = windowId => `returned:${windowId}`;

function toggle(windowId) {
  // sidebarAction.toggle only works synchronously inside the user's input event.
  browser.sidebarAction.toggle();
  resetPanel(windowId).catch(console.error);
}

async function resetPanel(windowId) {
  if (await browser.sidebarAction.getPanel({ windowId }) === dockUrl) return;
  await browser.storage.session.set({ [returnedKey(windowId)]: true });
  await browser.sidebarAction.setPanel({ windowId, panel: null });
}

async function openApp({ windowId, url, startup }) {
  const key = returnedKey(windowId);
  const { [key]: returned } = await browser.storage.session.get(key);
  await browser.storage.session.remove(key);
  if (startup && returned) return;
  const panel = new URL(url);
  if (!['http:', 'https:'].includes(panel.protocol)) return;
  await browser.sidebarAction.setPanel({ windowId, panel: panel.href });
}

browser.action.onClicked.addListener(tab => toggle(tab.windowId));

browser.commands.onCommand.addListener((command, tab) => {
  if (command === 'toggle-sidebar') toggle(tab.windowId);
});

browser.runtime.onMessage.addListener((message, sender) => {
  if (message.type === 'open-app' && sender.url === dockUrl) return openApp(message);
});
