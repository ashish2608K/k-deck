
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("nexdeck", {
  platform: process.platform,

  getAppInfo: () => ({
    name: "NEXDECK",
    version: "1.0.0"
  })
});
