
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nexdeck", {
  launchAction: (action) =>
    ipcRenderer.invoke("nexdeck:launch-action", action),
});
