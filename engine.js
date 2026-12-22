// Shared, synchronous drawing primitives. Each plate has a 1280 × 720 stage.
(() => {
  const { sin: S, cos: C, PI, abs: A, floor: F, round: R, pow, min, max, sqrt, hypot } = Math,
    T = PI * 2;
  const loop = (v) => v - Math.floor(v);
  const clamp = (v, l = 0, h = 1) => min(h, max(l, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  function rng(n) {
    return () => {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / (n - 1)));
  function tint(a, b, u) {
    const x = parseInt(a.slice(1), 16),
      y = parseInt(b.slice(1), 16);
    return (
      "#" +
      [16, 8, 0]
        .map((k) =>
          R(mix((x >> k) & 255, (y >> k) & 255, clamp(u)))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  function hash(i) {
    let x = Math.imul(i, 1597334677);
    x = Math.imul(x ^ (x >>> 13), 0x5bd1e995);
    return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
  }
  function noise(t) {
    const i = F(t);
    return mix(hash(i), hash(i + 1), smooth(t - i));
  }
  function rock(t) {
    return (
      noise(t) * 0.48 +
      noise(t * 2.1) * 0.27 +
      noise(t * 4.5) * 0.13 +
      noise(t * 10) * 0.07 +
      noise(t * 25) * 0.035 +
      noise(t * 60) * 0.015
    );
  }
  const techniques = {
    "ukiyoe-woodblock": ["浮世绘木刻", "Ukiyo-e woodcut"],
    "ink-wash": ["水墨山水", "Ink wash"],
    cyanotype: ["植物蓝晒", "Cyanotype"],
    copperplate: ["铜版雕刻", "Copper engraving"],
    "paper-cut": ["立体纸雕", "Layered paper"],
    "stained-glass": ["彩绘玻璃", "Stained glass"],
    "liquid-glass": ["虹彩玻璃", "Iridescent glass"],
    "bioluminescent-flow": ["生物荧光", "Bioluminescence"],
    "mercury-knot": ["液态金属", "Liquid metal"],
    prism: ["棱镜色散", "Prism dispersion"],
    "spiral-galaxy": ["粒子星云", "Stellar particles"],
    "kinetic-mobile": ["动力装置", "Kinetic sculpture"],
    "swiss-kinetic": ["瑞士排印", "Swiss typography"],
    "risograph-collage": ["孔版套印", "Risograph"],
    bauhaus: ["包豪斯构成", "Bauhaus geometry"],
    "op-art": ["欧普艺术", "Op art"],
    "art-deco": ["装饰艺术", "Art Deco"],
    "type-echo": ["动态字体", "Kinetic type"],
    "noir-cinema": ["黑色电影", "Film noir"],
    "sun-arcade": ["超现实建筑", "Surreal architecture"],
    "coastal-rail": ["赛璐璐动画", "Cel animation"],
    "desert-procession": ["丝网海报", "Screen print"],
    "rain-bokeh": ["夜景散焦", "Urban bokeh"],
    "solar-limb": ["科幻光效", "Cinematic flare"],
    "celestial-brass": ["古典星图", "Brass planisphere"],
    "phosphor-oscilloscope": ["示波器余辉", "Vector phosphor"],
    "isometric-blueprint": ["轴测蓝图", "Axonometric drawing"],
    "retro-mac": ["复古界面", "Early desktop"],
    "contour-map": ["地形测绘", "Terrain profiles"],
    "graphic-score": ["图形记谱", "Graphic notation"],
    "cyberpunk-pixel-rain": ["赛博朋克", "Cyberpunk"],
    "gameboy-dmg": ["四色掌机", "Four-tone LCD"],
    "cozy-pixel-sunset": ["田园像素", "Pastoral pixel art"],
    "iso-pixel-city": ["等距像素", "Isometric pixel art"],
    "onebit-dither-noir": ["二值抖动", "1-bit dithering"],
    "synthwave-outrun-pixel": ["合成器浪潮", "Synthwave"],
    "wuxia-pixel-ink": ["水墨像素", "Wuxia pixel art"],
    "hd2d-torchlight": ["像素光影", "Cinematic pixels"],
    "pixel-space-opera": ["太空歌剧", "Space opera"],
    "lofi-pixel-cafe": ["低保真像素", "Lo-fi pixels"],
  };
  const plates = [],
    cache = {};
  let registerGroup = "";
  function kit(c, u, seed) {
    const a = u * T,
      r = rng(seed);
    function box(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    }
    function dot(x, y, rx, col, ry = rx, rot = 0) {
      c.beginPath();
      c.ellipse(x, y, A(rx), A(ry), rot, 0, T);
      c.fillStyle = col;
      c.fill();
    }
    function stroke(col, w = 1, p) {
      c.strokeStyle = col;
      c.lineWidth = w;
      if (p) c.stroke(p);
      else c.stroke();
    }
    function ring(x, y, rx, col, w = 1, ry = rx, rot = 0, from = 0, to = T) {
      c.beginPath();
      c.ellipse(x, y, A(rx), A(ry), rot, from, to);
      stroke(col, w);
    }
    function trace(points, close = false) {
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y);
      if (close) c.closePath();
    }
    function poly(points, col, s, w) {
      trace(points, true);
      c.fillStyle = col;
      c.fill();
      if (s) stroke(s, w);
    }
    function line(points, col, w = 1) {
      trace(points);
      stroke(col, w);
    }
    function path(d, col, s, w) {
      const p = new Path2D(d);
      if (col) {
        c.fillStyle = col;
        c.fill(p);
      }
      if (s) stroke(s, w, p);
      return p;
    }
    function seg(x, y, X, Y, col, w = 1) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      stroke(col, w);
    }
    function at(x, y, angle, fn, sx = 1, sy = sx) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(sx, sy);
      fn();
      c.restore();
    }
    function clip(fn) {
      c.save();
      c.clip();
      fn();
      c.restore();
    }
    function alpha(v, fn) {
      c.save();
      c.globalAlpha *= clamp(v);
      fn();
      c.restore();
    }
    function blend(mode, fn) {
      c.save();
      c.globalCompositeOperation = mode;
      fn();
      c.restore();
    }
    function text(
      str,
      x,
      y,
      size,
      col,
      weight = 500,
      face = "Helvetica Neue,Arial,sans-serif",
      align = "left",
      width = 2000,
    ) {
      c.font = weight + " " + size + "px " + face;
      c.textAlign = align;
      c.fillStyle = col;
      c.fillText(str, x, y, width);
    }
    function stops(g, l) {
      l.forEach((v, i) => (Array.isArray(v) ? g.addColorStop(...v) : g.addColorStop(i / (l.length - 1), v)));
      return g;
    }
    function grad(x, y, X, Y, ...cols) {
      return stops(c.createLinearGradient(x, y, X, Y), cols);
    }
    function radial(x, y, r, ...cols) {
      return stops(c.createRadialGradient(x, y, 0, x, y, r), cols);
    }
    function glow(x, y, r, col) {
      box(x - r, y - r, r * 2, r * 2, radial(x, y, r, col, col.slice(0, 7) + "00"));
    }
    function bg(col) {
      box(0, 0, 1280, 720, col);
    }
    function sky(...cols) {
      bg(grad(0, 0, 0, 720, ...cols));
    }
    function grain(v = 0.12) {
      if (!cache.grain) {
        const b = document.createElement("canvas");
        b.width = 384;
        b.height = 384;
        const d = b.getContext("2d"),
          im = d.createImageData(384, 384),
          rr = rng(300);
        for (let i = 0; i < im.data.length; i += 4) {
          im.data[i] = im.data[i + 1] = im.data[i + 2] = F(rr() * 256);
          im.data[i + 3] = 255;
        }
        d.putImageData(im, 0, 0);
        cache.grain = b;
      }
      alpha(v, () => {
        bg(c.createPattern(cache.grain, "repeat"));
      });
    }
    function vignette(v = 0.5) {
      at(
        640,
        360,
        0,
        () =>
          box(-640, -640, 1280, 1280, radial(0, 0, 830, "#06061100", "#06061100", "rgba(4,4,12," + v + ")")),
        1,
        0.74,
      );
    }
    function bird(x, y, s, col, phase) {
      const dy = S(phase) * 0.6 - 0.18;
      at(
        x,
        y,
        0.08 * C(phase),
        () => {
          c.beginPath();
          c.moveTo(-1, dy);
          c.quadraticCurveTo(-0.34, dy - 0.17, 0, 0);
          c.quadraticCurveTo(0.46, dy - 0.17, 1, dy);
          c.quadraticCurveTo(0.28, dy + 0.04, 0, 0.21);
          c.quadraticCurveTo(-0.3, dy + 0.03, -1, dy);
          c.fillStyle = col;
          c.fill();
        },
        s,
      );
    }
    function stars(n, col) {
      for (let i = 0; i < n; i++) {
        const x = r() * 1280,
          y = r() * 720,
          d = 0.2 + r() ** 5 * 1.6;
        alpha(0.65 + 0.32 * C(a * 2 + i), () => dot(x, y, d, col));
        if (i % 83 === 0) {
          seg(x - 5, y, x + 5, y, col, 0.6);
          seg(x, y - 6, x, y + 6, col, 0.6);
        }
      }
    }
    function pine(x, y, h, color) {
      box(x - h * 0.018, y - h * 0.78, h * 0.036, h * 0.78, color);
      for (let j = 0; j < 8; j++) {
        const v = j / 8,
          w = h * (0.05 + 0.18 * v);
        poly(
          [
            [x, y - h + h * v * 0.77],
            [x + w, y - h + h * (v * 0.77 + 0.32)],
            [x, y - h + h * (v * 0.77 + 0.26)],
            [x - w, y - h + h * (v * 0.77 + 0.32)],
          ],
          color,
        );
      }
    }
    return {
      c,
      a,
      u,
      r,
      S,
      C,
      A,
      F,
      R,
      T,
      PI,
      min,
      max,
      sqrt,
      hypot,
      loop,
      clamp,
      mix,
      smooth,
      seq,
      tint,
      hash,
      noise,
      rock,
      box,
      dot,
      stroke,
      ring,
      trace,
      poly,
      line,
      path,
      seg,
      at,
      clip,
      alpha,
      blend,
      text,
      grad,
      radial,
      glow,
      bg,
      sky,
      grain,
      vignette,
      bird,
      stars,
      pine,
    };
  }
  function add(id, name, nameEn, colors, motion, useCases, draw) {
    const category = registerGroup === "pixel" ? "pixel" : "classic";
    const seed = Array.from(id).reduce((x, k) => (Math.imul(31, x) + k.charCodeAt(0)) | 0, 0);
    const [technique, techniqueEn] = techniques[id];
    const meta = {
      id,
      technique,
      techniqueEn,
      name,
      nameEn,
      category,
      group: registerGroup,
      palette: colors.split(" ").map((x) => "#" + x),
      motion,
      useCases,
      seconds: 8,
    };
    plates.push({ meta, draw: (ctx, u) => draw(kit(ctx, u, seed)) });
  }
  window.AtlasStudio = {
    plates,
    group: (name, fn) => {
      registerGroup = name;
      fn(add);
    },
  };
})();
