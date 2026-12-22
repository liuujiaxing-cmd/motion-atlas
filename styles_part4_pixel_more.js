// ============================================================================
// 22种电影级代码动效风格库 — Part 4: 像素风深度扩展 (Styles 17 - 22)
// 覆盖：1-Bit 抖动黑白 / 蒸汽波落日公路 / 东方像素江湖 / HD-2D 像素光影 /
//       太空歌剧星舰 / 昭和 Lo-Fi 咖啡馆
// 全部采用真实低分辨率离屏像素缓冲 + imageSmoothingEnabled = false
// ============================================================================

(function () {
  const buffers = {};
  function getPixelBuffer(key, pw, ph) {
    let b = buffers[key];
    if (!b || b.w !== pw || b.h !== ph) {
      let canvas;
      if (typeof document !== 'undefined') {
        canvas = document.createElement('canvas');
        canvas.width = pw;
        canvas.height = ph;
      } else {
        canvas = { width: pw, height: ph, getContext: () => null };
      }
      b = { canvas, ctx: canvas.getContext ? canvas.getContext('2d') : null, w: pw, h: ph };
      buffers[key] = b;
    }
    return b;
  }

  function blitPixelBuffer(dstCtx, dstW, dstH, buf, drawFn) {
    if (!buf.ctx) {
      drawFn(dstCtx, buf.w, buf.h);
      return;
    }
    const pctx = buf.ctx;
    // Opaque base also covers the gap between skyline and ground.
    pctx.fillStyle = '#090a1a';
    pctx.fillRect(0, 0, buf.w, buf.h);
    pctx.imageSmoothingEnabled = false;
    drawFn(pctx, buf.w, buf.h);
    dstCtx.save();
    dstCtx.imageSmoothingEnabled = false;
    dstCtx.drawImage(buf.canvas, 0, 0, dstW, dstH);
    dstCtx.restore();
  }

  function pxRect(c, x, y, w, h, color) {
    if (color) c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Classic 4x4 Bayer ordered dithering matrix (normalized 0..1)
  const BAYER4 = [
    [ 0/16,  8/16,  2/16, 10/16],
    [12/16,  4/16, 14/16,  6/16],
    [ 3/16, 11/16,  1/16,  9/16],
    [15/16,  7/16, 13/16,  5/16]
  ];

  window.STYLES_PART4_PIXEL_MORE = [
    // ------------------------------------------------------------------------
    // 17. 1-Bit 黑白抖动漫画 (1-Bit Dither Noir · Obra Dinn)
    // ------------------------------------------------------------------------
    {
      id: 'onebit-dither-noir',
      num: '17',
      category: 'pixel',
      name: '1-Bit 黑白抖动像素',
      enName: '1-Bit Dither Noir',
      tag: '像素风 · 1-Bit 抖动',
      stack: '240×135 纯二值 + 4×4 Bayer 有序抖动',
      palette: ['#EAE6DA', '#15141A', '#8F8C84', '#383640'],
      motion: '纯黑白二值光影 · 旋转灯塔光束 · 海浪与悬崖剪影',
      bestFor: '悬疑推理、历史事件复盘、暗黑哲学、高格调黑白叙事',
      desc: '致敬《奥伯拉丁的回归》与经典 1-Bit 麦金塔版画：全画仅用黑白两色，依靠 4×4 Bayer 矩阵有序抖动精准模拟灯塔旋转光束与海面反光。',
      render(ctx, w, h, t) {
        const buf = getPixelBuffer('onebit-noir', 240, 135);
        const INK = '#15141A';
        const PAPER = '#EAE6DA';

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Lighthouse position & sweeping beam angle
          const lx = 176, ly = 44;
          const beamAng = Math.sin(t * 0.78) * 0.52 - Math.PI * 0.85;
          const moonX = 56, moonY = 30;

          // Per-pixel 1-bit Bayer dithering shader
          pxRect(c, 0, 0, pw, ph, INK);
          c.fillStyle = PAPER;

          for (let y = 0; y < ph; y++) {
            for (let x = 0; x < pw; x++) {
              let lum = 0.05;

              if (y < 92) {
                // Sky + Moon halo
                const md = Math.hypot(x - moonX, y - moonY);
                if (md < 12) {
                  lum = 1.0;
                } else {
                  lum += Math.max(0, 0.55 - md * 0.014);
                }

                // Sweeping lighthouse volumetric cone
                const dx = x - lx;
                const dy = y - ly;
                const dist = Math.hypot(dx, dy);
                if (dist > 3) {
                  const ang = Math.atan2(dy, dx);
                  let diff = Math.abs(ang - beamAng);
                  if (diff > Math.PI) diff = Math.PI * 2 - diff;
                  if (diff < 0.24) {
                    const cone = (1 - diff / 0.24) * Math.max(0, 1 - dist / 210);
                    lum += cone * 0.92;
                  }
                }
              } else {
                // Choppy dark ocean with shimmering dithered reflections
                const wave = Math.sin(x * 0.14 + y * 0.45 + t * 2.8) * 0.5 + 0.5;
                const moonRefl = Math.max(0, 1 - Math.abs(x - moonX) / (18 + (y - 92) * 0.7));
                const beamRefl = Math.max(0, 1 - Math.abs(x - (lx - 70 - Math.sin(t * 0.78) * 45)) / 42);
                lum = 0.06 + wave * 0.18 + moonRefl * 0.55 * wave + beamRefl * 0.42 * wave;
              }

              // Cliff & Lighthouse silhouette mask
              const cliffTop = 86 - Math.max(0, (x - 145) * 0.35);
              if (x > 142 && y > cliffTop && y < 102) {
                lum = (x > 168 && x < 184) ? 0.15 : 0.0;
              }
              // Lighthouse tower
              if (y >= 42 && y <= 84) {
                const halfW = 4 + (y - 42) * 0.11;
                if (Math.abs(x - lx) <= halfW) {
                  const stripe = Math.floor((y - 42) / 9) % 2 === 0;
                  const sideLit = x < lx ? 0.85 : 0.25;
                  lum = stripe ? sideLit : 0.04;
                }
              }
              // Lantern room bright core
              if (Math.abs(x - lx) <= 4 && y >= 37 && y <= 43) {
                lum = 1.0;
              }
              // Lighthouse roof cap
              if (y >= 32 && y < 37 && Math.abs(x - lx) <= (y - 31)) {
                lum = 0.0;
              }

              if (lum > BAYER4[y & 3][x & 3]) {
                c.fillRect(x, y, 1, 1);
              }
            }
          }

          // Crisp 1-bit frame & monochrome caption plaque
          pxRect(c, 8, 108, 114, 18, INK);
          pxRect(c, 9, 109, 112, 16, PAPER);
          pxRect(c, 10, 110, 110, 14, INK);
          c.fillStyle = PAPER;
          c.font = 'bold 7px monospace';
          c.fillText('1-BIT BAYER // OBRA NOIR', 15, 119);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 18. 蒸汽波落日公路 (Outrun / Synthwave Pixel Highway)
    // ------------------------------------------------------------------------
    {
      id: 'synthwave-outrun-pixel',
      num: '18',
      category: 'pixel',
      name: '蒸汽波落日公路像素',
      enName: 'Outrun Synthwave Pixel',
      tag: '像素风 · 蒸汽波',
      stack: '320×180 伪3D透视网格 + 霓虹切日',
      palette: ['#120428', '#FF007F', '#00F0FF', '#FF6B00'],
      motion: '伪3D激光网格飞驰 · 切片落日 · 复古跑车霓虹尾灯',
      bestFor: '电子音乐 MV、科技年度盘点、强节奏卡点开场、复古未来',
      desc: '致敬 1986 Sega OutRun 与 80 年代蒸汽波视觉：切条霓虹落日、两侧飞驰的激光网格与棕榈树剪影，复古超跑尾灯拖出流动光影。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const buf = getPixelBuffer('synth-outrun', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          const horizon = 94;

          // Synthwave sky bands
          const sky = ['#0C031D', '#180636', '#2A0B52', '#4E1168', '#8A1C6B', '#C82B6B'];
          const bh = Math.ceil(horizon / sky.length);
          sky.forEach((col, i) => pxRect(c, 0, i * bh, pw, bh + 1, col));

          // Twinkling pixel stars
          const rand = U.rng(1986);
          for (let i = 0; i < 42; i++) {
            const sx = Math.floor(rand() * pw);
            const sy = Math.floor(rand() * 58);
            const on = Math.sin(t * 3 + i) > -0.3;
            if (on) pxRect(c, sx, sy, 1, 1, i % 3 === 0 ? '#00F0FF' : '#FFFFFF');
          }

          // Iconic sliced Outrun neon sun
          const sunX = 160, sunY = 72, sunR = 32;
          for (let dy = -sunR; dy <= sunR; dy++) {
            const y = sunY + dy;
            if (y >= horizon) continue;
            // Classic horizontal scanline slices in lower half of sun
            if (dy > 4 && ((dy + Math.floor(t * 6)) % 5 === 0 || (dy > 16 && (dy + Math.floor(t * 6)) % 5 === 1))) {
              continue;
            }
            const half = Math.floor(Math.sqrt(sunR * sunR - dy * dy));
            const frac = (dy + sunR) / (sunR * 2);
            const col = frac < 0.35 ? '#FFE66D' : (frac < 0.65 ? '#FF7B00' : '#FF007F');
            pxRect(c, sunX - half, y, half * 2, 1, col);
          }

          // Jagged synthwave wireframe pixel mountains
          const mPts = [0, 94, 24, 72, 46, 84, 74, 58, 102, 82, 128, 70, 150, 90, 174, 88, 202, 64, 232, 80, 260, 56, 290, 78, 320, 68, 320, 94];
          c.fillStyle = '#140529';
          c.beginPath();
          c.moveTo(mPts[0], mPts[1]);
          for (let i = 2; i < mPts.length; i += 2) c.lineTo(mPts[i], mPts[i + 1]);
          c.closePath();
          c.fill();
          // Cyan ridge highlight
          c.strokeStyle = '#00F0FF';
          c.lineWidth = 1;
          c.beginPath();
          for (let i = 0; i < mPts.length - 2; i += 2) {
            if (i === 0) c.moveTo(mPts[i], mPts[i + 1]);
            else c.lineTo(mPts[i], mPts[i + 1]);
          }
          c.stroke();

          // Ground void + Perspective laser grid (y = horizon..180)
          pxRect(c, 0, horizon, pw, ph - horizon, '#100321');
          // Horizon magenta glow line
          pxRect(c, 0, horizon, pw, 2, '#FF007F');

          // Horizontal perspective lines rushing forward
          for (let i = 0; i < 12; i++) {
            const z = ((i / 12) + (t * 0.55) % (1 / 12));
            const y = horizon + Math.floor(Math.pow(z, 2.2) * (ph - horizon));
            pxRect(c, 0, y, pw, 1, 'rgba(255, 0, 127, 0.72)');
          }

          // Vertical perspective lines radiating from vanishing point
          const vpX = 160;
          c.strokeStyle = 'rgba(0, 240, 255, 0.45)';
          c.lineWidth = 1;
          for (let k = -10; k <= 10; k++) {
            c.beginPath();
            c.moveTo(vpX + k * 6, horizon);
            c.lineTo(vpX + k * 42, ph);
            c.stroke();
          }

          // Central dark asphalt highway with dashed yellow centerline
          c.fillStyle = '#1A0B2E';
          c.beginPath();
          c.moveTo(vpX - 10, horizon);
          c.lineTo(vpX + 10, horizon);
          c.lineTo(vpX + 76, ph);
          c.lineTo(vpX - 76, ph);
          c.closePath();
          c.fill();
          // Cyan road borders
          c.strokeStyle = '#00F0FF';
          c.beginPath();
          c.moveTo(vpX - 10, horizon); c.lineTo(vpX - 76, ph);
          c.moveTo(vpX + 10, horizon); c.lineTo(vpX + 76, ph);
          c.stroke();

          // Center dashes rushing past
          for (let d = 0; d < 7; d++) {
            const z = ((d / 7) + (t * 0.9) % (1 / 7));
            const y0 = horizon + Math.floor(Math.pow(z, 2.1) * (ph - horizon));
            const dh = Math.max(2, Math.floor(z * 10));
            pxRect(c, vpX - 1, y0, 2, dh, '#FFE66D');
          }

          // Retro pixel sports car (rear view) gently swaying
          const carX = 160 + Math.round(Math.sin(t * 1.5) * 14);
          const carY = 144 + Math.round(Math.sin(t * 12) * 0.6);
          // Shadow
          pxRect(c, carX - 24, carY + 18, 48, 4, 'rgba(0,0,0,0.65)');
          // Tires
          pxRect(c, carX - 22, carY + 11, 8, 9, '#090910');
          pxRect(c, carX + 14, carY + 11, 8, 9, '#090910');
          // Lower body
          pxRect(c, carX - 23, carY + 4, 46, 10, '#2B194D');
          pxRect(c, carX - 23, carY + 4, 46, 2, '#FF007F');
          // Rear windshield / cabin
          pxRect(c, carX - 16, carY - 4, 32, 8, '#140A29');
          pxRect(c, carX - 14, carY - 3, 28, 1, '#00F0FF');
          // Glowing red/pink Testarossa tail-light bar
          pxRect(c, carX - 20, carY + 7, 12, 3, '#FF2A55');
          pxRect(c, carX + 8, carY + 7, 12, 3, '#FF2A55');
          pxRect(c, carX - 18, carY + 8, 8, 1, '#FFF0F5');
          pxRect(c, carX + 10, carY + 8, 8, 1, '#FFF0F5');
          // License plate
          pxRect(c, carX - 5, carY + 8, 10, 4, '#FFE66D');

          // Top-left retro arcade HUD
          c.fillStyle = '#00F0FF';
          c.font = 'bold 8px monospace';
          c.fillText('OUTRUN // 1986', 10, 16);
          c.fillStyle = '#FF007F';
          c.fillText(`${Math.floor(240 + Math.sin(t * 2) * 12)} KM/H`, 10, 26);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 19. 东方古风像素水墨江湖 (Eastern Wuxia Pixel Ink)
    // ------------------------------------------------------------------------
    {
      id: 'wuxia-pixel-ink',
      num: '19',
      category: 'pixel',
      name: '东方像素水墨江湖',
      enName: 'Eastern Wuxia Pixel Ink',
      tag: '像素风 · 国风武侠',
      stack: '320×180 青绿墨色 + 飞檐红亭 + 落花',
      palette: ['#E7E3D4', '#243038', '#C13B2B', '#5C8280'],
      motion: '烟雨远山 · 悬崖红亭摇曳灯笼 · 孤舟倒影与落英缤纷',
      bestFor: '国风故事、历史/武侠科普、诗词意境、东方独立游戏风',
      desc: '融合《山海旅人》式国风像素与宋代青绿山水：米白宣纸天际、悬崖朱红飞檐亭、随风轻摆的暖灯笼、飘落像素红梅与湖面孤舟。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const ts = U.stepTime(t, 12);
        const buf = getPixelBuffer('wuxia-ink', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Warm misty parchment sky
          const sky = ['#DED9C8', '#E6E1D1', '#EDE9DA', '#F3F0E4'];
          const bh = Math.ceil(118 / sky.length);
          sky.forEach((col, i) => pxRect(c, 0, i * bh, pw, bh + 1, col));

          // Pale crimson sun behind mist
          const sunX = 118, sunY = 44, sunR = 16;
          for (let dy = -sunR; dy <= sunR; dy++) {
            for (let dx = -sunR; dx <= sunR; dx++) {
              if (dx * dx + dy * dy <= sunR * sunR) {
                pxRect(c, sunX + dx, sunY + dy, 1, 1, '#D46A5B');
              }
            }
          }

          // Distant misty ink mountains (3 layers)
          for (let x = 0; x < pw; x += 2) {
            const m1 = Math.floor(86 - Math.sin(x * 0.018 + 0.4) * 24 - Math.cos(x * 0.04) * 10);
            pxRect(c, x, m1, 2, 120 - m1, '#9EB2AD');
            const m2 = Math.floor(100 - Math.sin(x * 0.025 + 2.3) * 18 - Math.cos(x * 0.05) * 8);
            pxRect(c, x, m2, 2, 120 - m2, '#5C7B7A');
          }

          // Right foreground ink cliff + traditional red pixel pavilion
          for (let x = 196; x < pw; x++) {
            const cy = Math.floor(118 - Math.min(34, (x - 196) * 0.55) + Math.sin(x * 0.12) * 2);
            pxRect(c, x, cy, 1, 122 - cy, '#243038');
          }

          // Traditional upturned-eave pixel pavilion (飞檐亭)
          const px0 = 236, py0 = 84;
          // Stone base & vermilion pillars
          pxRect(c, px0 - 16, py0, 32, 4, '#39464E');
          pxRect(c, px0 - 12, py0 - 14, 2, 14, '#C13B2B');
          pxRect(c, px0 + 10, py0 - 14, 2, 14, '#C13B2B');
          // Lower upturned roof
          pxRect(c, px0 - 20, py0 - 16, 40, 3, '#1E282F');
          pxRect(c, px0 - 22, py0 - 18, 4, 2, '#1E282F');
          pxRect(c, px0 + 18, py0 - 18, 4, 2, '#1E282F');
          // Upper roof & finial
          pxRect(c, px0 - 13, py0 - 21, 26, 5, '#2A3740');
          pxRect(c, px0 - 7, py0 - 25, 14, 4, '#1E282F');
          pxRect(c, px0 - 1, py0 - 29, 2, 4, '#D4AF37');

          // Swaying warm red lantern under eave
          const sway = Math.round(Math.sin(t * 2.4) * 1.5);
          pxRect(c, px0 - 16 + sway, py0 - 13, 1, 3, '#1E282F');
          pxRect(c, px0 - 17 + sway, py0 - 10, 3, 4, '#FF6B35');
          pxRect(c, px0 - 16 + sway, py0 - 9, 1, 2, '#FFE89E');

          // Tranquil misty lake (y = 120..180)
          pxRect(c, 0, 120, pw, 60, '#C8D3CD');
          pxRect(c, 0, 120, pw, 1, '#5C7B7A');
          // Soft horizontal water ripples
          for (let ry = 124; ry < 176; ry += 4) {
            const shift = Math.round(Math.sin(ts * 2 + ry * 0.3) * 6);
            pxRect(c, 20 + shift, ry, 42, 1, 'rgba(92,123,122,0.32)');
            pxRect(c, 180 - shift, ry + 1, 56, 1, 'rgba(36,48,56,0.28)');
          }

          // Lone bamboo raft + straw-hat ferryman gliding across lake
          const bx = Math.round(42 + (t / 8) * 115);
          const by = 142 + Math.round(Math.sin(t * 2.2) * 1);
          // Boat hull
          pxRect(c, bx, by, 26, 3, '#243038');
          pxRect(c, bx - 3, by - 1, 4, 2, '#243038');
          pxRect(c, bx + 25, by - 1, 4, 2, '#243038');
          // Ferryman silhouette + bamboo hat (斗笠)
          pxRect(c, bx + 11, by - 8, 4, 8, '#1E282F');
          pxRect(c, bx + 8, by - 10, 10, 2, '#C5A059');
          pxRect(c, bx + 11, by - 11, 4, 1, '#C5A059');
          // Glowing bow lantern
          pxRect(c, bx + 24, by - 5, 2, 3, '#FFB703');
          // Water reflection of boat
          pxRect(c, bx + 2, by + 5, 22, 1, 'rgba(36,48,56,0.35)');
          pxRect(c, bx + 24, by + 6, 3, 2, 'rgba(255,183,3,0.45)');

          // Drifting crimson plum-blossom petals
          const randP = U.rng(1909);
          for (let i = 0; i < 22; i++) {
            const px = ((randP() * pw - t * (16 + randP() * 12)) % pw + pw) % pw;
            const py = ((randP() * ph + t * (10 + randP() * 8) + Math.sin(t * 3 + i) * 4) % ph + ph) % ph;
            pxRect(c, px, py, 2, 1, i % 2 === 0 ? '#C13B2B' : '#E57A6B');
          }

          // Traditional vertical seal stamp on top-left
          pxRect(c, 12, 12, 14, 40, '#F3F0E4');
          pxRect(c, 12, 12, 14, 1, '#243038');
          pxRect(c, 12, 51, 14, 1, '#243038');
          pxRect(c, 12, 12, 1, 40, '#243038');
          pxRect(c, 25, 12, 1, 40, '#243038');
          pxRect(c, 15, 42, 8, 7, '#C13B2B');
          c.fillStyle = '#243038';
          c.font = 'bold 8px serif';
          c.fillText('江', 15, 24);
          c.fillText('湖', 15, 36);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 20. 高清像素光影 HD-2D (HD-2D Lit Dungeon & Torchlight)
    // ------------------------------------------------------------------------
    {
      id: 'hd2d-torchlight',
      num: '20',
      category: 'pixel',
      name: '高清像素光影 HD-2D',
      enName: 'HD-2D Lit Sanctuary',
      tag: '像素风 · HD-2D 光影',
      stack: '320×180 像素建筑 + 现代动态火把辉光',
      palette: ['#1A141E', '#FF9F1C', '#FFE66D', '#3A86FF'],
      motion: '16-Bit 像素石窟叠加现代体积光 · 跳动火把 · 悬浮秘法水晶',
      bestFor: '史诗/奇幻叙事、知识宝库书单、深度长视频高级转场',
      desc: '还原《八方旅人》标志性 HD-2D 美学：底层是严密锐利的 16-Bit 像素石拱与书架，上层叠加现代平滑体积光束、摇曳火把辉光与金色尘埃。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const buf = getPixelBuffer('hd2d-sanctuary', 320, 180);

        // Pass 1: Crisp 16-bit pixel architecture
        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          pxRect(c, 0, 0, pw, ph, '#16111B');

          // Stone masonry brick wall
          for (let row = 0; row < 14; row++) {
            const by = row * 10;
            const offset = (row % 2) * 12;
            for (let bx = -12; bx < pw; bx += 24) {
              const shade = (bx * 7 + row * 13) % 3 === 0 ? '#231C2B' : '#1E1726';
              pxRect(c, bx + offset, by, 22, 8, shade);
            }
          }

          // Three Gothic stone archways / recessed library shelves
          [56, 160, 264].forEach((ax, idx) => {
            pxRect(c, ax - 34, 24, 68, 114, '#100C14');
            // Arch stone frame
            pxRect(c, ax - 38, 20, 4, 118, '#382E42');
            pxRect(c, ax + 34, 20, 4, 118, '#382E42');
            pxRect(c, ax - 38, 18, 76, 6, '#433750');
            if (idx !== 1) {
              // Bookshelves inside side arches
              for (let sy = 40; sy < 130; sy += 18) {
                pxRect(c, ax - 32, sy, 64, 3, '#4A3428');
                for (let bk = -28; bk < 28; bk += 6) {
                  const bh = 8 + ((bk + sy) % 5);
                  const cols = ['#8B3A3A', '#3B5E7A', '#5E7A4B', '#9C6B30', '#5E437A'];
                  pxRect(c, ax + bk, sy - bh, 4, bh, cols[Math.abs(bk + sy) % cols.length]);
                }
              }
            }
          });

          // Checkered stone floor
          pxRect(c, 0, 138, pw, 42, '#211A29');
          for (let fy = 138; fy < 180; fy += 8) {
            for (let fx = 0; fx < pw; fx += 16) {
              if (((fx / 16) + ((fy - 138) / 8)) % 2 === 0) {
                pxRect(c, fx, fy, 16, 8, '#2B2236');
              }
            }
          }

          // Central stone pedestal + floating arcane pixel crystal
          pxRect(c, 144, 114, 32, 26, '#3D344A');
          pxRect(c, 140, 110, 40, 5, '#524663');
          pxRect(c, 142, 136, 36, 4, '#2A2233');

          const cryY = 78 + Math.round(Math.sin(t * 2.5) * 4);
          // Diamond pixel crystal
          for (let r = -12; r <= 12; r++) {
            const half = Math.max(1, Math.round((12 - Math.abs(r)) * 0.65));
            pxRect(c, 160 - half, cryY + r, half * 2, 1, r < 0 ? '#72EFDD' : '#3A86FF');
          }
          pxRect(c, 158, cryY - 6, 2, 8, '#FFFFFF');

          // Two wall torches with animated 3-frame pixel fire
          const flicker = Math.floor(t * 10) % 3;
          [106, 214].forEach((tx) => {
            pxRect(c, tx - 2, 74, 4, 14, '#5C4033');
            pxRect(c, tx - 4, 72, 8, 3, '#3D344A');
            // Flame
            pxRect(c, tx - 3, 64 - flicker, 6, 8 + flicker, '#FF6B00');
            pxRect(c, tx - 2, 66 - (flicker % 2), 4, 6, '#FFBE0B');
            pxRect(c, tx - 1, 68, 2, 3, '#FFF8D6');
          });
        });

        // Pass 2: Modern HD-2D smooth dynamic lighting, god-rays & bokeh dust!
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Flickering warm torchlight radial pools
        const fl = 0.88 + 0.12 * Math.sin(t * 17) + 0.06 * Math.cos(t * 29);
        [106 / 320, 214 / 320].forEach((nx) => {
          const lx = nx * w, ly = (68 / 180) * h;
          const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.28 * fl);
          g.addColorStop(0, 'rgba(255, 190, 60, 0.52)');
          g.addColorStop(0.45, 'rgba(255, 115, 20, 0.22)');
          g.addColorStop(1, 'rgba(255, 100, 0, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });

        // Arcane sapphire crystal bloom
        const cx = w * 0.5, cy = ((78 + Math.sin(t * 2.5) * 4) / 180) * h;
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.24);
        cg.addColorStop(0, 'rgba(114, 239, 221, 0.55)');
        cg.addColorStop(0.45, 'rgba(58, 134, 255, 0.24)');
        cg.addColorStop(1, 'rgba(58, 134, 255, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, h);

        // Diagonal volumetric god-rays from top
        const rayG = ctx.createLinearGradient(w * 0.35, 0, w * 0.55, h * 0.85);
        rayG.addColorStop(0, 'rgba(255, 240, 200, 0.14)');
        rayG.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.fillStyle = rayG;
        ctx.beginPath();
        ctx.moveTo(w * 0.36, 0); ctx.lineTo(w * 0.50, 0);
        ctx.lineTo(w * 0.64, h); ctx.lineTo(w * 0.44, h);
        ctx.closePath();
        ctx.fill();

        // Floating golden bokeh dust motes
        const rand = U.rng(2020);
        for (let i = 0; i < 28; i++) {
          const dx = (rand() * w + Math.sin(t * 0.7 + i) * 18 + w) % w;
          const dy = (rand() * h - t * (10 + rand() * 14) + h * 10) % h;
          const a = 0.35 + 0.55 * Math.sin(t * 2.5 + i * 1.3);
          ctx.fillStyle = i % 3 === 0 ? `rgba(114,239,221,${a})` : `rgba(255,230,109,${a})`;
          ctx.beginPath();
          ctx.arc(dx, dy, Math.max(1.5, w * 0.0022), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Subtle HD-2D tilt-shift vignette
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.68);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(8,5,14,0.68)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
      }
    },

    // ------------------------------------------------------------------------
    // 21. 像素太空歌剧与星舰 (Pixel Space Opera · 16-Bit Sci-Fi)
    // ------------------------------------------------------------------------
    {
      id: 'pixel-space-opera',
      num: '21',
      category: 'pixel',
      name: '像素太空歌剧与星舰',
      enName: 'Pixel Space Opera',
      tag: '像素风 · 宇宙科幻',
      stack: '320×180 多层星空 + 土星环 + 等离子星舰',
      palette: ['#070614', '#C724B1', '#4CC9F0', '#FFB703'],
      motion: '三层视差星海 · 像素星云与光环巨行星 · 脉冲推进器巡航',
      bestFor: '宇宙天文科普、科幻世界观、AI/未来主义视频片头',
      desc: '经典 16-Bit 太空歌剧美学（FTL / Starbound）：深空多层视差星海、抖动品红星云、带倾斜光环的气态巨行星与喷射等离子尾焰的像素星舰。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const buf = getPixelBuffer('space-opera', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          pxRect(c, 0, 0, pw, ph, '#060512');

          // Soft pixel nebula clouds (dithered layered discs)
          const neb = [
            { x: 90, y: 65, r: 54, col: 'rgba(114, 9, 183, 0.22)' },
            { x: 135, y: 80, r: 44, col: 'rgba(199, 36, 177, 0.20)' },
            { x: 220, y: 110, r: 62, col: 'rgba(67, 97, 238, 0.20)' },
            { x: 185, y: 60, r: 36, col: 'rgba(76, 201, 240, 0.16)' }
          ];
          neb.forEach(n => {
            c.fillStyle = n.col;
            c.beginPath();
            c.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            c.fill();
          });

          // 3-layer parallax scrolling starfield
          const rand = U.rng(2101);
          for (let i = 0; i < 85; i++) {
            const layer = i % 3;
            const speed = layer === 0 ? 6 : (layer === 1 ? 16 : 36);
            const sx = ((rand() * pw - t * speed) % pw + pw) % pw;
            const sy = Math.floor(rand() * ph);
            const col = layer === 0 ? '#5C6784' : (layer === 1 ? '#B8D4FF' : '#FFFFFF');
            pxRect(c, sx, sy, layer === 2 ? 2 : 1, 1, col);
          }

          // Ringed pixel gas giant planet (top-right)
          const px = 242, py = 62, pr = 26;
          // Back ring arc
          c.strokeStyle = '#9D4EDD';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(px, py, 48, 11, -0.25, Math.PI, Math.PI * 2);
          c.stroke();

          // Planet sphere with pixel banding & crescent shadow
          for (let dy = -pr; dy <= pr; dy++) {
            for (let dx = -pr; dx <= pr; dx++) {
              if (dx * dx + dy * dy <= pr * pr) {
                const lit = dx * -0.7 + dy * -0.45 > -8;
                let col;
                if (!lit) {
                  col = '#161130';
                } else {
                  const band = Math.floor((dy + pr) / 6) % 3;
                  col = band === 0 ? '#4CC9F0' : (band === 1 ? '#4895EF' : '#B5179E');
                }
                c.fillStyle = col;
                c.fillRect(px + dx, py + dy, 1, 1);
              }
            }
          }
          // Front ring arc
          c.strokeStyle = '#F72585';
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(px, py, 48, 11, -0.25, 0, Math.PI);
          c.stroke();
          c.strokeStyle = '#FFD166';
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(px, py, 42, 9, -0.25, 0, Math.PI);
          c.stroke();

          // Hero Pixel Starship cruising smoothly with bobbing & plasma thrusters
          const shipX = 112 + Math.round(Math.sin(t * 0.9) * 10);
          const shipY = 104 + Math.round(Math.sin(t * 2.1) * 5);
          const thrust = 10 + (Math.floor(t * 18) % 8);

          // Animated plasma thruster flame
          pxRect(c, shipX - 24 - thrust, shipY - 2, thrust + 4, 5, '#4CC9F0');
          pxRect(c, shipX - 20 - Math.floor(thrust * 0.7), shipY - 1, Math.floor(thrust * 0.7) + 4, 3, '#FFFFFF');
          pxRect(c, shipX - 22 - Math.floor(thrust * 0.5), shipY - 6, Math.floor(thrust * 0.5) + 2, 2, '#FFB703');
          pxRect(c, shipX - 22 - Math.floor(thrust * 0.5), shipY + 5, Math.floor(thrust * 0.5) + 2, 2, '#FFB703');

          // Starship wings & fuselage
          pxRect(c, shipX - 20, shipY - 11, 16, 23, '#3A4366'); // Tail wing
          pxRect(c, shipX - 16, shipY - 8, 18, 17, '#64749E');
          pxRect(c, shipX - 18, shipY - 5, 42, 11, '#CBD5E1'); // Main hull
          pxRect(c, shipX + 24, shipY - 3, 10, 7, '#E2E8F0');  // Nose cone
          pxRect(c, shipX + 34, shipY - 1, 5, 3, '#FFFFFF');
          // Hull stripe & glowing cyan cockpit canopy
          pxRect(c, shipX - 12, shipY + 2, 32, 2, '#F72585');
          pxRect(c, shipX + 6, shipY - 4, 12, 4, '#00F0FF');
          pxRect(c, shipX + 9, shipY - 3, 6, 1, '#FFFFFF');

          // Minimal starship telemetry bar
          pxRect(c, 10, 154, 146, 16, 'rgba(10, 12, 30, 0.78)');
          pxRect(c, 10, 154, 2, 16, '#4CC9F0');
          c.fillStyle = '#4CC9F0';
          c.font = 'bold 7px monospace';
          c.fillText('SECTOR 09 // WARP CRUISE 0.85c', 16, 164);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 22. 昭和街机霓虹咖啡馆 (Showa Pixel Lo-Fi Cafe)
    // ------------------------------------------------------------------------
    {
      id: 'lofi-pixel-cafe',
      num: '22',
      category: 'pixel',
      name: '昭和治愈 Lo-Fi 像素咖啡馆',
      enName: 'Showa Pixel Lo-Fi Cafe',
      tag: '像素风 · 治愈室内',
      stack: '320×180 室内窗景 + 蒸汽咖啡 + 雨滴玻璃',
      palette: ['#2B1B17', '#FFB347', '#1D2B44', '#6A994E'],
      motion: '窗外细雨与暖光街灯 · 咖啡热气袅袅 · 旋转黑胶唱片',
      bestFor: '播客/电台背景、读书分享、晚间治愈科普、学习陪伴视频',
      desc: '经典 Lo-Fi 像素室内窗景美学（Coffee Talk 风格）：窗外是细雨蒙蒙的靛蓝街巷，室内暖黄吊灯轻晃，木吧台上咖啡热气袅袅升起，黑胶唱片匀速旋转。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const ts = U.stepTime(t, 10);
        const buf = getPixelBuffer('lofi-cafe', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Warm mahogany interior wall
          pxRect(c, 0, 0, pw, ph, '#2B1B17');
          // Subtle wood paneling stripes
          for (let x = 0; x < pw; x += 16) {
            pxRect(c, x, 0, 1, 130, '#221411');
          }

          // Large cafe picture window (x = 34..216, y = 18..116)
          const wx = 34, wy = 18, ww = 182, wh = 98;
          pxRect(c, wx, wy, ww, wh, '#162238'); // Rainy dusk sky outside

          // Outside alley buildings + warm distant shop windows
          pxRect(c, wx + 6, wy + 34, 44, 64, '#101829');
          pxRect(c, wx + 56, wy + 22, 52, 76, '#131D31');
          pxRect(c, wx + 114, wy + 40, 62, 58, '#0F1726');
          // Glowing distant windows
          const outWins = [
            [48, 62, '#FFB347'], [62, 62, '#FFB347'], [102, 50, '#FF6B6B'],
            [118, 50, '#FFB347'], [164, 68, '#64DFDF'], [180, 68, '#FFB347']
          ];
          outWins.forEach(([ox, oy, col]) => pxRect(c, ox, oy, 8, 10, col));

          // Raindrops sliding down the glass pane
          const randR = U.rng(2201);
          for (let i = 0; i < 36; i++) {
            const rx = wx + 4 + Math.floor(randR() * (ww - 8));
            const ry = wy + Math.floor((randR() * wh + t * (28 + randR() * 24)) % wh);
            pxRect(c, rx, ry, 1, 4, 'rgba(165, 200, 240, 0.45)');
          }

          // Window wooden frame & mullions
          pxRect(c, wx - 4, wy - 4, ww + 8, 4, '#4A2E24');
          pxRect(c, wx - 4, wy + wh, ww + 8, 5, '#4A2E24');
          pxRect(c, wx - 4, wy, 4, wh, '#4A2E24');
          pxRect(c, wx + ww, wy, 4, wh, '#4A2E24');
          pxRect(c, wx + 90, wy, 3, wh, '#3D251D');

          // Swaying warm pendant lamp hanging from top
          const lampSway = Math.round(Math.sin(t * 1.2) * 2);
          pxRect(c, 124 + lampSway, 0, 1, 28, '#1A0F0D');
          pxRect(c, 114 + lampSway, 28, 22, 6, '#C86D3B');
          pxRect(c, 118 + lampSway, 34, 14, 3, '#FFE89E');
          // Soft warm light cone
          c.fillStyle = 'rgba(255, 179, 71, 0.12)';
          c.beginPath();
          c.moveTo(116 + lampSway, 36);
          c.lineTo(134 + lampSway, 36);
          c.lineTo(175 + lampSway, 130);
          c.lineTo(75 + lampSway, 130);
          c.closePath();
          c.fill();

          // Right wall shelf with potted pixel plant & spinning vinyl player
          pxRect(c, 232, 68, 76, 4, '#5A392B');
          // Potted plant
          pxRect(c, 286, 56, 12, 12, '#C85A3B');
          pxRect(c, 288, 46, 3, 10, '#6A994E');
          pxRect(c, 293, 48, 3, 8, '#4F772D');
          pxRect(c, 284, 50, 4, 6, '#90A955');
          // Vinyl turntable on shelf
          pxRect(c, 238, 56, 36, 12, '#3D251D');
          pxRect(c, 242, 54, 24, 3, '#141414'); // Spinning disc
          const spinX = 244 + Math.floor((t * 14) % 18);
          pxRect(c, spinX, 54, 3, 1, '#FFB347'); // Disc glint

          // Cozy wooden cafe counter in foreground (y = 128..180)
          pxRect(c, 0, 128, pw, 6, '#6E4735');
          pxRect(c, 0, 134, pw, 46, '#3D251D');

          // Steaming ceramic coffee mug on counter
          const mx = 114, my = 112;
          pxRect(c, mx, my, 16, 16, '#F4EFE6');
          pxRect(c, mx + 16, my + 3, 4, 9, '#F4EFE6');
          pxRect(c, mx + 16, my + 5, 2, 5, '#2B1B17');
          pxRect(c, mx + 2, my + 2, 12, 2, '#5C3A21'); // Coffee rim
          // Rising animated pixel steam curls
          for (let s = 0; s < 3; s++) {
            const age = (ts * 0.65 + s * 0.33) % 1;
            const sy = my - 3 - Math.round(age * 20);
            const sx = mx + 4 + s * 4 + Math.round(Math.sin(age * 7 + s) * 2);
            c.fillStyle = `rgba(255, 245, 230, ${(1 - age) * 0.72})`;
            c.fillRect(sx, sy, 2, 3);
          }

          // Open notebook + glowing pixel audio visualizer bar on counter
          pxRect(c, 152, 122, 46, 6, '#EFE6D5');
          pxRect(c, 174, 122, 2, 6, '#B8A890');

          // Minimal warm Lo-Fi tape badge
          pxRect(c, 16, 146, 136, 20, '#221411');
          pxRect(c, 16, 146, 2, 20, '#FFB347');
          c.fillStyle = '#FFB347';
          c.font = 'bold 7px monospace';
          c.fillText('☕ LO-FI PIXEL CAFE · RAINY', 24, 158);
        });
      }
    }
  ];
})();
