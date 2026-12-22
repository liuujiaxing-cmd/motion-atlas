(() => {
  const all = window.AtlasStudio.plates,
    index = new Map(all.map((p) => [p.meta.id, p]));
  if (all.length !== index.size) throw new Error("DUPLICATE_ID");
  let raster;
  function render(canvas, id, time) {
    const p = index.get(id);
    if (!p) throw new RangeError("UNKNOWN_STYLE");
    if (!Number.isFinite(time) || time < 0 || time >= 8) throw new RangeError("INVALID_TIME");
    if (!canvas?.getContext || !canvas.width || !canvas.height) throw new TypeError("INVALID_CANVAS");
    const dst = canvas.getContext("2d");
    if (!dst) throw new TypeError("INVALID_CONTEXT");
    const pix = p.meta.group === "pixel";
    let target = canvas;
    if (pix) {
      raster ??= document.createElement("canvas");
      raster.width = 384;
      raster.height = 216;
      target = raster;
    }
    if (dst.reset) dst.reset();
    else canvas.width = canvas.width;
    const ctx = target.getContext("2d");
    ctx.save();
    try {
      ctx.scale(target.width / 1280, target.height / 720);
      p.draw(ctx, (pix ? Math.floor(time * 12) / 12 : time) / 8);
    } finally {
      ctx.restore();
    }
    if (pix) {
      dst.imageSmoothingEnabled = false;
      dst.drawImage(raster, 0, 0, canvas.width, canvas.height);
    }
    return canvas;
  }
  window.MotionAtlas = Object.freeze({
    list: () => JSON.parse(JSON.stringify(all.map((s) => s.meta))),
    render,
  });
})();
