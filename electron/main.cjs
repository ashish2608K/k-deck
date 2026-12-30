
const { ipcMain, shell } = require("electron");
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");

ipcMain.handle("nexdeck:launch-action", async (_event, action) => {
  try {
    if (!action || typeof action !== "object") {
      throw new Error("Invalid action.");
    }

    const { type, value, browser } = action;

    if (type === "url") {
      const url = new URL(value);

      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error("Only HTTP and HTTPS links are allowed.");
      }

      if (browser === "chrome") {
        const chromePaths = [
          path.join(
            process.env.PROGRAMFILES || "",
            "Google/Chrome/Application/chrome.exe"
          ),
          path.join(
            process.env["PROGRAMFILES(X86)"] || "",
            "Google/Chrome/Application/chrome.exe"
          ),
          path.join(
            process.env.LOCALAPPDATA || "",
            "Google/Chrome/Application/chrome.exe"
          ),
        ];

        const chromePath = chromePaths.find((p) => fs.existsSync(p));

        if (chromePath) {
          execFile(chromePath, [url.href]);
          return { success: true };
        }
      }

      await shell.openExternal(url.href);
      return { success: true };
    }

    // Open multiple websites
    if (type === "multi") {
      const urls = value
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean);

      for (const item of urls) {
        const url = new URL(item);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid website URL.");
        }

        await shell.openExternal(url.href);
      }

      return { success: true };
    }

    // Open folders
    if (type === "folder") {
      if (typeof value !== "string" || !path.isAbsolute(value)) {
        throw new Error("Enter a valid absolute folder path.");
      }

      if (!fs.existsSync(value)) {
        throw new Error("Folder does not exist.");
      }

      const error = await shell.openPath(value);

      if (error) throw new Error(error);

      return { success: true };
    }

    if (type === "application") {
      const applications = {
        code: "code",
        wt: "wt",
      };

      const appName = applications[value];

      if (!appName) {
        throw new Error("This application is not supported yet.");
      }

      execFile(
        "where.exe",
        [appName],
        (error, stdout) => {
          if (error || !stdout.trim()) return;

          const executable = stdout.trim().split(/\r?\n/)[0];

          execFile(executable, [], (launchError) => {
            if (launchError) {
              console.error("Application launch failed:", launchError);
            }
          });
        }
      );

      return { success: true };
    }

    throw new Error("Unsupported action type.");
  } catch (error) {
    console.error("NEXDECK action error:", error);

    return {
      success: false,
      error: error.message,
    };
  }
});
