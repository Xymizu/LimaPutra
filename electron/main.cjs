const { app, BrowserWindow, ipcMain, shell } = require("electron")
const path = require("path")

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  win.loadFile(path.join(__dirname, "..", "dist", "index.html"))
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: "deny" }
  })
}

ipcMain.handle("printers:list", async (event) => {
  try {
    return await event.sender.getPrintersAsync()
  } catch {
    return []
  }
})

ipcMain.handle("print:receipt", async (_event, payload) => {
  const { html, deviceName, widthMm } = payload || {}
  if (typeof html !== "string" || !html) return { ok: false, error: "Struk kosong" }

  const printWin = new BrowserWindow({
    show: false,
    webPreferences: { offscreen: false },
  })
  try {
    await printWin.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html))
    const heightPx = await printWin.webContents.executeJavaScript(
      "Math.max(document.body.scrollHeight, document.documentElement.scrollHeight, 1)"
    )
    const widthMicrons = Math.round((Number(widthMm) || 80) * 1000)
    // 1 CSS px = 1/96 inch = 264.5833 micron; +buffer for safety
    const heightMicrons = Math.max(Math.round(heightPx * 264.5833) + 4000, 20000)
    const device = deviceName || undefined

    return await new Promise((resolve) => {
      printWin.webContents.print(
        {
          silent: Boolean(device),
          deviceName: device,
          printBackground: true,
          margins: { marginType: "none" },
          pageSize: { width: widthMicrons, height: heightMicrons },
        },
        (success, failureReason) => {
          if (success) resolve({ ok: true })
          else resolve({ ok: false, error: failureReason || "Gagal mencetak" })
        }
      )
    })
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) }
  } finally {
    if (!printWin.isDestroyed()) printWin.destroy()
  }
})

app.whenReady().then(createWindow)
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
