// ============================================================================
// 12种电影级代码动效风格库 — Part 1 (Styles 01 - 06)
// 核心原则：每一帧都是时间 t ∈ [0, 8] 的确定性函数 render(ctx, w, h, t)
// 禁止 Date.now() 与无种子 Math.random()，确保与无头浏览器逐帧渲染 可复现（字体与光栅化可能因平台而异）
// ============================================================================

window.STYLE_UTILS = {
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  smoothstep: (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  },
  easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t))),
  easeInOutCubic: (t) => {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  easeOutBack: (t) => {
    t = Math.max(0, Math.min(1, t));
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  easeInOutQuint: (t) => {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
  },
  // Deterministic Mulberry32 PRNG
  rng: (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  // Deterministic 2D hash noise
  hash2: (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  },
  // Quantize time for "on twos" (12fps) stop-motion feel
  stepTime: (t, fps = 12) => Math.floor(t * fps) / fps,
  // Rounded rect helper
  roundRect: (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
};

window.STYLES_PART1 = [
  // --------------------------------------------------------------------------
  // 01. 瑞士网格与动态排版 (Swiss Kinetic Editorial)
  // --------------------------------------------------------------------------
  {
    id: 'swiss-kinetic',
    num: '01',
    name: '瑞士网格与动态排版',
    enName: 'Swiss Kinetic Editorial',
    tag: '平面设计 · 数据发布',
    stack: 'HTML/SVG + GSAP / Canvas 2D',
    palette: ['#F4F1EA', '#111111', '#E63926', '#8C887E'],
    motion: '强阻尼弹性切入 · 遮罩推拉 · 12列网格节拍',
    bestFor: '产品发布片、深度数据洞察、年度报告、观点输出',
    desc: '源自国际主义平面风格（Josef Müller-Brockmann），以严苛的 12 列发丝网格、高对比无衬线巨字与一抹瑞士朱红建立极致秩序感。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      const p = (t % 8) / 8;
      // Paper background
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(0, 0, w, h);

      // 12-column hairline grid
      ctx.strokeStyle = 'rgba(17,17,17,0.08)';
      ctx.lineWidth = Math.max(1, w * 0.0008);
      const cols = 12;
      const padX = w * 0.06;
      const colW = (w - padX * 2) / cols;
      for (let i = 0; i <= cols; i++) {
        const x = padX + i * colW;
        ctx.beginPath();
        ctx.moveTo(x, h * 0.06);
        ctx.lineTo(x, h * 0.94);
        ctx.stroke();
      }
      // Horizontal baseline guides
      for (let j = 0; j < 6; j++) {
        const y = h * (0.14 + j * 0.145);
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(w - padX, y);
        ctx.stroke();
      }

      // Top metadata header
      const reveal0 = U.easeOutExpo(U.clamp(t / 0.9));
      ctx.fillStyle = '#111111';
      ctx.font = `600 ${Math.round(w * 0.012)}px "Helvetica Neue", "PingFang SC", sans-serif`;
      ctx.fillText('ISSUE 01 / INTERNATIONAL TYPOGRAPHIC SYSTEM', padX, h * 0.11);
      ctx.textAlign = 'right';
      ctx.fillText(`T = ${t.toFixed(2)}s  ·  GRID 12×6`, w - padX, h * 0.11);
      ctx.textAlign = 'left';

      // Bold Swiss vermilion accent bar sweeping horizontally
      const barW = (w - padX * 2) * U.easeInOutCubic(U.clamp(t / 1.2));
      ctx.fillStyle = '#E63926';
      ctx.fillRect(padX, h * 0.132, barW, h * 0.012);

      // Large kinetic masked headline (3 lines)
      const lines = ['ORDER', 'CREATES', 'CLARITY.'];
      const fontSize = Math.round(w * 0.095);
      ctx.font = `800 ${fontSize}px "Helvetica Neue", Arial, sans-serif`;
      lines.forEach((txt, idx) => {
        const delay = 0.25 + idx * 0.18;
        const prog = U.easeOutExpo(U.clamp((t - delay) / 1.0));
        const yBase = h * (0.36 + idx * 0.175);
        ctx.save();
        ctx.beginPath();
        ctx.rect(padX, yBase - fontSize * 0.95, w * 0.62, fontSize * 1.12);
        ctx.clip();
        ctx.fillStyle = idx === 2 ? '#E63926' : '#111111';
        ctx.fillText(txt, padX, yBase + (1 - prog) * fontSize * 1.1);
        ctx.restore();
      });

      // Right side: Kinetic geometric dial + live data bars
      const cx = padX + colW * 9.5;
      const cy = h * 0.44;
      const R = Math.min(w, h) * 0.21;

      // Outer concentric circle
      const dialProg = U.easeOutExpo(U.clamp((t - 0.5) / 1.4));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1.5, w * 0.0022);
      ctx.beginPath();
      ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dialProg);
      ctx.stroke();

      // Rotating vermilion sector
      const rot = t * 0.65;
      ctx.fillStyle = '#E63926';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R * 0.78 * dialProg, rot, rot + Math.PI * 0.62);
      ctx.closePath();
      ctx.fill();

      // Inner negative cutout circle
      ctx.fillStyle = '#F4F1EA';
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2);
      ctx.fill();

      // Crosshair
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = Math.max(1, w * 0.0012);
      ctx.beginPath();
      ctx.moveTo(-R * 1.15, 0); ctx.lineTo(R * 1.15, 0);
      ctx.moveTo(0, -R * 1.15); ctx.lineTo(0, R * 1.15);
      ctx.stroke();
      ctx.restore();

      // Bottom-right kinetic data bars
      const barStartX = padX + colW * 7;
      const barY = h * 0.78;
      const values = [0.82, 0.54, 0.96, 0.68, 0.91];
      values.forEach((v, i) => {
        const bw = colW * 0.72;
        const bx = barStartX + i * colW;
        const anim = U.easeOutExpo(U.clamp((t - 0.8 - i * 0.12) / 1.1));
        const wave = 1 + 0.08 * Math.sin(t * 2.2 + i * 1.1);
        const bh = h * 0.13 * v * anim * wave;
        ctx.fillStyle = i === 2 ? '#E63926' : '#111111';
        ctx.fillRect(bx, barY - bh, bw, bh);
      });

      // Chinese subtitle strip at bottom left
      ctx.fillStyle = '#111111';
      ctx.font = `600 ${Math.round(w * 0.017)}px "PingFang SC", "Hiragino Sans GB", sans-serif`;
      ctx.globalAlpha = reveal0;
      ctx.fillText('极致秩序 · 信息密度最高的视觉语言', padX, h * 0.86);
      ctx.fillStyle = '#6B675E';
      ctx.font = `400 ${Math.round(w * 0.012)}px "Helvetica Neue", monospace`;
      ctx.fillText('SWISS GRID  /  12 COLUMNS  /  HELVETICA & VERMILION', padX, h * 0.90);
      ctx.globalAlpha = 1;
    }
  },

  // --------------------------------------------------------------------------
  // 02. 宣纸水墨与留白 (Ink Wash & Xuan Paper)
  // --------------------------------------------------------------------------
  {
    id: 'ink-wash',
    num: '02',
    name: '宣纸水墨与留白',
    enName: 'Ink Wash & Xuan Paper',
    tag: '东方美学 · 人文纪录',
    stack: 'Canvas 2D 分层墨韵 + 程序化纸纹',
    palette: ['#F3EDE0', '#1C1F22', '#5A656B', '#B83227'],
    motion: '墨滴晕染扩散 · 远山视差缓移 · 朱砂印章落款',
    bestFor: '人文历史、哲学思辨、东方故事、纪录片章节片头',
    desc: '以宋代山水留白为骨，叠加程序化宣纸纤维与多层半透明水墨晕染，配合竖排宋楷与朱砂闲章，静谧而极富呼吸感。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Warm Xuan paper base
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#F7F2E7');
      bg.addColorStop(1, '#E8DFCC');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle paper fiber flecks (deterministic)
      const rand = U.rng(202602);
      ctx.fillStyle = 'rgba(90, 75, 55, 0.055)';
      for (let i = 0; i < 160; i++) {
        const fx = rand() * w;
        const fy = rand() * h;
        const fw = (2 + rand() * 8) * (w / 1280);
        ctx.fillRect(fx, fy, fw, 1);
      }

      // Soft ink-wash bloom behind sun/mountains
      const bloomProg = U.easeOutExpo(U.clamp(t / 2.2));
      const drawInkBloom = (cx, cy, r, alpha) => {
        for (let k = 0; k < 5; k++) {
          const ang = k * 1.25 + t * 0.08;
          const ox = Math.cos(ang) * r * 0.12;
          const oy = Math.sin(ang) * r * 0.08;
          const g = ctx.createRadialGradient(cx + ox, cy + oy, r * 0.05, cx + ox, cy + oy, r);
          g.addColorStop(0, `rgba(28, 33, 38, ${alpha})`);
          g.addColorStop(0.55, `rgba(52, 60, 66, ${alpha * 0.45})`);
          g.addColorStop(1, 'rgba(52, 60, 66, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawInkBloom(w * 0.34, h * 0.58, w * 0.22 * bloomProg, 0.09);

      // Layered misty mountain silhouettes (3 parallax depths)
      const drawMountain = (baseY, amp, freq, phase, colorTop, colorBot, drift) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        const steps = 90;
        for (let i = 0; i <= steps; i++) {
          const nx = i / steps;
          const x = nx * w;
          const shift = nx * freq + phase + t * drift;
          const y = baseY
            - Math.sin(shift) * amp
            - Math.sin(shift * 2.3 + 1.1) * amp * 0.42
            - Math.cos(shift * 0.6) * amp * 0.35;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, baseY - amp * 1.6, 0, h);
        g.addColorStop(0, colorTop);
        g.addColorStop(0.65, colorBot);
        g.addColorStop(1, 'rgba(243,237,224,0.85)');
        ctx.fillStyle = g;
        ctx.fill();
      };

      drawMountain(h * 0.60, h * 0.13, 3.6, 0.4, 'rgba(72, 82, 88, 0.24)', 'rgba(130, 140, 142, 0.04)', 0.025);
      drawMountain(h * 0.72, h * 0.12, 4.4, 2.1, 'rgba(38, 45, 50, 0.48)', 'rgba(80, 90, 95, 0.08)', 0.045);
      drawMountain(h * 0.85, h * 0.10, 5.2, 4.0, 'rgba(22, 26, 30, 0.82)', 'rgba(28, 32, 36, 0.25)', 0.07);

      // Soft drifting mist band
      const mistG = ctx.createLinearGradient(0, h * 0.64, 0, h * 0.82);
      mistG.addColorStop(0, 'rgba(245, 240, 228, 0)');
      mistG.addColorStop(0.5, 'rgba(245, 240, 228, 0.58)');
      mistG.addColorStop(1, 'rgba(245, 240, 228, 0)');
      ctx.fillStyle = mistG;
      ctx.fillRect(0, h * 0.64, w, h * 0.18);

      // Ink birds gliding gently across the upper sky
      ctx.strokeStyle = 'rgba(28, 31, 34, 0.75)';
      ctx.lineWidth = Math.max(1.2, w * 0.0014);
      ctx.lineCap = 'round';
      for (let b = 0; b < 5; b++) {
        const bx = w * (0.18 + b * 0.042 + t * 0.018);
        const by = h * (0.28 + Math.sin(b * 1.4 + t * 0.9) * 0.025 + b * 0.012);
        const flap = Math.sin(t * 5.5 + b * 1.7) * h * 0.008;
        const span = w * (0.011 - b * 0.001);
        ctx.beginPath();
        ctx.moveTo(bx - span, by - flap);
        ctx.quadraticCurveTo(bx - span * 0.35, by - h * 0.008, bx, by);
        ctx.quadraticCurveTo(bx + span * 0.35, by - h * 0.008, bx + span, by - flap);
        ctx.stroke();
      }

      // Vertical Chinese calligraphy title on the right
      const titleChars = ['山', '水', '有', '清', '音'];
      const tx = w * 0.78;
      const startY = h * 0.20;
      const stepY = h * 0.095;
      ctx.textAlign = 'center';
      ctx.font = `500 ${Math.round(w * 0.042)}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`;
      titleChars.forEach((ch, idx) => {
        const a = U.easeOutExpo(U.clamp((t - 0.35 - idx * 0.22) / 0.9));
        ctx.fillStyle = `rgba(26, 30, 34, ${a * 0.92})`;
        ctx.fillText(ch, tx, startY + idx * stepY - (1 - a) * 14);
      });

      // Vertical thin ink divider
      const lineP = U.easeOutExpo(U.clamp((t - 0.6) / 1.2));
      ctx.strokeStyle = 'rgba(28, 31, 34, 0.35)';
      ctx.lineWidth = Math.max(1, w * 0.0009);
      ctx.beginPath();
      ctx.moveTo(w * 0.725, h * 0.19);
      ctx.lineTo(w * 0.725, h * (0.19 + 0.42 * lineP));
      ctx.stroke();

      // Secondary vertical subtitle
      const subChars = ['留', '白', '处', '见', '天', '地'];
      ctx.font = `400 ${Math.round(w * 0.017)}px "Songti SC", "STSong", serif`;
      subChars.forEach((ch, idx) => {
        const a = U.easeOutExpo(U.clamp((t - 1.1 - idx * 0.12) / 0.8));
        ctx.fillStyle = `rgba(74, 82, 88, ${a * 0.85})`;
        ctx.fillText(ch, w * 0.695, h * 0.24 + idx * h * 0.045);
      });

      // Cinnabar red seal stamp dropping in with subtle impact
      const sealP = U.easeOutBack(U.clamp((t - 1.7) / 0.55));
      if (sealP > 0.01) {
        const sSize = w * 0.032;
        const sx = tx - sSize * 0.5;
        const sy = h * 0.68;
        ctx.save();
        ctx.translate(tx, sy + sSize * 0.5);
        ctx.scale(sealP, sealP);
        ctx.fillStyle = '#B83227';
        U.roundRect(ctx, -sSize / 2, -sSize / 2, sSize, sSize, sSize * 0.1);
        ctx.fill();
        ctx.strokeStyle = '#F3EDE0';
        ctx.lineWidth = Math.max(1, w * 0.0012);
        ctx.strokeRect(-sSize * 0.38, -sSize * 0.38, sSize * 0.76, sSize * 0.76);
        ctx.fillStyle = '#F3EDE0';
        ctx.font = `700 ${Math.round(sSize * 0.44)}px "Songti SC", serif`;
        ctx.fillText('墨', 0, sSize * 0.16);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }
  },

  // --------------------------------------------------------------------------
  // 03. 液态玻璃与虹彩光学 (Liquid Glass & Iridescence)
  // --------------------------------------------------------------------------
  {
    id: 'liquid-glass',
    num: '03',
    name: '液态玻璃与虹彩光学',
    enName: 'Liquid Glass & Iridescence',
    tag: '前沿科技 · 产品演示',
    stack: 'WebGL2 着色器 + 磨砂高光合成',
    palette: ['#070A14', '#3B82F6', '#A855F7', '#67E8F9'],
    motion: '流体色散渐变 · 玻璃边缘扫光 · 物理弹簧浮沉',
    bestFor: 'AI 产品发布、高端软件演示、科技品牌形象片',
    desc: '汲取 VisionOS 液态玻璃与光学色散灵感，暗黑底色上流动着柔焦虹彩光团，前置 1px 高光描边磨砂卡片与扫光折射。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Obsidian midnight background
      ctx.fillStyle = '#060913';
      ctx.fillRect(0, 0, w, h);

      // Luminous liquid iridescent orbs (additive screen blend)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const orbs = [
        { x: 0.30 + 0.10 * Math.sin(t * 0.8), y: 0.42 + 0.09 * Math.cos(t * 0.7), r: 0.34, c1: 'rgba(59,130,246,0.75)', c2: 'rgba(59,130,246,0)' },
        { x: 0.66 + 0.09 * Math.cos(t * 0.9), y: 0.56 + 0.10 * Math.sin(t * 0.65), r: 0.36, c1: 'rgba(168,85,247,0.72)', c2: 'rgba(168,85,247,0)' },
        { x: 0.50 + 0.12 * Math.sin(t * 0.55 + 1.5), y: 0.36 + 0.08 * Math.cos(t * 0.85), r: 0.26, c1: 'rgba(103,232,249,0.65)', c2: 'rgba(103,232,249,0)' },
        { x: 0.52 + 0.08 * Math.cos(t * 1.1), y: 0.70 + 0.06 * Math.sin(t * 0.9), r: 0.24, c1: 'rgba(244,114,182,0.50)', c2: 'rgba(244,114,182,0)' }
      ];
      orbs.forEach(o => {
        const g = ctx.createRadialGradient(o.x * w, o.y * h, 0, o.x * w, o.y * h, o.r * w);
        g.addColorStop(0, o.c1);
        g.addColorStop(1, o.c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      ctx.restore();

      // Refracting glass torus ring behind main card
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      const ringR = Math.min(w, h) * 0.36;
      const ringGrad = ctx.createLinearGradient(-ringR, -ringR, ringR, ringR);
      ringGrad.addColorStop(0, 'rgba(255,255,255,0.45)');
      ringGrad.addColorStop(0.35, 'rgba(103,232,249,0.25)');
      ringGrad.addColorStop(0.7, 'rgba(168,85,247,0.35)');
      ringGrad.addColorStop(1, 'rgba(255,255,255,0.12)');
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = Math.max(2, w * 0.018);
      ctx.rotate(t * 0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, ringR, ringR * 0.62, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Central frosted liquid-glass hero card
      const cardEnter = U.easeOutExpo(U.clamp(t / 1.1));
      const floatY = Math.sin(t * 1.4) * h * 0.012;
      const cw = w * 0.56;
      const ch = h * 0.52;
      const cx = (w - cw) / 2;
      const cy = (h - ch) / 2 + floatY + (1 - cardEnter) * h * 0.08;
      const rad = Math.min(w, h) * 0.045;

      ctx.save();
      U.roundRect(ctx, cx, cy, cw, ch, rad);
      // Translucent multi-stop glass fill
      const cardBg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
      cardBg.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      cardBg.addColorStop(0.5, 'rgba(255, 255, 255, 0.06)');
      cardBg.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
      ctx.fillStyle = cardBg;
      ctx.fill();

      // Diagonal specular light sweep clipped inside card
      ctx.save();
      ctx.clip();
      const sweepX = cx - cw * 0.6 + ((t * 0.35) % 1.4) * cw * 1.7;
      const sweep = ctx.createLinearGradient(sweepX, cy, sweepX + cw * 0.32, cy + ch * 0.6);
      sweep.addColorStop(0, 'rgba(255,255,255,0)');
      sweep.addColorStop(0.5, 'rgba(255,255,255,0.18)');
      sweep.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sweep;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.restore();

      // Crisp 1.5px iridescent glass rim highlight
      const rim = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
      rim.addColorStop(0, 'rgba(255,255,255,0.75)');
      rim.addColorStop(0.3, 'rgba(103,232,249,0.55)');
      rim.addColorStop(0.7, 'rgba(192,132,252,0.45)');
      rim.addColorStop(1, 'rgba(255,255,255,0.35)');
      ctx.strokeStyle = rim;
      ctx.lineWidth = Math.max(1.5, w * 0.0018);
      U.roundRect(ctx, cx, cy, cw, ch, rad);
      ctx.stroke();

      // Glass pill badge inside card
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      U.roundRect(ctx, cx + cw * 0.07, cy + ch * 0.12, cw * 0.30, ch * 0.11, ch * 0.055);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.font = `600 ${Math.round(w * 0.012)}px -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.fillText('✦  SPATIAL OPTICS 2.0', cx + cw * 0.095, cy + ch * 0.19);

      // Headline inside card
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(w * 0.044)}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      ctx.fillText('Liquid Glass', cx + cw * 0.07, cy + ch * 0.44);

      ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
      ctx.font = `400 ${Math.round(w * 0.017)}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText('光影折射与空间层次的下一代视觉表达', cx + cw * 0.07, cy + ch * 0.56);

      // Animated audio/signal waveform inside glass card
      const barCount = 28;
      const barAreaW = cw * 0.86;
      const bx0 = cx + cw * 0.07;
      const by0 = cy + ch * 0.82;
      for (let i = 0; i < barCount; i++) {
        const norm = i / (barCount - 1);
        const amp = (0.25 + 0.75 * Math.sin(norm * Math.PI)) * (0.45 + 0.55 * Math.sin(t * 3.8 + i * 0.45));
        const bh = ch * 0.15 * amp;
        const bx = bx0 + norm * barAreaW;
        ctx.fillStyle = `hsla(${195 + norm * 85}, 92%, 75%, 0.85)`;
        U.roundRect(ctx, bx, by0 - bh, Math.max(3, barAreaW / barCount * 0.52), bh, 3);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  // --------------------------------------------------------------------------
  // 04. 孔版印刷与暖纸拼贴 (Risograph Print & Paper Collage)
  // --------------------------------------------------------------------------
  {
    id: 'risograph-collage',
    num: '04',
    name: '孔版印刷与暖纸拼贴',
    enName: 'Risograph Print & Collage',
    tag: '独立插画 · 轻快科普',
    stack: 'Canvas 2D 半调网点 + 12fps 步进',
    palette: ['#FAF3E0', '#FF5A5F', '#1E4DD8', '#F4B942'],
    motion: '套色错位 · 12fps 定格抖动 · 剪纸弹性弹出',
    bestFor: '趣味科普、人文轻知识、播客切片、生活美学短片',
    desc: '还原独立工作室 Risograph 孔版印刷质感：暖棉纸底、半调网点、荧光珊瑚红与钴蓝的刻意 2px 套色偏移，搭配 12fps 手工定格韵律。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // "On twos" quantized time for tactile stop-motion shapes, smooth t for subtle drift
      const ts = U.stepTime(t, 12);

      // Warm cotton paper
      ctx.fillStyle = '#FAF3E0';
      ctx.fillRect(0, 0, w, h);

      // Subtle halftone dot field in top-right corner
      ctx.fillStyle = 'rgba(30, 77, 216, 0.12)';
      const step = Math.max(10, w * 0.015);
      for (let gx = w * 0.55; gx < w * 0.96; gx += step) {
        for (let gy = h * 0.06; gy < h * 0.56; gy += step) {
          const dist = Math.hypot((gx - w * 0.78) / w, (gy - h * 0.30) / h);
          const r = Math.max(0, (0.28 - dist) * step * 0.85);
          if (r > 0.5) {
            ctx.beginPath();
            ctx.arc(gx, gy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Risograph misregistration offset helper
      const misX = w * 0.0045;
      const misY = h * 0.0055;

      // Mustard sun disc popping in with back-overshoot
      const sunScale = U.easeOutBack(U.clamp(ts / 0.85));
      const sunX = w * 0.73;
      const sunY = h * 0.34;
      const sunR = Math.min(w, h) * 0.19 * sunScale;

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      // Yellow layer
      ctx.fillStyle = '#F4B942';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Coral red overlapping organic arch (misregistered)
      const archScale = U.easeOutBack(U.clamp((ts - 0.25) / 0.9));
      ctx.fillStyle = '#FF5A5F';
      ctx.beginPath();
      ctx.arc(sunX - sunR * 0.38, sunY + sunR * 0.45, sunR * 0.82 * archScale, 0, Math.PI * 2);
      ctx.fill();

      // Cobalt blue geometric cut-paper wave strip at bottom
      ctx.fillStyle = '#1E4DD8';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 40; i++) {
        const x = (i / 40) * w;
        const y = h * 0.78 + Math.sin(i * 0.45 + ts * 2.2) * h * 0.045;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Second offset coral wave (multiply creates deep purple overlap!)
      ctx.fillStyle = 'rgba(255, 90, 95, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i <= 40; i++) {
        const x = (i / 40) * w;
        const y = h * 0.83 + Math.cos(i * 0.42 + ts * 1.9) * h * 0.042;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Hand-cut paper starburst spinning at 12fps
      ctx.save();
      ctx.translate(sunX + sunR * 0.55, sunY - sunR * 0.45);
      ctx.rotate(ts * 0.55);
      ctx.fillStyle = '#1E4DD8';
      const spikes = 10;
      const outerR = Math.min(w, h) * 0.075 * sunScale;
      const innerR = outerR * 0.45;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Misregistered Risograph Title (Blue shadow + Coral ink)
      const wobble = Math.sin(ts * 6.0) * 1.2;
      const tx = w * 0.08;
      const ty = h * 0.36;
      const titleSize = Math.round(w * 0.068);
      ctx.font = `900 ${titleSize}px "Arial Black", "PingFang SC", sans-serif`;

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(30, 77, 216, 0.82)';
      ctx.fillText('RISO', tx + misX, ty + misY + wobble);
      ctx.fillText('ZINE.', tx + misX, ty + titleSize * 1.05 + misY + wobble);

      ctx.fillStyle = '#FF5A5F';
      ctx.fillText('RISO', tx, ty + wobble);
      ctx.fillText('ZINE.', tx, ty + titleSize * 1.05 + wobble);
      ctx.restore();

      // Cut-out label sticker
      ctx.save();
      ctx.translate(tx + w * 0.14, h * 0.63);
      ctx.rotate(-0.04 + Math.sin(ts * 3) * 0.012);
      ctx.fillStyle = '#1A1A1A';
      U.roundRect(ctx, -w * 0.14, -h * 0.042, w * 0.34, h * 0.082, 6);
      ctx.fill();
      ctx.fillStyle = '#FAF3E0';
      ctx.font = `700 ${Math.round(w * 0.017)}px "PingFang SC", sans-serif`;
      ctx.fillText('✦ 孔版套色 · 12fps 手工呼吸感', -w * 0.125, h * 0.011);
      ctx.restore();
    }
  },

  // --------------------------------------------------------------------------
  // 05. 包豪斯构成主义 (Bauhaus Constructivist)
  // --------------------------------------------------------------------------
  {
    id: 'bauhaus',
    num: '05',
    name: '包豪斯构成主义',
    enName: 'Bauhaus Constructivist',
    tag: '现代艺术 · 建筑设计',
    stack: 'SVG / Canvas 2D 几何编舞',
    palette: ['#EDE6D6', '#D93829', '#1D4E89', '#EAB308'],
    motion: '三原色几何咬合 · 45°斜轴锁位 · 强节奏机械感',
    bestFor: '设计史、建筑/艺术科普、品牌宣言、强节奏卡点片',
    desc: '致敬 1925 德绍包豪斯构成主义：羊皮纸底色上，红黄蓝三原色与哑光黑通过圆、方、三角的精确几何咬合完成极具张力的视觉编舞。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      ctx.fillStyle = '#EDE6D6';
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural diagonal rule
      ctx.strokeStyle = 'rgba(26,26,26,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, h); ctx.lineTo(w, 0);
      ctx.stroke();

      const p1 = U.easeInOutCubic(U.clamp(t / 1.1));
      const p2 = U.easeInOutCubic(U.clamp((t - 0.3) / 1.1));
      const p3 = U.easeOutExpo(U.clamp((t - 0.6) / 1.2));

      const unit = Math.min(w, h) * 0.24;
      const cx = w * 0.62;
      const cy = h * 0.50;

      // 1. Bauhaus Blue large semicircle sliding from top
      ctx.fillStyle = '#1D4E89';
      ctx.beginPath();
      ctx.arc(cx - unit * 0.4, cy - unit * 0.15 - (1 - p1) * h * 0.3, unit * 1.05, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      // 2. Cadmium Yellow rotating quarter-disc + square
      ctx.save();
      ctx.translate(cx + unit * 0.45, cy + unit * 0.35);
      ctx.rotate(t * 0.45);
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, unit * 0.92 * p2, 0, Math.PI * 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Primary Red bold triangle locking on 45-degree axis
      ctx.fillStyle = '#D93829';
      ctx.beginPath();
      const triSlide = (1 - p2) * w * 0.2;
      ctx.moveTo(cx - unit * 1.05 - triSlide, cy + unit * 0.95);
      ctx.lineTo(cx - unit * 0.15 - triSlide, cy - unit * 0.35);
      ctx.lineTo(cx + unit * 0.55 - triSlide, cy + unit * 0.95);
      ctx.closePath();
      ctx.fill();

      // 4. Matte black structural beam & concentric target ring
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(w * 0.08, h * 0.16, w * 0.32 * p1, h * 0.026);
      ctx.fillRect(w * 0.08, h * 0.78, w * 0.36 * p3, h * 0.018);

      // Orbiting black ball on geometric rail
      const railX = cx - unit * 0.9 + (0.5 + 0.5 * Math.sin(t * 1.6)) * unit * 1.8;
      ctx.strokeStyle = '#1A1A1A';
      ctx.lineWidth = Math.max(2, w * 0.003);
      ctx.beginPath();
      ctx.moveTo(cx - unit * 0.95, cy - unit * 0.85);
      ctx.lineTo(cx + unit * 0.95, cy - unit * 0.85);
      ctx.stroke();
      ctx.fillStyle = '#1A1A1A';
      ctx.beginPath();
      ctx.arc(railX, cy - unit * 0.85, unit * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Left typography block
      ctx.fillStyle = '#1A1A1A';
      ctx.font = `900 ${Math.round(w * 0.062)}px "Futura", "Helvetica Neue", sans-serif`;
      ctx.fillText('BAU', w * 0.08, h * 0.37);
      ctx.fillText('HAUS', w * 0.08, h * 0.49);
      ctx.fillStyle = '#D93829';
      ctx.font = `800 ${Math.round(w * 0.036)}px "Futura", "Helvetica Neue", sans-serif`;
      ctx.fillText('1919 — 1933', w * 0.08, h * 0.59);

      ctx.fillStyle = '#1A1A1A';
      ctx.font = `600 ${Math.round(w * 0.016)}px "PingFang SC", sans-serif`;
      ctx.fillText('形式追随功能 · 几何三原色构成', w * 0.08, h * 0.72);
    }
  },

  // --------------------------------------------------------------------------
  // 06. 复古麦金塔桌面 (Retro Macintosh OS 1984)
  // --------------------------------------------------------------------------
  {
    id: 'retro-mac',
    num: '06',
    name: '复古麦金塔桌面',
    enName: 'Retro Macintosh OS 1984',
    tag: '怀旧极客 · 科技史',
    stack: 'Canvas 2D 像素抖动 + 窗口编排',
    palette: ['#D8D4C8', '#141414', '#FFFFFF', '#4A6FA5'],
    motion: '多窗口阶梯弹出 · 线框地球旋转 · 光标点击交互',
    bestFor: '计算机史、编程/黑客文化、AI 进化史、怀旧产品致敬',
    desc: '复刻 1984 经典 Macintosh System 桌面：1-bit 棋盘格网纹背景、硬边阴影窗口、线框旋转球体与像素光标点击动画。',
    render(ctx, w, h, t) {
      const U = window.STYLE_UTILS;
      // Classic warm putty dithered desktop
      ctx.fillStyle = '#D6D2C4';
      ctx.fillRect(0, 0, w, h);

      // Subtle 1-bit checkerboard pattern
      ctx.fillStyle = 'rgba(20, 20, 20, 0.08)';
      const px = Math.max(3, Math.round(w * 0.004));
      for (let y = h * 0.055; y < h; y += px * 2) {
        for (let x = 0; x < w; x += px * 2) {
          ctx.fillRect(x, y, px, px);
          ctx.fillRect(x + px, y + px, px, px);
        }
      }

      // Top classic Menu Bar
      const menuH = Math.round(h * 0.056);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, menuH);
      ctx.fillStyle = '#141414';
      ctx.fillRect(0, menuH, w, 2);
      ctx.font = `700 ${Math.round(menuH * 0.56)}px "Chicago", "Courier New", monospace`;
      ctx.fillText('◆   File   Edit   View   Special   Render(t)', w * 0.025, menuH * 0.7);
      ctx.textAlign = 'right';
      ctx.fillText(`MEM 512K  ·  ${t.toFixed(1)}s`, w * 0.975, menuH * 0.7);
      ctx.textAlign = 'left';

      // Helper to draw a classic Mac window
      const drawWindow = (x, y, ww, wh, title, drawBody) => {
        // Hard 1-bit drop shadow
        ctx.fillStyle = '#141414';
        ctx.fillRect(x + 6, y + 6, ww, wh);
        // Window body
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, ww, wh);
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, ww, wh);

        // Title bar with horizontal pinstripes
        const th = Math.round(h * 0.048);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y, ww, th);
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1;
        for (let ly = y + 5; ly < y + th - 4; ly += 4) {
          ctx.beginPath();
          ctx.moveTo(x + 8, ly);
          ctx.lineTo(x + ww - 8, ly);
          ctx.stroke();
        }
        // Title pill mask
        ctx.font = `700 ${Math.round(th * 0.52)}px "Courier New", monospace`;
        const tw = ctx.measureText(title).width + 20;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + (ww - tw) / 2, y + 2, tw, th - 4);
        ctx.fillStyle = '#141414';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + ww / 2, y + th * 0.7);
        ctx.textAlign = 'left';

        // Close box
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + 10, y + th * 0.22, th * 0.54, th * 0.54);
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 10, y + th * 0.22, th * 0.54, th * 0.54);

        // Title bar bottom divider
        ctx.beginPath();
        ctx.moveTo(x, y + th);
        ctx.lineTo(x + ww, y + th);
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + th + 2, ww - 4, wh - th - 4);
        ctx.clip();
        drawBody(x, y + th, ww, wh - th);
        ctx.restore();
      };

      // Window 1: Terminal / Script Log (appears at t=0.2)
      if (t >= 0.15) {
        const s1 = U.easeOutExpo(U.clamp((t - 0.15) / 0.45));
        const wx = w * 0.06;
        const wy = h * 0.14 + (1 - s1) * 30;
        drawWindow(wx, wy, w * 0.44, h * 0.52, 'STORYBOARD.TXT', (bx, by, bw, bh) => {
          const lines = [
            '> INIT SYSTEM 7.1 RENDERER...',
            '> LOAD CANVAS_ENGINE [OK]',
            '> SEED = 19840124 (DETERMINISTIC)',
            '> FRAME_RATE = 60.0 FPS',
            '> AUDIO_SYNC = LOCKED',
            '> STATUS: HELLO, WORLD.'
          ];
          const totalChars = Math.floor(t * 28);
          let count = 0;
          ctx.fillStyle = '#141414';
          ctx.font = `600 ${Math.round(w * 0.0155)}px "Courier New", monospace`;
          lines.forEach((ln, idx) => {
            const visible = Math.max(0, Math.min(ln.length, totalChars - count));
            count += ln.length + 4;
            const txt = ln.slice(0, visible);
            ctx.fillText(txt, bx + bw * 0.06, by + bh * (0.16 + idx * 0.135));
          });
          // Blinking block cursor
          if (Math.floor(t * 3) % 2 === 0) {
            ctx.fillRect(bx + bw * 0.06, by + bh * 0.87, w * 0.012, h * 0.028);
          }
        });
      }

      // Window 2: Rotating 3D Wireframe Globe (appears at t=0.6)
      if (t >= 0.55) {
        const s2 = U.easeOutExpo(U.clamp((t - 0.55) / 0.5));
        const wx = w * 0.46;
        const wy = h * 0.24 + (1 - s2) * 35;
        drawWindow(wx, wy, w * 0.46, h * 0.62, 'WIREFRAME_3D.APP', (bx, by, bw, bh) => {
          const gcx = bx + bw * 0.5;
          const gcy = by + bh * 0.47;
          const gr = Math.min(bw, bh) * 0.34;
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.6;
          // Outer sphere circle
          ctx.beginPath();
          ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
          ctx.stroke();
          // Rotating meridians
          for (let m = 0; m < 6; m++) {
            const ang = (m / 6) * Math.PI + t * 0.7;
            const rx = Math.abs(Math.cos(ang)) * gr;
            ctx.beginPath();
            ctx.ellipse(gcx, gcy, Math.max(1, rx), gr, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Parallels
          for (let lat = -2; lat <= 2; lat++) {
            const ly = gcy + (lat / 3) * gr;
            const lr = Math.sqrt(Math.max(0, gr * gr - Math.pow((lat / 3) * gr, 2)));
            ctx.beginPath();
            ctx.moveTo(gcx - lr, ly);
            ctx.lineTo(gcx + lr, ly);
            ctx.stroke();
          }
          // Classic OK button at bottom
          ctx.fillStyle = '#141414';
          ctx.fillRect(bx + bw * 0.34, by + bh * 0.84, bw * 0.32, bh * 0.10);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `700 ${Math.round(w * 0.013)}px "Courier New", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('[ RENDER MP4 ]', gcx, by + bh * 0.905);
          ctx.textAlign = 'left';
        });
      }

      // Pixel pointer cursor moving toward the Render button
      const curP = U.easeInOutCubic(U.clamp((t - 1.2) / 1.8));
      const curX = U.lerp(w * 0.25, w * 0.69, curP);
      const curY = U.lerp(h * 0.78, h * 0.77, curP);
      ctx.save();
      ctx.translate(curX, curY);
      ctx.fillStyle = '#141414';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 26);
      ctx.lineTo(7, 20);
      ctx.lineTo(13, 30);
      ctx.lineTo(17, 28);
      ctx.lineTo(11, 18);
      ctx.lineTo(20, 18);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
  }
];
