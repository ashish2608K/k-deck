// electron/handlers/actionHandler.cjs
const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron')
const { spawn, execFile } = require('node:child_process')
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

// Paths the person picked with Browse. Only the main process writes this list.
const listFile = () => path.join(app.getPath('userData'), 'approved-apps.json')
function approved() {
  try { return JSON.parse(fs.readFileSync(listFile(), 'utf8')) } catch { return [] }
}

async function pickApp(event) {
  const { canceled, filePaths } = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
    title: 'Choose an application',
    properties: ['openFile'],
    filters: [{ name: 'Applications', extensions: ['exe'] }],
  })
  if (canceled) return null
  const [file] = filePaths
  if (path.extname(file).toLowerCase() !== '.exe') return null
  fs.writeFileSync(listFile(), JSON.stringify([...new Set([...approved(), file])]))
  return file
}

// Everything in the Start menu, including Microsoft Store apps. The command is fixed.
const listApps = () =>
  new Promise((resolve, reject) => {
    const script = '[Console]::OutputEncoding=[Text.Encoding]::UTF8; ConvertTo-Json @(Get-StartApps)'
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, maxBuffer: 5 * 1024 * 1024 },
      (error, stdout) => {
        if (error) return reject(error)
        try {
          resolve(JSON.parse(stdout)
            .filter((a) => a.AppID && !/^https?:/i.test(a.AppID) && !/uninstall/i.test(a.Name))
            .map((a) => ({ name: a.Name, id: a.AppID }))
            .sort((a, b) => a.name.localeCompare(b.name)))
        } catch (parseError) { reject(parseError) }
      })
  })

// Resolves only once Windows has actually started the process.
const run = (file, args = []) =>
  new Promise((resolve, reject) => {
    const cwd = path.isAbsolute(file) ? path.dirname(file) : undefined
    const child = spawn(file, args, { cwd, detached: true, stdio: 'ignore' })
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
    if (value.startsWith('app:')) {
      const id = value.slice(4)
      // Launch only IDs that Windows itself reports as installed.
      if (!(await listApps()).some((a) => a.id === id)) throw new Error('That app is no longer installed.')
      return run('explorer.exe', [`shell:AppsFolder\\${id}`])
    }

    // Fixed app links: these work without knowing where the app is installed.
    const links = { spotify: 'spotify:', discord: 'discord:' }
    if (Object.hasOwn(links, value.toLowerCase())) return shell.openExternal(links[value.toLowerCase()])

    const file = Object.hasOwn(apps, value)
      ? apps[value]()
      : approved().includes(value) && fs.existsSync(value) && value
    if (!file) throw new Error('App not found. Edit the button and choose it with Browse.')
    return run(file)
  }
  throw new Error('Unsupported action type.')
}

module.exports = function registerActions() {
  ipcMain.handle('nexdeck:pick-app', pickApp)
  ipcMain.handle('nexdeck:list-apps', listApps)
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