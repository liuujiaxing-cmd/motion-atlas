// ============================================================================
// 12种电影级代码动效风格库 — Part 2 (Styles 07 - 12)
// ============================================================================

window.STYLES_PART2 = [
  // --------------------------------------------------------------------------
  // 07. 古典星图与黄铜仪 (Celestial Brass & Star Atlas)
  // --------------------------------------------------------------------------
  {
    id: 'celestial-brass',
    num: '07',
    name: '古典星图与黄铜仪',
    enName: 'Celestial Brass & Star Atlas',
    tag: '天文科学 · 古典奢华',
    stack: 'SVG/Canvas 精密刻度 + 开普勒轨道',
    palette: ['#0B132B', '#D4AF37', '#EFE6D5', '#3A506B'],
    motion: '嵌套星盘刻度缓旋 · 行星轨道巡航 · 星座连线点亮',
    bestFor: '天文物理、数学史、宏大科学叙事、高级科普章节片头',
    desc: '融合 17 世纪铜版星图与高级制表天文台美学：深普鲁士蓝夜幕下，古铜金星盘刻度精密咬合，星座连线随时间依次点亮。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Deep Prussian celestial gradient
      const bg = ctx.createRadialGradient(w * 0.58, h * 0.5, w * 0.04, w * 0.58, h * 0.5, w * 0.7);
      bg.addColorStop(0, '#162447');
      bg.addColorStop(0.6, '#0B132B');
      bg.addColorStop(1, '#060A18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Background starfield (deterministic)
      const rand = U.rng(160907);
      for (let i = 0; i < 110; i++) {
        const sx = rand() * w;
        const sy = rand() * h;
        const sr = (0.5 + rand() * 1.4) * (w / 1280);
        const tw = 0.4 + 0.6 * Math.sin(t * (1.2 + rand() * 2) + rand() * 6.28);
        ctx.fillStyle = `rgba(239, 230, 213, ${tw * 0.7})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine outer engraving frame
      const pad = Math.min(w, h) * 0.055;
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeRect(pad + 6, pad + 6, w - (pad + 6) * 2, h - (pad + 6) * 2);

      // Armillary Astrolabe on right-center
      const cx = w * 0.62;
      const cy = h * 0.50;
      const R = Math.min(w, h) * 0.36;

      ctx.save();
      ctx.translate(cx, cy);

      // Outer degree dial rotating very slowly
      ctx.save();
      ctx.rotate(t * 0.08);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.75)';
      ctx.lineWidth = Math.max(1.2, w * 0.0014);
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2);
      ctx.stroke();

      // 72 degree tick marks
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const major = i % 6 === 0;
        const r0 = R * (major ? 0.87 : 0.92);
        ctx.strokeStyle = major ? 'rgba(212, 175, 55, 0.9)' : 'rgba(212, 175, 55, 0.45)';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.stroke();
      }
      ctx.restore();

      // Nested inclined ecliptic rings
      const rings = [
        { rx: R * 0.78, ry: R * 0.34, rot: 0.42 + t * 0.14, alpha: 0.65 },
        { rx: R * 0.78, ry: R * 0.24, rot: -0.58 - t * 0.10, alpha: 0.45 },
        { rx: R * 0.56, ry: R * 0.56, rot: 0, alpha: 0.55 }
      ];
      rings.forEach(rg => {
        ctx.strokeStyle = `rgba(212, 175, 55, ${rg.alpha})`;
        ctx.lineWidth = Math.max(1, w * 0.0011);
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, rg.rot, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Central golden sun + orbiting brass planets
      const sunG = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.14);
      sunG.addColorStop(0, '#FFF5D6');
      sunG.addColorStop(0.5, '#D4AF37');
      sunG.addColorStop(1, 'rgba(212,175,55,0)');
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.14, 0, Math.PI * 2);
      ctx.fill();

      const planets = [
        { r: R * 0.34, speed: 1.15, size: 4.5, phase: 0.4 },
        { r: R * 0.56, speed: 0.68, size: 7.0, phase: 2.1 },
        { r: R * 0.76, speed: 0.38, size: 5.5, phase: 4.5 }
      ];
      planets.forEach(pl => {
        const a = pl.phase + t * pl.speed;
        const px = Math.cos(a) * pl.r;
        const py = Math.sin(a) * pl.r;
        ctx.fillStyle = '#EFE6D5';
        ctx.beginPath();
        ctx.arc(px, py, pl.size * (w / 1280), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, pl.size * 2.1 * (w / 1280), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Left engraved serif title & ephemeris
      const a0 = U.easeOutExpo(U.clamp(t / 1.2));
      ctx.globalAlpha = a0;
      ctx.fillStyle = '#D4AF37';
      ctx.font = `500 ${Math.round(w * 0.012)}px Georgia, serif`;
      ctx.fillText('TABULAE CAELESTES  ·  MCMXXVI', w * 0.09, h * 0.30);

      ctx.fillStyle = '#EFE6D5';
      ctx.font = `400 ${Math.round(w * 0.044)}px Georgia, "Songti SC", serif`;
      ctx.fillText('Harmonia', w * 0.09, h * 0.41);
      ctx.font = `italic 400 ${Math.round(w * 0.044)}px Georgia, serif`;
      ctx.fillStyle = '#D4AF37';
      ctx.fillText('Mundi.', w * 0.09, h * 0.50);

      ctx.fillStyle = 'rgba(239, 230, 213, 0.78)';
      ctx.font = `400 ${Math.round(w * 0.016)}px "Songti SC", Georgia, serif`;
      ctx.fillText('古典天文仪 · 精密铜版星图叙事', w * 0.09, h * 0.61);

      ctx.fillStyle = 'rgba(212, 175, 55, 0.72)';
      ctx.font = `400 ${Math.round(w * 0.011)}px "Courier New", monospace`;
      ctx.fillText(`RA 14h 29m 42s  |  DEC -62° 40'`, w * 0.09, h * 0.68);
      ctx.globalAlpha = 1;
    }
  },

  // --------------------------------------------------------------------------
  // 08. 赛博示波器与磷光矢量 (Phosphor CRT Oscilloscope)
  // --------------------------------------------------------------------------
  {
    id: 'phosphor-oscilloscope',
    num: '08',
    name: '赛博示波器与磷光矢量',
    enName: 'Phosphor CRT Oscilloscope',
    tag: '硬核理工 · 声学信号',
    stack: 'Canvas 2D 发光余晖 + 参数方程',
    palette: ['#040B08', '#39FF88', '#D8FFE8', '#14532D'],
    motion: '李萨如谐波变形 · 磷光余晖扫频 · 实时频谱读数',
    bestFor: '信号处理、声学/电子工程、硬核数学演示、电子乐 MV',
    desc: '模拟经典泰克模拟示波器 P31 绿磷光管：精准标尺网格、双层电子束辉光、平滑演化的李萨如谐波曲线与实时等宽遥测数据。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Deep phosphor void
      ctx.fillStyle = '#030A07';
      ctx.fillRect(0, 0, w, h);

      // Subtle green radial CRT glow
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.58);
      glow.addColorStop(0, 'rgba(20, 83, 45, 0.28)');
      glow.addColorStop(1, 'rgba(3, 10, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Oscilloscope graticule grid
      const gx0 = w * 0.07, gy0 = h * 0.11, gw = w * 0.86, gh = h * 0.78;
      ctx.strokeStyle = 'rgba(57, 255, 136, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        const x = gx0 + (i / 10) * gw;
        ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy0 + gh); ctx.stroke();
      }
      for (let j = 0; j <= 8; j++) {
        const y = gy0 + (j / 8) * gh;
        ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx0 + gw, y); ctx.stroke();
      }
      // Center crosshairs with minor ticks
      ctx.strokeStyle = 'rgba(57, 255, 136, 0.28)';
      ctx.beginPath();
      ctx.moveTo(gx0 + gw / 2, gy0); ctx.lineTo(gx0 + gw / 2, gy0 + gh);
      ctx.moveTo(gx0, gy0 + gh / 2); ctx.lineTo(gx0 + gw, gy0 + gh / 2);
      ctx.stroke();

      // Lissajous harmonic beam (morphing frequency ratio)
      const cx = w * 0.50;
      const cy = h * 0.50;
      const rx = gw * 0.34;
      const ry = gh * 0.36;
      const freqA = 3;
      const freqB = 2 + Math.sin(t * 0.45) * 1.0;
      const delta = t * 1.15;

      const drawBeam = (width, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        const N = 420;
        for (let i = 0; i <= N; i++) {
          const u = (i / N) * Math.PI * 4;
          const x = cx + Math.sin(freqA * u + delta) * rx;
          const y = cy + Math.sin(freqB * u) * ry;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawBeam(Math.max(7, w * 0.008), 'rgba(57, 255, 136, 0.14)');
      drawBeam(Math.max(3, w * 0.0035), 'rgba(57, 255, 136, 0.55)');
      drawBeam(Math.max(1.3, w * 0.0014), '#E2FFED');

      // Bright flying electron dot
      const dotU = (t * 2.4) % (Math.PI * 4);
      const dx = cx + Math.sin(freqA * dotU + delta) * rx;
      const dy = cy + Math.sin(freqB * dotU) * ry;
      const dg = ctx.createRadialGradient(dx, dy, 0, dx, dy, w * 0.022);
      dg.addColorStop(0, '#FFFFFF');
      dg.addColorStop(0.35, 'rgba(57,255,136,0.9)');
      dg.addColorStop(1, 'rgba(57,255,136,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, w * 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle CRT horizontal scanlines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1.5);
      }

      // Monospace HUD readouts
      ctx.fillStyle = '#39FF88';
      ctx.font = `600 ${Math.round(w * 0.013)}px "Courier New", monospace`;
      ctx.fillText(`CH1 2.00V/DIV   CH2 2.00V/DIV   fX:fY = 3.00:${freqB.toFixed(2)}`, gx0, gy0 - h * 0.025);
      ctx.textAlign = 'right';
      ctx.fillText(`TRIG: LOCKED   φ = ${(delta % (Math.PI * 2)).toFixed(2)} rad`, gx0 + gw, gy0 - h * 0.025);
      ctx.textAlign = 'left';
      ctx.fillText('P31 PHOSPHOR VECTOR  ·  赛博示波器谐波场', gx0, gy0 + gh + h * 0.05);
    }
  },

  // --------------------------------------------------------------------------
  // 09. 浮世绘波浪与木刻版画 (Ukiyo-e Woodblock Print)
  // --------------------------------------------------------------------------
  {
    id: 'ukiyoe-woodblock',
    num: '09',
    name: '浮世绘波浪与木刻版画',
    enName: 'Ukiyo-e Woodblock Print',
    tag: '艺术版画 · 诗意叙事',
    stack: 'Canvas 2D 分层轮廓 + 视差浪涌',
    palette: ['#EFE3C8', '#1B3B5F', '#C84B31', '#6E9A94'],
    motion: '多层次海浪律动 · 旭日渐升 · 印章题签',
    bestFor: '文化故事、地理旅行、诗意短片、高辨识度艺术转场',
    desc: '借鉴葛饰北斋木刻版画色彩体系：桑皮纸暖底、普鲁士蓝海浪、朱红旭日与利落墨线勾边，层叠视差营造强烈的东方版画张力。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Aged mulberry paper sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, '#E8D5B0');
      sky.addColorStop(0.65, '#F2E7CF');
      sky.addColorStop(1, '#DFC8A0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Rising vermilion woodblock sun
      const sunY = h * (0.48 - 0.14 * U.easeOutExpo(U.clamp(t / 2.2)));
      const sunR = Math.min(w, h) * 0.17;
      ctx.fillStyle = '#C84B31';
      ctx.beginPath();
      ctx.arc(w * 0.66, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Stylized distant Mt. Fuji silhouette
      ctx.fillStyle = '#274C77';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.76);
      ctx.quadraticCurveTo(w * 0.46, h * 0.64, w * 0.50, h * 0.48);
      ctx.lineTo(w * 0.53, h * 0.48);
      ctx.quadraticCurveTo(w * 0.58, h * 0.64, w * 0.72, h * 0.76);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#F7F1E3';
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.48);
      ctx.lineTo(w * 0.53, h * 0.48);
      ctx.lineTo(w * 0.555, h * 0.56);
      ctx.lineTo(w * 0.528, h * 0.54);
      ctx.lineTo(w * 0.512, h * 0.565);
      ctx.lineTo(w * 0.495, h * 0.54);
      ctx.lineTo(w * 0.475, h * 0.56);
      ctx.closePath();
      ctx.fill();

      // 3 layered woodblock wave bands with bold ink contour & foam crests
      const drawWave = (yBase, amp, freq, speed, fill, crestColor) => {
        ctx.beginPath();
        ctx.moveTo(-10, h + 10);
        const pts = [];
        for (let i = 0; i <= 64; i++) {
          const x = (i / 64) * (w + 20) - 10;
          const phase = (i / 64) * freq * Math.PI * 2 + t * speed;
          const y = yBase + Math.sin(phase) * amp + Math.sin(phase * 2.0 + 0.8) * amp * 0.32;
          pts.push([x, y]);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w + 10, h + 10);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        // Bold woodblock foam highlight + dark ink outline
        ctx.strokeStyle = crestColor;
        ctx.lineWidth = Math.max(4, w * 0.0055);
        ctx.beginPath();
        pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y + 3) : ctx.lineTo(x, y + 3)));
        ctx.stroke();

        ctx.strokeStyle = '#111A26';
        ctx.lineWidth = Math.max(1.8, w * 0.0022);
        ctx.beginPath();
        pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.stroke();
      };

      drawWave(h * 0.64, h * 0.036, 2.2, 0.9, '#6E9A94', '#EFE3C8');
      drawWave(h * 0.74, h * 0.048, 1.8, -1.2, '#2B5B84', '#F5EEDB');
      drawWave(h * 0.86, h * 0.052, 1.5, 1.45, '#1B3B5F', '#EFE3C8');

      // Traditional vertical woodblock cartouche (title plaque) on top-left
      const cx = w * 0.08;
      const cy = h * 0.10;
      const cw = w * 0.072;
      const ch = h * 0.44;
      ctx.fillStyle = '#F7EFE0';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#141B24';
      ctx.lineWidth = Math.max(2, w * 0.0024);
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#C84B31';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx + 5, cy + 5, cw - 10, ch - 10);

      const chars = ['波', '涛', '版', '画'];
      ctx.fillStyle = '#141B24';
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(w * 0.028)}px "Songti SC", "Hiragino Mincho ProN", serif`;
      chars.forEach((c, idx) => {
        ctx.fillText(c, cx + cw / 2, cy + ch * (0.24 + idx * 0.21));
      });
      ctx.textAlign = 'left';

      // Inner woodblock border
      ctx.strokeStyle = '#141B24';
      ctx.lineWidth = Math.max(3, w * 0.004);
      ctx.strokeRect(w * 0.025, h * 0.04, w * 0.95, h * 0.92);
    }
  },

  // --------------------------------------------------------------------------
  // 10. 建筑蓝图与等轴测工程 (Isometric Blueprint CAD)
  // --------------------------------------------------------------------------
  {
    id: 'isometric-blueprint',
    num: '10',
    name: '建筑蓝图与等轴测工程',
    enName: 'Isometric Blueprint CAD',
    tag: '工程架构 · 精密拆解',
    stack: 'Canvas 2D / Three.js 等轴测投影',
    palette: ['#0D2B52', '#38BDF8', '#F0F9FF', '#F59E0B'],
    motion: '等轴测体块逐层拔起 · 尺寸标注动态绘制 · 截面扫描',
    bestFor: '系统架构讲解、机械/工程原理、医学结构拆解、工业设计',
    desc: '经典氰版建筑蓝图叠加 2.5D 等轴测工程投影：体块随时间从平面底图精准拔高，自动拉出毫米级尺寸引线与琥珀色重点标注。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Blueprint cobalt background
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0B2545');
      bg.addColorStop(1, '#133C6B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Millimeter blueprint grid
      const grid = Math.max(22, w * 0.028);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.09)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += grid) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += grid) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Isometric projection helper
      const ox = w * 0.56;
      const oy = h * 0.60;
      const sc = Math.min(w, h) * 0.068;
      const iso = (x, y, z) => [
        ox + (x - y) * Math.cos(Math.PI / 6) * sc,
        oy + (x + y) * Math.sin(Math.PI / 6) * sc - z * sc
      ];

      const drawIsoBox = (x, y, z, dx, dy, dz, highlight = false) => {
        const p000 = iso(x, y, z), p100 = iso(x + dx, y, z), p110 = iso(x + dx, y + dy, z), p010 = iso(x, y + dy, z);
        const p001 = iso(x, y, z + dz), p101 = iso(x + dx, y, z + dz), p111 = iso(x + dx, y + dy, z + dz), p011 = iso(x, y + dy, z + dz);

        // Top face
        ctx.beginPath();
        ctx.moveTo(...p001); ctx.lineTo(...p101); ctx.lineTo(...p111); ctx.lineTo(...p011);
        ctx.closePath();
        ctx.fillStyle = highlight ? 'rgba(245, 158, 11, 0.28)' : 'rgba(56, 189, 248, 0.22)';
        ctx.fill();

        // Left face
        ctx.beginPath();
        ctx.moveTo(...p010); ctx.lineTo(...p110); ctx.lineTo(...p111); ctx.lineTo(...p011);
        ctx.closePath();
        ctx.fillStyle = highlight ? 'rgba(245, 158, 11, 0.16)' : 'rgba(14, 165, 233, 0.14)';
        ctx.fill();

        // Right face
        ctx.beginPath();
        ctx.moveTo(...p100); ctx.lineTo(...p110); ctx.lineTo(...p111); ctx.lineTo(...p101);
        ctx.closePath();
        ctx.fillStyle = highlight ? 'rgba(245, 158, 11, 0.10)' : 'rgba(2, 132, 199, 0.10)';
        ctx.fill();

        // Crisp blueprint wireframe edges
        ctx.strokeStyle = highlight ? '#F59E0B' : '#E0F2FE';
        ctx.lineWidth = Math.max(1.2, w * 0.0014);
        const edges = [
          [p001, p101], [p101, p111], [p111, p011], [p011, p001],
          [p010, p110], [p110, p100],
          [p010, p011], [p110, p111], [p100, p101]
        ];
        edges.forEach(([a, b]) => {
          ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
        });
      };

      // Modular isometric blocks extruding sequentially
      const modules = [
        { x: -2.2, y: -2.2, dx: 4.4, dy: 4.4, hMax: 0.45, delay: 0.0, hi: false },
        { x: -1.8, y: -1.8, dx: 1.6, dy: 1.6, hMax: 2.3, delay: 0.25, hi: false },
        { x: 0.2, y: -1.8, dx: 1.6, dy: 1.6, hMax: 1.6, delay: 0.45, hi: false },
        { x: -1.8, y: 0.2, dx: 1.6, dy: 1.6, hMax: 1.2, delay: 0.65, hi: false },
        { x: 0.2, y: 0.2, dx: 1.6, dy: 1.6, hMax: 3.1, delay: 0.85, hi: true }
      ];

      modules.forEach((m, idx) => {
        const grow = U.easeOutExpo(U.clamp((t - m.delay) / 1.0));
        const breathe = 1 + 0.05 * Math.sin(t * 1.8 + idx);
        const z0 = idx === 0 ? 0 : 0.45;
        drawIsoBox(m.x, m.y, z0, m.dx, m.dy, m.hMax * grow * breathe, m.hi);
      });

      // Dynamic amber leader callout pointing to hero tower
      const callP = U.easeOutExpo(U.clamp((t - 1.3) / 0.8));
      const [tx, ty] = iso(1.0, 1.0, 3.6);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + w * 0.07 * callP, ty - h * 0.08 * callP);
      ctx.lineTo(tx + w * 0.19 * callP, ty - h * 0.08 * callP);
      ctx.stroke();
      if (callP > 0.4) {
        ctx.fillStyle = '#F59E0B';
        ctx.font = `700 ${Math.round(w * 0.012)}px "Courier New", monospace`;
        ctx.fillText('CORE MODULE · Z=310mm', tx + w * 0.075, ty - h * 0.095);
      }

      // Engineering title block (bottom-left)
      const bx = w * 0.06, by = h * 0.72, bw = w * 0.30, bh = h * 0.20;
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.beginPath();
      ctx.moveTo(bx, by + bh * 0.45); ctx.lineTo(bx + bw, by + bh * 0.45);
      ctx.stroke();

      ctx.fillStyle = '#F0F9FF';
      ctx.font = `700 ${Math.round(w * 0.019)}px "Courier New", "PingFang SC", monospace`;
      ctx.fillText('BLUEPRINT // ISO-CAD', bx + 14, by + bh * 0.30);
      ctx.fillStyle = '#7DD3FC';
      ctx.font = `500 ${Math.round(w * 0.012)}px "Courier New", "PingFang SC", monospace`;
      ctx.fillText('等轴测工程拆解 · 精度 1:50', bx + 14, by + bh * 0.68);
      ctx.fillText(`SCALE 100%  ·  PROJ 30°  ·  T=${t.toFixed(2)}s`, bx + 14, by + bh * 0.86);
    }
  },

  // --------------------------------------------------------------------------
  // 11. 极简胶片电影与黑金暗房 (35mm Noir Cinema)
  // --------------------------------------------------------------------------
  {
    id: 'noir-cinema',
    num: '11',
    name: '极简胶片电影与黑金暗房',
    enName: '35mm Noir Cinema',
    tag: '电影片头 · 深度叙事',
    stack: 'Canvas 2D 光影遮罩 + 胶片颗粒',
    palette: ['#09090B', '#F5E6CC', '#D97706', '#27272A'],
    motion: '2.39:1 宽银幕 · 百叶窗光束扫过 · 变形宽银幕炫光',
    bestFor: '人物传记、深度访谈开场、情绪叙事、电影感科普片头',
    desc: '2.39:1 变形宽银幕构图，暗房钨丝暖光穿透百叶窗缓缓扫过画面，叠加水平拉丝镜头炫光与微幅胶片呼吸感，高级克制。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const barH = h * 0.125; // 2.39:1 cinematic letterbox

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, barH, w, h - barH * 2);
      ctx.clip();

      // Warm darkroom ambient vignette
      const amb = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.05, w * 0.5, h * 0.5, w * 0.62);
      amb.addColorStop(0, 'rgba(217, 119, 6, 0.22)');
      amb.addColorStop(0.55, 'rgba(39, 39, 42, 0.18)');
      amb.addColorStop(1, 'rgba(9, 9, 11, 1)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, barH, w, h - barH * 2);

      // Sweeping venetian-blind chiaroscuro light shafts
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-0.28);
      const shift = Math.sin(t * 0.45) * w * 0.08;
      for (let i = -5; i <= 5; i++) {
        const sy = i * h * 0.11 + shift * 0.35;
        const g = ctx.createLinearGradient(-w * 0.7, sy, w * 0.7, sy);
        g.addColorStop(0, 'rgba(245, 230, 204, 0)');
        g.addColorStop(0.5, 'rgba(245, 230, 204, 0.085)');
        g.addColorStop(1, 'rgba(245, 230, 204, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(-w * 0.7, sy, w * 1.4, h * 0.042);
      }
      ctx.restore();

      // Anamorphic horizontal lens flare bloom
      const flareAlpha = 0.35 + 0.25 * Math.sin(t * 1.1);
      const flare = ctx.createLinearGradient(w * 0.08, h * 0.5, w * 0.92, h * 0.5);
      flare.addColorStop(0, 'rgba(217, 119, 6, 0)');
      flare.addColorStop(0.42, `rgba(217, 119, 6, ${flareAlpha * 0.45})`);
      flare.addColorStop(0.5, `rgba(255, 243, 214, ${flareAlpha})`);
      flare.addColorStop(0.58, `rgba(217, 119, 6, ${flareAlpha * 0.45})`);
      flare.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = flare;
      ctx.fillRect(w * 0.08, h * 0.5 - 1.5, w * 0.84, 3);

      // Slow cinematic push-in serif title with generous tracking
      const titleA = U.easeOutExpo(U.clamp((t - 0.3) / 1.8));
      const scale = 0.96 + 0.05 * (t / 8);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.49);
      ctx.scale(scale, scale);
      ctx.textAlign = 'center';

      ctx.fillStyle = `rgba(217, 119, 6, ${titleA * 0.9})`;
      ctx.font = `500 ${Math.round(w * 0.011)}px "Helvetica Neue", sans-serif`;
      ctx.fillText('A  FILM  BY  CODE   ·   35MM  ANAMORPHIC', 0, -h * 0.09);

      ctx.fillStyle = `rgba(245, 230, 204, ${titleA})`;
      ctx.font = `400 ${Math.round(w * 0.046)}px Georgia, "Songti SC", serif`;
      ctx.fillText('光 影 暗 房', 0, h * 0.018);

      ctx.fillStyle = `rgba(245, 230, 204, ${titleA * 0.62})`;
      ctx.font = `italic 400 ${Math.round(w * 0.015)}px Georgia, serif`;
      ctx.fillText('Chiaroscuro, Grain & Timeless Silence', 0, h * 0.095);
      ctx.restore();

      // Subtle deterministic film dust & vertical hair scratch
      const fSeed = Math.floor(t * 24);
      const rand = U.rng(9001 + fSeed);
      ctx.fillStyle = 'rgba(245, 230, 204, 0.14)';
      for (let i = 0; i < 36; i++) {
        ctx.fillRect(rand() * w, barH + rand() * (h - barH * 2), 1.5, 1.5);
      }
      if (rand() > 0.72) {
        const sx = w * (0.2 + rand() * 0.6);
        ctx.strokeStyle = 'rgba(245, 230, 204, 0.10)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, barH); ctx.lineTo(sx, h - barH); ctx.stroke();
      }
      ctx.restore();

      // Pure black 2.39:1 letterbox bars
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      // Subtle timecode in bottom letterbox
      ctx.fillStyle = 'rgba(245, 230, 204, 0.35)';
      ctx.font = `500 ${Math.round(w * 0.010)}px "Courier New", monospace`;
      ctx.fillText(`KODAK 5219  500T   ·   2.39:1`, w * 0.04, h - barH * 0.42);
      ctx.textAlign = 'right';
      ctx.fillText(`00:00:0${Math.floor(t)}:${String(Math.floor((t % 1) * 24)).padStart(2, '0')}`, w * 0.96, h - barH * 0.42);
      ctx.textAlign = 'left';
    }
  },

  // --------------------------------------------------------------------------
  // 12. 暗夜生物发光与粒子场 (Bioluminescent Flow Field)
  // --------------------------------------------------------------------------
  {
    id: 'bioluminescent-flow',
    num: '12',
    name: '暗夜生物发光与粒子场',
    enName: 'Bioluminescent Flow Field',
    tag: '数理科普 · 复杂系统',
    stack: 'Canvas 2D 矢量流场 + 加法混色',
    palette: ['#040712', '#00F0FF', '#FF2E93', '#FFD166'],
    motion: '确定性涡旋流场 · 荧光拖尾粒子 · 数学公式悬浮卡',
    bestFor: '数学/物理科普（《看得见的 XXX》2.0 升级版）、神经网络与复杂系统',
    desc: '深海生物发光与微分方程流场的融合：数百条确定性粒子轨迹绕奇点旋转发光，青蓝、品红与暖金交织，专为硬核数理科普打造。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Abyssal space background
      const bg = ctx.createRadialGradient(w * 0.56, h * 0.50, 0, w * 0.56, h * 0.50, w * 0.65);
      bg.addColorStop(0, '#0B1430');
      bg.addColorStop(0.55, '#060A1A');
      bg.addColorStop(1, '#03050C');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle polar coordinate web
      const cx = w * 0.58;
      const cy = h * 0.50;
      const maxR = Math.min(w, h) * 0.42;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.07)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (r / 4) * maxR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Deterministic bioluminescent flow-field streamlines (additive blending)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const numStreams = 72;
      for (let i = 0; i < numStreams; i++) {
        const seedAng = (i / numStreams) * Math.PI * 2;
        const layer = i % 3;
        const baseR = maxR * (0.28 + (i % 9) * 0.075);
        const color = layer === 0 ? '#00F0FF' : (layer === 1 ? '#FF2E93' : '#FFD166');
        const speed = (layer === 1 ? -0.55 : 0.65) * (0.8 + (i % 4) * 0.12);

        ctx.beginPath();
        const segs = 26;
        for (let s = 0; s <= segs; s++) {
          const dt = t * speed - s * 0.022;
          const a = seedAng + dt;
          const wobble = Math.sin(a * 3 + t * 0.9) * maxR * 0.11 + Math.cos(a * 2 - t * 0.7) * maxR * 0.06;
          const rr = baseR + wobble;
          const px = cx + Math.cos(a) * rr * 1.12;
          const py = cy + Math.sin(a) * rr * 0.86;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.24 + 0.20 * Math.sin(t * 2 + i);
        ctx.lineWidth = Math.max(1.2, w * 0.0016);
        ctx.stroke();

        // Glowing particle head
        const a0 = seedAng + t * speed;
        const w0 = Math.sin(a0 * 3 + t * 0.9) * maxR * 0.11 + Math.cos(a0 * 2 - t * 0.7) * maxR * 0.06;
        const hx = cx + Math.cos(a0) * (baseR + w0) * 1.12;
        const hy = cy + Math.sin(a0) * (baseR + w0) * 0.86;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(1.6, w * 0.002), 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous central attractor singularity
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.28);
      core.addColorStop(0, 'rgba(255,255,255,0.95)');
      core.addColorStop(0.25, 'rgba(0,240,255,0.55)');
      core.addColorStop(0.6, 'rgba(255,46,147,0.18)');
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Left floating translucent math equation & title card
      const cardX = w * 0.065;
      const cardY = h * 0.28;
      ctx.fillStyle = 'rgba(10, 16, 36, 0.72)';
      U.roundRect(ctx, cardX, cardY, w * 0.30, h * 0.44, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#00F0FF';
      ctx.font = `700 ${Math.round(w * 0.012)}px "Courier New", monospace`;
      ctx.fillText('DYNAMICAL SYSTEM // FLOW FIELD', cardX + 22, cardY + h * 0.075);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(w * 0.029)}px "PingFang SC", sans-serif`;
      ctx.fillText('看得见的流场', cardX + 22, cardY + h * 0.175);

      ctx.fillStyle = '#FFD166';
      ctx.font = `italic 600 ${Math.round(w * 0.022)}px Georgia, serif`;
      ctx.fillText('dx/dt = ∇ × Ψ(x, y, t)', cardX + 22, cardY + h * 0.275);

      ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      ctx.font = `400 ${Math.round(w * 0.013)}px "PingFang SC", sans-serif`;
      ctx.fillText('生物发光矢量场 · 复杂系统美学升级', cardX + 22, cardY + h * 0.365);
    }
  }
];
