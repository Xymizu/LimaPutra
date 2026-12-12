const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("limaputra", {
  listPrinters: () => ipcRenderer.invoke("printers:list"),
  printReceipt: (payload) => ipcRenderer.invoke("print:receipt", payload),
})
