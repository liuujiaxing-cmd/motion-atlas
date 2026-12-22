// ============================================================================
// 12+4 电影级代码动效风格库 — Part 3: 像素风专场 (Styles 13 - 16)
// 采用真实低分辨率离屏像素缓冲 (320×180 / 240×135) + imageSmoothingEnabled=false
// 严格遵循确定性时间函数 render(ctx, w, h, t)，像素边缘绝对锐利无模糊
// ============================================================================

(function () {
  // Helper: create/reuse an offscreen crisp pixel buffer and blit cleanly to main canvas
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
        // Node verification fallback
        canvas = { width: pw, height: ph, getContext: () => null };
      }
      b = { canvas, ctx: canvas.getContext ? canvas.getContext('2d') : null, w: pw, h: ph };
      buffers[key] = b;
    }
    return b;
  }

  function blitPixelBuffer(dstCtx, dstW, dstH, buf, drawFn) {
    if (!buf.ctx) {
      // Fallback for headless Node mock verification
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

  // Integer pixel rect helper
  function pxRect(c, x, y, w, h, color) {
    if (color) c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Draw a mini 2D bitmap sprite (array of strings, '.' = transparent)
  function drawSprite(c, sprite, ox, oy, paletteMap, scale = 1) {
    for (let r = 0; r < sprite.length; r++) {
      const row = sprite[r];
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === '.' || !paletteMap[ch]) continue;
        c.fillStyle = paletteMap[ch];
        c.fillRect(Math.round(ox + col * scale), Math.round(oy + r * scale), scale, scale);
      }
    }
  }

  window.STYLES_PART3_PIXEL = [
    // ------------------------------------------------------------------------
    // 13. 霓虹雨夜像素赛博 (Cyberpunk Pixel Rain)
    // ------------------------------------------------------------------------
    {
      id: 'cyberpunk-pixel-rain',
      num: '13',
      category: 'pixel',
      name: '霓虹雨夜像素赛博',
      enName: 'Cyberpunk Pixel Rain',
      tag: '像素风 · 赛博雨夜',
      stack: '320×180 像素缓冲 + 视差高架 + 积水倒影',
      palette: ['#0D0E21', '#FF2A85', '#00F0FF', '#FFB703'],
      motion: '斜向像素雨丝 · 高架悬浮列车 · 霓虹招牌频闪与水面倒影',
      bestFor: '科幻/AI 世界观故事、城市夜话、Lo-Fi 音乐 MV、赛博科普',
      desc: '致敬 16-bit 像素赛博美学（VA-11 Hall-A / Katana ZERO）：320×180 锐利像素画布上，多层霓虹摩天楼、疾驰高架列车、雨滴与湿润路面倒影交织。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const ts = U.stepTime(t, 12);
        const buf = getPixelBuffer('cyber-rain', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Layered night sky bands with ordered dither strips
          const skyColors = ['#090A1A', '#0E1029', '#17143A', '#241748', '#331B54'];
          const bandH = Math.ceil(115 / skyColors.length);
          skyColors.forEach((col, i) => {
            pxRect(c, 0, i * bandH, pw, bandH + 1, col);
            // 1px Bayer-style dither transition
            if (i > 0) {
              c.fillStyle = skyColors[i - 1];
              for (let x = 0; x < pw; x += 2) {
                c.fillRect(x + (i % 2), i * bandH, 1, 1);
              }
            }
          });

          // Giant low-hanging pixel moon/hologram disc
          const moonX = 246, moonY = 42, moonR = 22;
          for (let dy = -moonR; dy <= moonR; dy++) {
            for (let dx = -moonR; dx <= moonR; dx++) {
              if (dx * dx + dy * dy <= moonR * moonR) {
                const strip = (dy + moonR) % 4 === 0 && dy > 2;
                if (!strip) {
                  c.fillStyle = dy < -4 ? '#FF7EB6' : (dy < 8 ? '#FF2A85' : '#A81C6E');
                  c.fillRect(moonX + dx, moonY + dy, 1, 1);
                }
              }
            }
          }

          // Distant skyline silhouette
          const randFar = U.rng(1301);
          for (let bx = 0; bx < pw; bx += 18) {
            const bh = 30 + Math.floor(randFar() * 55);
            const bw = 14 + Math.floor(randFar() * 10);
            pxRect(c, bx, 124 - bh, bw, bh, '#13132E');
            // Distant antenna
            if (randFar() > 0.55) {
              pxRect(c, bx + Math.floor(bw / 2), 124 - bh - 10, 1, 10, '#2B2457');
              if (Math.floor(t * 2 + bx) % 2 === 0) {
                pxRect(c, bx + Math.floor(bw / 2), 124 - bh - 11, 1, 1, '#FF2A85');
              }
            }
          }

          // Midground detailed cyberpunk towers + glowing windows
          const buildings = [
            { x: 6, w: 38, h: 86, col: '#181838', accent: '#00F0FF' },
            { x: 48, w: 32, h: 68, col: '#1D183D', accent: '#FF2A85' },
            { x: 86, w: 46, h: 98, col: '#151633', accent: '#FFB703' },
            { x: 140, w: 34, h: 74, col: '#1C183B', accent: '#00F0FF' },
            { x: 184, w: 44, h: 92, col: '#141530', accent: '#FF2A85' },
            { x: 238, w: 36, h: 78, col: '#1A1738', accent: '#00F0FF' },
            { x: 278, w: 40, h: 90, col: '#13142E', accent: '#FFB703' }
          ];
          const randWin = U.rng(1302);
          buildings.forEach((b, bi) => {
            const by = 128 - b.h;
            pxRect(c, b.x, by, b.w, b.h, b.col);
            // Rim edge light
            pxRect(c, b.x, by, 1, b.h, b.accent);
            // Window grid
            for (let wy = by + 6; wy < 122; wy += 6) {
              for (let wx = b.x + 4; wx < b.x + b.w - 4; wx += 5) {
                const on = randWin() > 0.42;
                if (on) {
                  const flicker = (wx + wy) % 17 === 0 && Math.floor(t * 6) % 3 === 0;
                  if (!flicker) {
                    const wCol = randWin() > 0.72 ? b.accent : (randWin() > 0.5 ? '#FFD166' : '#5EEAD4');
                    pxRect(c, wx, wy, 3, 3, wCol);
                  }
                }
              }
            }
            // Vertical neon billboard on selected towers
            if (bi === 0 || bi === 2 || bi === 4) {
              const blink = !(bi === 2 && Math.floor(t * 7) % 11 === 0);
              const sx = b.x + b.w - 4;
              const sy = by + 12;
              pxRect(c, sx, sy, 8, 28, '#090A18');
              pxRect(c, sx, sy, 8, 1, blink ? b.accent : '#333');
              pxRect(c, sx, sy + 27, 8, 1, blink ? b.accent : '#333');
              if (blink) {
                for (let k = 0; k < 4; k++) {
                  pxRect(c, sx + 2, sy + 4 + k * 6, 4, 3, b.accent);
                }
              }
            }
          });

          // Elevated monorail track + glowing hover-train gliding smoothly
          pxRect(c, 0, 108, pw, 4, '#0B0C1C');
          pxRect(c, 0, 107, pw, 1, '#3B3D6B');
          const trainX = ((t * 95) % (pw + 120)) - 90;
          pxRect(c, trainX, 101, 68, 6, '#1E2442');
          pxRect(c, trainX, 101, 68, 1, '#00F0FF');
          for (let tx = 4; tx < 62; tx += 9) {
            pxRect(c, trainX + tx, 103, 6, 2, '#FFE066');
          }
          // Headlight beam
          pxRect(c, trainX + 68, 102, 12, 3, 'rgba(0,240,255,0.45)');

          // Wet reflective cyberpunk street (y = 128..180)
          pxRect(c, 0, 128, pw, 52, '#0B0C1E');
          pxRect(c, 0, 128, pw, 1, '#303460');

          // Neon reflections shimmering on wet asphalt
          const refl = [
            { x: 14, w: 24, col: '#00F0FF' },
            { x: 56, w: 20, col: '#FF2A85' },
            { x: 96, w: 30, col: '#FFB703' },
            { x: 192, w: 28, col: '#FF2A85' },
            { x: 248, w: 26, col: '#00F0FF' }
          ];
          refl.forEach((rf, idx) => {
            for (let ry = 131; ry < 176; ry += 3) {
              const wave = Math.round(Math.sin(ts * 6 + ry * 0.4 + idx) * 3);
              const shrink = Math.max(4, rf.w - (ry - 130) * 0.3);
              c.fillStyle = rf.col;
              c.globalAlpha = Math.max(0.08, 0.45 - (ry - 130) * 0.008);
              c.fillRect(Math.round(rf.x + wave), ry, Math.round(shrink), 2);
            }
          });
          c.globalAlpha = 1;

          // Street road lane dashes
          for (let lx = 0; lx < pw; lx += 24) {
            pxRect(c, lx, 152, 10, 1, 'rgba(255,183,3,0.45)');
          }

          // Diagonal pixel rain streaks + puddle splash rings
          const randRain = U.rng(1309);
          for (let i = 0; i < 65; i++) {
            const rx0 = randRain() * (pw + 40);
            const ry0 = randRain() * ph;
            const spd = 110 + randRain() * 70;
            const ry = (ry0 + t * spd) % ph;
            const rx = ((rx0 - t * spd * 0.28) % pw + pw) % pw;
            c.fillStyle = i % 3 === 0 ? 'rgba(0,240,255,0.55)' : 'rgba(200,220,255,0.35)';
            c.fillRect(Math.round(rx), Math.round(ry), 1, 5);
            c.fillRect(Math.round(rx) - 1, Math.round(ry) + 4, 1, 3);
          }

          // Puddle splash ripples
          for (let s = 0; s < 8; s++) {
            const phase = (ts * 2.2 + s * 0.37) % 1;
            const sx = 24 + s * 38;
            const sy = 136 + (s % 3) * 14;
            const rw = Math.round(phase * 8);
            c.fillStyle = `rgba(0, 240, 255, ${(1 - phase) * 0.65})`;
            c.fillRect(sx - rw, sy, rw * 2 + 1, 1);
          }

          // Pixel HUD corner tag
          pxRect(c, 8, 8, 92, 14, 'rgba(9,10,26,0.82)');
          pxRect(c, 8, 8, 92, 1, '#00F0FF');
          c.fillStyle = '#00F0FF';
          c.font = 'bold 8px monospace';
          c.fillText('NEO-SHANGHAI // 2099', 12, 18);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 14. 掌机四色绿屏 Game Boy (Game Boy DMG-01 4-Color)
    // ------------------------------------------------------------------------
    {
      id: 'gameboy-dmg',
      num: '14',
      category: 'pixel',
      name: '掌机四色绿屏 Game Boy',
      enName: 'Game Boy DMG-01 4-Color',
      tag: '像素风 · 掌机复古',
      stack: '240×135 四色点阵 + RPG 对话框',
      palette: ['#9BBC0F', '#8BAC0F', '#306230', '#0F380F'],
      motion: '四色经典调色盘 · 英雄四帧步行循环 · RPG 打字机对话框',
      bestFor: '游戏史、趣味互动科普、极客 Vlog 转场、怀旧叙事',
      desc: '严格限定 1989 年初代 Game Boy DMG-01 的 4 种橄榄绿阶，自带点阵液晶格纹、4 帧循环像素勇者与经典底部 RPG 对话框。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const ts = U.stepTime(t, 10);
        const buf = getPixelBuffer('gb-dmg', 240, 135);

        const C0 = '#9BBC0F'; // Lightest
        const C1 = '#8BAC0F'; // Light
        const C2 = '#306230'; // Dark
        const C3 = '#0F380F'; // Darkest

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // LCD background
          pxRect(c, 0, 0, pw, ph, C0);

          // Scrolling pixel clouds
          const cloudSprite = [
            '....1111....',
            '..11000011..',
            '.1000000001.',
            '100000000001',
            '.1111111111.'
          ];
          const cloudMap = { '0': C0, '1': C2 };
          for (let i = 0; i < 4; i++) {
            const cx = ((i * 74 - ts * 14) % (pw + 40) + pw + 40) % (pw + 40) - 24;
            const cy = 12 + (i % 2) * 12;
            drawSprite(c, cloudSprite, cx, cy, cloudMap, 2);
          }

          // Distant stepped pixel mountains (parallax)
          for (let x = 0; x < pw; x += 2) {
            const mh = Math.floor(20 + Math.sin((x + ts * 12) * 0.045) * 12 + Math.cos((x + ts * 12) * 0.09) * 6);
            pxRect(c, x, 80 - mh, 2, mh, C1);
            pxRect(c, x, 80 - mh, 2, 2, C2);
          }

          // Midground pixel trees scrolling
          const treeSprite = [
            '..33..',
            '.3223.',
            '321123',
            '322223',
            '.3223.',
            '..33..',
            '..33..'
          ];
          const treeMap = { '1': C1, '2': C2, '3': C3 };
          for (let i = 0; i < 6; i++) {
            const tx = ((i * 48 - ts * 28) % (pw + 32) + pw + 32) % (pw + 32) - 16;
            drawSprite(c, treeSprite, tx, 66, treeMap, 2);
          }

          // Ground strip with classic tiled brick/grass pattern
          pxRect(c, 0, 80, pw, 16, C2);
          pxRect(c, 0, 80, pw, 2, C3);
          const scroll = Math.floor(ts * 36) % 12;
          for (let gx = -scroll; gx < pw; gx += 12) {
            pxRect(c, gx, 83, 6, 2, C1);
            pxRect(c, gx + 4, 88, 6, 2, C3);
          }

          // Animated pixel hero (2-frame stride + bounce)
          const stepFrame = Math.floor(t * 6) % 2;
          const heroA = [
            '..3333..',
            '.311113.',
            '.313133.',
            '.311113.',
            '..3223..',
            '.322223.',
            '.3.33.3.',
            '...3.3..'
          ];
          const heroB = [
            '..3333..',
            '.311113.',
            '.313133.',
            '.311113.',
            '..3223..',
            '.322223.',
            '..3..3..',
            '.3....3.'
          ];
          const heroMap = { '1': C0, '2': C2, '3': C3 };
          drawSprite(c, stepFrame === 0 ? heroA : heroB, 56, 63 - stepFrame, heroMap, 2);

          // Floating spinning pixel coin ahead of hero
          const coinPhase = Math.floor(t * 5) % 2;
          const coinSprite = coinPhase === 0
            ? ['.33.', '3013', '3013', '.33.']
            : ['..3.', '..03', '..03', '..3.'];
          const coinBob = Math.round(Math.sin(t * 5) * 2);
          drawSprite(c, coinSprite, 148, 56 + coinBob, { '0': C0, '1': C1, '3': C3 }, 2);

          // Top classic HUD bar (SCORE / HP)
          pxRect(c, 0, 0, pw, 11, C3);
          c.fillStyle = C0;
          c.font = 'bold 7px monospace';
          c.fillText('HP ███░  LV.08', 6, 8);
          c.fillText(`SCORE ${String(Math.floor(t * 120)).padStart(5, '0')}`, 166, 8);

          // Bottom classic RPG double-border dialogue box
          pxRect(c, 4, 96, pw - 8, 35, C0);
          pxRect(c, 4, 96, pw - 8, 2, C3);
          pxRect(c, 4, 129, pw - 8, 2, C3);
          pxRect(c, 4, 96, 2, 35, C3);
          pxRect(c, pw - 6, 96, 2, 35, C3);
          // Inner hairline
          pxRect(c, 7, 99, pw - 14, 1, C2);
          pxRect(c, 7, 127, pw - 14, 1, C2);

          const fullMsg1 = '▶ GAME BOY DMG-01 MODE READY!';
          const fullMsg2 = '  4-SHADE PIXEL ENGINE ACTIVE.';
          const chars = Math.floor((t % 8) * 14);
          c.fillStyle = C3;
          c.font = 'bold 8px monospace';
          c.fillText(fullMsg1.slice(0, Math.min(fullMsg1.length, chars)), 12, 111);
          if (chars > fullMsg1.length) {
            c.fillText(fullMsg2.slice(0, Math.min(fullMsg2.length, chars - fullMsg1.length)), 12, 122);
          }
          // Blinking advance triangle
          if (Math.floor(t * 3) % 2 === 0) {
            pxRect(c, pw - 16, 120, 5, 1, C3);
            pxRect(c, pw - 15, 121, 3, 1, C3);
            pxRect(c, pw - 14, 122, 1, 1, C3);
          }
        });

        // Subtle authentic LCD dot-matrix pixel grid overlay on final canvas
        ctx.fillStyle = 'rgba(15, 56, 15, 0.12)';
        const stepX = w / 240;
        const stepY = h / 135;
        if (stepX >= 2.5) {
          for (let x = 0; x < w; x += stepX) ctx.fillRect(Math.round(x), 0, 1, h);
          for (let y = 0; y < h; y += stepY) ctx.fillRect(0, Math.round(y), w, 1);
        }
      }
    },

    // ------------------------------------------------------------------------
    // 15. 宫崎骏式治愈像素黄昏 (Cozy 16-Bit Sunset Meadow)
    // ------------------------------------------------------------------------
    {
      id: 'cozy-pixel-sunset',
      num: '15',
      category: 'pixel',
      name: '治愈系 16-Bit 像素黄昏',
      enName: 'Cozy 16-Bit Sunset Meadow',
      tag: '像素风 · 治愈风景',
      stack: '320×180 有序抖动渐变 + 视差风车',
      palette: ['#FF7B54', '#FFD56B', '#3B2C59', '#2D6A4F'],
      motion: '抖动晚霞云海 · 山丘风车缓转 · 暖窗炊烟与萤火虫',
      bestFor: '治愈系叙事、生活/旅行短片、Lo-Fi 陪伴视频、温暖故事片头',
      desc: '汲取 SNES 经典像素风景与《风来之国》光影灵感：复古有序抖动晚霞、缓缓旋转的山丘风车、亮起暖灯的小屋炊烟与草地萤火虫。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const ts = U.stepTime(t, 12);
        const buf = getPixelBuffer('cozy-sunset', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Warm sunset gradient bands with 2x2 ordered dithering
          const bands = ['#2C224A', '#572E5C', '#9E3D5A', '#DF5E53', '#FF8E53', '#FFC864', '#FFE89E'];
          const bh = Math.ceil(112 / bands.length);
          bands.forEach((col, i) => {
            pxRect(c, 0, i * bh, pw, bh + 1, col);
            if (i > 0) {
              c.fillStyle = bands[i - 1];
              for (let x = 0; x < pw; x += 2) {
                c.fillRect(x, i * bh, 1, 1);
                c.fillRect(x + 1, i * bh + 1, 1, 1);
              }
            }
          });

          // Glowing setting sun on horizon
          const sunX = 112, sunY = 98, sunR = 20;
          for (let dy = -sunR; dy <= sunR; dy++) {
            for (let dx = -sunR; dx <= sunR; dx++) {
              if (dx * dx + dy * dy <= sunR * sunR) {
                c.fillStyle = dy < -4 ? '#FFF8D6' : '#FFE066';
                c.fillRect(sunX + dx, sunY + dy, 1, 1);
              }
            }
          }

          // Drifting sunlit cumulus pixel clouds
          const drawCloud = (cx, cy, size) => {
            pxRect(c, cx, cy, size, 6, '#FFE3A3');
            pxRect(c, cx + 4, cy - 4, size - 8, 5, '#FFF2C6');
            pxRect(c, cx + 2, cy + 5, size - 4, 3, '#E87A64');
          };
          drawCloud(((30 + t * 5) % (pw + 80)) - 40, 26, 46);
          drawCloud(((170 + t * 3.5) % (pw + 80)) - 40, 38, 58);
          drawCloud(((260 + t * 4.2) % (pw + 80)) - 40, 20, 36);

          // Distant lavender mountain ridge
          for (let x = 0; x < pw; x += 2) {
            const my = Math.floor(104 - Math.sin(x * 0.02 + 0.5) * 14 - Math.cos(x * 0.05) * 6);
            pxRect(c, x, my, 2, 130 - my, '#4A3661');
          }

          // Distant stone viaduct + tiny cozy pixel train passing
          pxRect(c, 0, 112, pw, 4, '#36284A');
          for (let ax = 6; ax < pw; ax += 18) {
            pxRect(c, ax, 116, 4, 14, '#36284A');
          }
          const trX = ((t * 26) % (pw + 90)) - 60;
          pxRect(c, trX, 107, 42, 5, '#261C38');
          for (let wx = 3; wx < 38; wx += 7) {
            pxRect(c, trX + wx, 109, 4, 2, '#FFE066');
          }

          // Rolling meadow hills (2 layered greens)
          for (let x = 0; x < pw; x++) {
            const h1 = Math.floor(126 + Math.sin(x * 0.016) * 10);
            pxRect(c, x, h1, 1, ph - h1, '#2D5A47');
            const h2 = Math.floor(142 + Math.cos(x * 0.02 + 1.2) * 9);
            pxRect(c, x, h2, 1, ph - h2, '#1E4036');
          }

          // Cozy pixel cottage + glowing window + chimney smoke on right hill
          const hx = 224, hy = 114;
          pxRect(c, hx, hy + 8, 28, 18, '#3D2B3D');
          // Roof
          for (let r = 0; r < 10; r++) {
            pxRect(c, hx - 3 + r, hy + 8 - r, 34 - r * 2, 1, '#B84A4A');
          }
          // Chimney
          pxRect(c, hx + 20, hy - 3, 5, 9, '#2B1F2E');
          // Rising chimney smoke puffs (frame-stepped)
          for (let p = 0; p < 4; p++) {
            const age = (ts * 0.7 + p * 0.25) % 1;
            const sx = hx + 22 + Math.round(age * 14 + Math.sin(age * 6) * 2);
            const sy = hy - 5 - Math.round(age * 24);
            const sr = 2 + Math.round(age * 3);
            c.fillStyle = `rgba(255, 240, 215, ${(1 - age) * 0.75})`;
            c.fillRect(sx, sy, sr, sr);
          }
          // Warm lit cottage windows
          pxRect(c, hx + 5, hy + 13, 6, 6, '#FFD56B');
          pxRect(c, hx + 16, hy + 13, 6, 6, '#FFB703');
          pxRect(c, hx + 8, hy + 13, 1, 6, '#3D2B3D');
          pxRect(c, hx + 5, hy + 16, 6, 1, '#3D2B3D');

          // Rotating pixel windmill on left hill
          const wx = 66, wy = 104;
          pxRect(c, wx - 5, wy, 10, 26, '#33243B');
          pxRect(c, wx - 3, wy - 4, 6, 4, '#B84A4A');
          const hubX = wx, hubY = wy + 2;
          for (let b = 0; b < 4; b++) {
            const ang = t * 0.85 + (b * Math.PI) / 2;
            for (let d = 2; d <= 18; d++) {
              const bx = Math.round(hubX + Math.cos(ang) * d);
              const by = Math.round(hubY + Math.sin(ang) * d);
              pxRect(c, bx, by, 2, 2, '#FFF2C6');
              if (d > 5) {
                const sx = Math.round(bx - Math.sin(ang) * 3);
                const sy = Math.round(by + Math.cos(ang) * 3);
                pxRect(c, sx, sy, 2, 2, '#E8B87D');
              }
            }
          }
          pxRect(c, hubX - 1, hubY - 1, 3, 3, '#FFE066');

          // Glowing pixel fireflies drifting over meadow
          const randFF = U.rng(1505);
          for (let i = 0; i < 18; i++) {
            const fx = Math.round(randFF() * pw + Math.sin(t * 1.4 + i) * 8);
            const fy = Math.round(132 + randFF() * 42 + Math.cos(t * 1.8 + i * 2) * 4);
            const glow = Math.sin(t * 4.5 + i * 1.7) > -0.2;
            if (glow) {
              pxRect(c, fx - 1, fy - 1, 3, 3, 'rgba(255, 224, 102, 0.35)');
              pxRect(c, fx, fy, 1, 1, '#FFF9DB');
            }
          }

          // Subtle pixel caption bar
          c.fillStyle = 'rgba(44, 34, 74, 0.65)';
          pxRect(c, 10, 160, 118, 12);
          c.fillStyle = '#FFE89E';
          c.font = 'bold 7px monospace';
          c.fillText('✦ 16-BIT GOLDEN HOUR', 15, 168);
        });
      }
    },

    // ------------------------------------------------------------------------
    // 16. 等轴测像素微缩城市 (Isometric Pixel Diorama)
    // ------------------------------------------------------------------------
    {
      id: 'iso-pixel-city',
      num: '16',
      category: 'pixel',
      name: '等轴测像素微缩城市',
      enName: 'Isometric Pixel Diorama',
      tag: '像素风 · 微缩建筑',
      stack: '320×180 2:1 等轴测像素体块',
      palette: ['#1B2234', '#E07A5F', '#64DFDF', '#F4F1DE'],
      motion: '悬浮像素岛屿 · 等轴测建筑群 · 发光全息塔与像素无人机',
      bestFor: '城市/经济科普、系统架构全景、产品生态演示、创意片头',
      desc: '严格采用 2:1 像素等轴测斜率（每进 2px 升 1px）绘制悬浮微缩城市：陶土暖建筑、青色玻璃塔、盘旋无人机与呼吸全息核心。',
      render(ctx, w, h, t) {
        const U = window.STYLE_UTILS;
        const buf = getPixelBuffer('iso-pixel', 320, 180);

        blitPixelBuffer(ctx, w, h, buf, (c, pw, ph) => {
          // Deep slate studio backdrop
          pxRect(c, 0, 0, pw, ph, '#161B2B');

          // Subtle isometric dot matrix background
          c.fillStyle = 'rgba(100, 223, 223, 0.10)';
          for (let y = 8; y < ph; y += 12) {
            for (let x = (y % 24 === 8 ? 0 : 12); x < pw; x += 24) {
              c.fillRect(x, y, 1, 1);
            }
          }

          // Floating island bobbing smoothly by integer pixels
          const bob = Math.round(Math.sin(t * 1.6) * 3);
          const ox = 160;
          const oy = 112 + bob;

          // Classic 2:1 pixel isometric projection (tile size = 12)
          const toIso = (gx, gy, gz = 0) => [
            Math.round(ox + (gx - gy) * 12),
            Math.round(oy + (gx + gy) * 6 - gz * 6)
          ];

          // Fill an integer-pixel isometric box
          const drawPixelIsoBox = (gx, gy, gz, dx, dy, dz, colTop, colLeft, colRight) => {
            const p001 = toIso(gx, gy, gz + dz);
            const p101 = toIso(gx + dx, gy, gz + dz);
            const p111 = toIso(gx + dx, gy + dy, gz + dz);
            const p011 = toIso(gx, gy + dy, gz + dz);
            const p010 = toIso(gx, gy + dy, gz);
            const p110 = toIso(gx + dx, gy + dy, gz);
            const p100 = toIso(gx + dx, gy, gz);

            // Top face
            c.fillStyle = colTop;
            c.beginPath();
            c.moveTo(...p001); c.lineTo(...p101); c.lineTo(...p111); c.lineTo(...p011);
            c.closePath(); c.fill();

            // Left face
            c.fillStyle = colLeft;
            c.beginPath();
            c.moveTo(...p010); c.lineTo(...p110); c.lineTo(...p111); c.lineTo(...p011);
            c.closePath(); c.fill();

            // Right face
            c.fillStyle = colRight;
            c.beginPath();
            c.moveTo(...p100); c.lineTo(...p110); c.lineTo(...p111); c.lineTo(...p101);
            c.closePath(); c.fill();
          };

          // Shadow beneath floating island
          c.fillStyle = 'rgba(6, 8, 16, 0.55)';
          const shW = 94 - bob * 2;
          c.fillRect(Math.round(ox - shW), 160, shW * 2, 4);
          c.fillRect(Math.round(ox - shW * 0.7), 164, Math.round(shW * 1.4), 3);

          // Base floating island slab (soil + plaza top)
          drawPixelIsoBox(-4, -4, -1.6, 8, 8, 1.6, '#2E3A59', '#232B42', '#1C2235');
          // Street crossroad strip on plaza
          drawPixelIsoBox(-4, -0.6, 0, 8, 1.2, 0.15, '#3D4C73', '#2E3A59', '#232B42');
          drawPixelIsoBox(-0.6, -4, 0, 1.2, 8, 0.15, '#3D4C73', '#2E3A59', '#232B42');

          // Building 1 (Back-left): Terracotta apartment tower
          const g1 = U.easeOutExpo(U.clamp(t / 1.0));
          drawPixelIsoBox(-3.5, -3.5, 0, 2.4, 2.4, 5.2 * g1, '#F29E85', '#E07A5F', '#B55B45');
          // Glowing pixel windows on Building 1
          if (g1 > 0.7) {
            for (let f = 1; f <= 4; f++) {
              const [wx, wy] = toIso(-3.5, -1.1, f * 1.05);
              pxRect(c, wx + 4, wy, 3, 3, '#FFE89E');
              pxRect(c, wx + 10, wy + 3, 3, 3, f % 2 === 0 ? '#64DFDF' : '#FFE89E');
            }
          }

          // Building 2 (Back-right): Mint glass tech skyscraper
          const g2 = U.easeOutExpo(U.clamp((t - 0.2) / 1.0));
          drawPixelIsoBox(1.1, -3.5, 0, 2.4, 2.4, 7.2 * g2, '#A8F5F5', '#64DFDF', '#38A3A5');
          // Rooftop blinking beacon
          if (g2 > 0.85) {
            const [rx, ry] = toIso(2.3, -2.3, 7.2 * g2);
            pxRect(c, rx, ry - 8, 1, 8, '#F4F1DE');
            if (Math.floor(t * 4) % 2 === 0) {
              pxRect(c, rx - 1, ry - 9, 3, 2, '#FF5A5F');
            }
          }

          // Building 3 (Front-left): Cream studio block + garden roof
          const g3 = U.easeOutExpo(U.clamp((t - 0.4) / 1.0));
          drawPixelIsoBox(-3.5, 1.1, 0, 2.4, 2.4, 3.6 * g3, '#81B29A', '#F4F1DE', '#D4CEB8');

          // Central Plaza: Pulsing cyan holographic crystal pillar
          const pulse = 1 + 0.15 * Math.sin(t * 4);
          const [cx, cy] = toIso(0, 0, 0.2);
          pxRect(c, cx - 4, cy - Math.round(18 * pulse), 8, Math.round(18 * pulse), 'rgba(100, 223, 223, 0.35)');
          pxRect(c, cx - 2, cy - Math.round(22 * pulse), 4, Math.round(22 * pulse), '#64DFDF');
          pxRect(c, cx - 1, cy - Math.round(24 * pulse), 2, Math.round(10 * pulse), '#FFFFFF');

          // Building 4 (Front-right): Compact warm workshop
          const g4 = U.easeOutExpo(U.clamp((t - 0.55) / 1.0));
          drawPixelIsoBox(1.2, 1.2, 0, 2.2, 2.2, 2.8 * g4, '#F2CC8F', '#E09F3E', '#B57C28');

          // Orbiting pixel drone flying around the skyscrapers
          const droneAng = t * 1.4;
          const [dx, dy] = toIso(Math.cos(droneAng) * 3.8, Math.sin(droneAng) * 3.8, 6.2 + Math.sin(t * 3) * 0.6);
          pxRect(c, dx - 3, dy, 6, 2, '#F4F1DE');
          pxRect(c, dx - 1, dy + 2, 2, 1, '#64DFDF');
          // Tiny blinking wingtip
          pxRect(c, dx - 3, dy - 1, 1, 1, '#FF5A5F');
          pxRect(c, dx + 2, dy - 1, 1, 1, '#64DFDF');

          // Minimal top-left pixel title badge
          pxRect(c, 10, 10, 118, 22, 'rgba(22, 27, 43, 0.85)');
          pxRect(c, 10, 10, 2, 22, '#64DFDF');
          c.fillStyle = '#F4F1DE';
          c.font = 'bold 8px monospace';
          c.fillText('ISO-PIXEL DIORAMA', 17, 20);
          c.fillStyle = '#64DFDF';
          c.font = '7px monospace';
          c.fillText('2:1 PIXEL CITY · 320×180', 17, 29);
        });
      }
    }
  ];
})();
