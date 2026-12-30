// electron/handlers/actionHandler.cjs
const { ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const env = process.env
const under = (base, rest) => (base ? path.join(base, rest) : null)
const findFile = (list) => list.find((p) => p && fs.existsSync(p))

const chromePath = () =>
  findFile([env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA]
    .map((b) => under(b, 'Google/Chrome/Application/chrome.exe')))

// Approved apps only. `code` on PATH is a .cmd script, so we launch Code.exe itself.
const apps = {
  code: () => findFile([
    under(env.LOCALAPPDATA, 'Programs/Microsoft VS Code/Code.exe'),
    under(env.PROGRAMFILES, 'Microsoft VS Code/Code.exe'),
  ]),
  wt: () => 'wt.exe', // Windows app alias, resolved through PATH
}

// Resolves only once Windows has actually started the process.
const run = (file, args = []) =>
  new Promise((resolve, reject) => {
    const child = spawn(file, args, { detached: true, stdio: 'ignore' })
    child.once('error', reject)
    child.once('spawn', () => { child.unref(); resolve() })
  })

function webUrl(value) {
  const url = new URL(String(value).trim())
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only HTTP and HTTPS links are allowed.')
  return url.href
}

async function launch({ type, value, browser } = {}) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('This button has nothing to open.')

  if (type === 'url') {
    const url = webUrl(value)
    const chrome = browser === 'chrome' && chromePath()
    return chrome ? run(chrome, [url]) : shell.openExternal(url)
  }
  if (type === 'multi') {
    const urls = value.split('\n').filter((line) => line.trim()).map(webUrl) // validate all first
    for (const url of urls) await shell.openExternal(url)
    return
  }
  if (type === 'folder') {
    // Directories only: openPath on a file would run an .exe or .bat.
    if (!path.isAbsolute(value) || !fs.existsSync(value) || !fs.statSync(value).isDirectory()) {
      throw new Error('Choose an existing folder.')
    }
    const error = await shell.openPath(value)
    if (error) throw new Error(error)
    return
  }
  if (type === 'application') {
    const file = Object.hasOwn(apps, value) && apps[value]()
    if (!file) throw new Error('That app is not supported or was not found.')
    return run(file)
  }
  throw new Error('Unsupported action type.')
}

module.exports = function registerActions() {
  ipcMain.handle('nexdeck:launch-action', async (_event, action) => {
    try {
      await launch(action ?? {})
      return { success: true }
    } catch (error) {
      console.error('NEXDECK action error:', error)
      return { success: false, error: error.message }
    }
  })
}