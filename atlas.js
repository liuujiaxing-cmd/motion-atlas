/* Load after the four style files. No network, storage or timers. */
(() => {
  const styles = [
    ...window.STYLES_PART1, ...window.STYLES_PART2,
    ...window.STYLES_PART3_PIXEL, ...window.STYLES_PART4_PIXEL_MORE
  ]
  const byId = new Map(styles.map(s => [s.id, s]))
  if (byId.size !== styles.length) throw new Error('DUPLICATE_ID')
  const catalog = styles.map(s => ({
    id:s.id, name:s.name, nameEn:s.enName, category:s.category || 'classic',
    palette:[...s.palette], motion:s.motion, useCases:s.bestFor, seconds:8
  }))
  function render(canvas, id, time) {
    const s = byId.get(id)
    if (!s) throw new RangeError('UNKNOWN_STYLE')
    if (!Number.isFinite(time) || time < 0 || time >= 8) throw new RangeError('INVALID_TIME')
    if (!canvas?.getContext || !canvas.width || !canvas.height) throw new TypeError('INVALID_CANVAS')
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new TypeError('INVALID_CONTEXT')
    // Reset transforms, clips and styles, including when reusing a canvas.
    canvas.width = canvas.width
    ctx.save()
    try { s.render(ctx, canvas.width, canvas.height, time) }
    finally { ctx.restore() }
    return canvas
  }
  window.MotionAtlas = Object.freeze({list: () => structuredClone(catalog), render})
})()
