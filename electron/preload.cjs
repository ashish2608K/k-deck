
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nexdeck", {
    launchAction: (action) =>
        ipcRenderer.invoke("nexdeck:launch-action", action),
    pickApp: () => ipcRenderer.invoke("nexdeck:pick-app"),
    listApps: () => ipcRenderer.invoke("nexdeck:list-apps"),
});
