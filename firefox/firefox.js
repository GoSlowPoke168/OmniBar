// Loaded after sidebar.js in the Firefox build, so this openApp replaces the
// framed one: the app takes over the sidebar as a native page instead.
async function openApp(app, { startup = false } = {}) {
  const { id } = await browser.windows.getCurrent();
  await browser.runtime.sendMessage({ type: 'open-app', windowId: id, url: app.url, startup });
}
