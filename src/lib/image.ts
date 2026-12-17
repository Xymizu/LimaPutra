// Perkecil gambar sebelum disimpan ke localStorage/Supabase (base64).
export function readImage(file: File, maxSize = 800, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onerror = () => resolve("")
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(String(reader.result ?? ""))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve(String(reader.result ?? ""))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL("image/jpeg", quality))
      }
      img.src = String(reader.result ?? "")
    }
    reader.readAsDataURL(file)
  })
}
