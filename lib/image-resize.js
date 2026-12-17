const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']

export async function prepareImage(file, maxBytes = 420 * 1024) {
  if (!file || !ACCEPTED.includes(file.type)) {
    throw new Error('Choose a PNG, JPG, or WebP image file.')
  }
  if (file.size <= maxBytes) return file
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(bitmap, 0, 0, width, height)

    const encode = (mime, quality) =>
      new Promise((resolve) => canvas.toBlob(resolve, mime, quality))

    let blob = await encode('image/webp', 0.85)
    if (!blob || blob.size > maxBytes) {
      blob = await encode('image/jpeg', 0.8)
    }
    if (!blob || blob.size > maxBytes) {
      blob = await encode('image/jpeg', 0.65)
    }
    if (!blob || blob.size > 680 * 1024) {
      throw new Error(
        `"${file.name}" is still too large after compression. Choose a smaller screenshot.`,
      )
    }
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
    const base = file.name.replace(/\.[^.]+$/, '') || 'screenshot'
    return new File([blob], `${base}.${ext}`, { type: blob.type })
  } finally {
    bitmap.close()
  }
}

export function createDemoScreenshot(label, accent = '#007e69') {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 600
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f5f9f9'
  ctx.fillRect(0, 0, 960, 600)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(44, 44, 872, 512)
  ctx.fillStyle = accent
  ctx.fillRect(44, 44, 872, 72)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 26px sans-serif'
  ctx.fillText(`Urbannexcart UI Preview — ${label}`, 76, 90)
  ctx.fillStyle = '#e0e7e8'
  ctx.fillRect(76, 154, 240, 360)
  ctx.fillStyle = '#edf6f4'
  ctx.fillRect(344, 154, 540, 165)
  ctx.fillRect(344, 344, 258, 170)
  ctx.fillRect(626, 344, 258, 170)
  ctx.fillStyle = '#101e2c'
  ctx.font = 'bold 20px sans-serif'
  ctx.fillText(label, 372, 210)
  return new Promise((resolve) =>
    canvas.toBlob(
      (blob) =>
        resolve(new File([blob], `${label.toLowerCase()}.png`, { type: 'image/png' })),
      'image/png',
    ),
  )
}
