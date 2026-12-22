AtlasStudio.group("instruments", (add) => {
  add(
    "celestial-brass",
    "黄铜星盘",
    "Planisphere",
    "06172d b59254 f1d696 6d929c",
    "刻度、椭圆环与指针分层转动",
    "古典天文、时计、导航",
    ({ a, T, PI, dot, ring, poly, line, seg, at, text, radial, bg, grain, vignette, stars }) => {
      const gold = "#dbba7b",
        faint = "#a78f5c9c";
      bg(radial(640, 360, 690, "#204457", "#071832", "#030912"));
      stars(740, "#fff0cb");
      for (let side of [157, 1123])
        at(side, 362, 0, () => {
          for (let i = 0; i < 9; i++) ring(0, 0, 119 - i * 11, faint, 0.85, 117, a + i * 0.25);
          for (let i = 0; i < 16; i++) at(0, 0, (T * i) / 16, () => seg(103, 0, 142, 0, gold, 0.8));
          ring(0, 0, 133, gold);
          ring(0, 0, 137, gold);
        });
      at(640, 360, 0, () => {
        for (let d of [75, 111, 157, 209, 234, 262, 265, 286, 309, 312, 340, 345, 352])
          ring(0, 0, d, gold, d % 2 ? 1 : 2);
        for (let i = 0; i < 360; i++)
          at(0, 0, (i * PI) / 180, () => {
            seg(0, 312, 0, i % 5 ? 320 : i % 10 ? 324 : 337, gold, i % 5 ? 0.8 : 2.1);
            if (i % 30 === 0) text(String(i).padStart(3, "0"), 0, -291, 16, gold, 400, "Georgia", "center");
          });
        for (let i = 0; i < 13; i++) ring(0, 0, 264, faint, 1.35, 105, (PI * i) / 13 + a * 0.5);
        for (let j = 0; j < 7; j++)
          at(0, 0, a * ((j % 3) + 1) + j * 1.9, () => {
            let d = 91 + 28 * j;
            ring(0, 0, d, faint, 0.75);
            dot(d, 0, 5 + j, gold);
            dot(d + 3, 2, 4 + j, "#1f3044");
            ring(d, 0, 10 + j, gold, 0.9);
          });
        at(0, 0, a, () => {
          poly(
            [
              [-7, -7],
              [0, -308],
              [8, -7],
              [0, 121],
            ],
            gold,
          );
          seg(0, 0, 0, -234, "#111627", 1.4);
        });
        for (let i = 0; i < 32; i++)
          at(0, 0, (T * i) / 32, () =>
            poly(
              [
                [-4, -42],
                [0, i % 2 ? -54 : -70],
                [5, -40],
              ],
              gold,
            ),
          );
        dot(0, 0, 44, gold);
        ring(0, 0, 36, "#2a3236", 1.5);
      });
      for (let i = 0; i < 2; i++) {
        let d = 22 + 6 * i;
        line(
          [
            [d, d],
            [1280 - d, d],
            [1280 - d, 720 - d],
            [d, 720 - d],
            [d, d],
          ],
          gold,
          1,
        );
      }
      vignette(0.47);
      grain(0.1);
    },
  );
  add(
    "phosphor-oscilloscope",
    "矢量余辉",
    "Phosphor",
    "021b18 1ab67b 9dffba d8fff2",
    "两个振荡信号改变相对相位，扫描亮点拖出余辉",
    "声音、电子、频率",
    ({ a, S, C, T, seq, box, line, seg, blend, text, radial, glow, bg, grain, vignette }) => {
      bg(radial(640, 360, 693, "#0a3931", "#020f10"));
      for (let i = 0; i < 18; i++) seg(i * 72 - 8, 0, i * 72 - 8, 720, "#94f7b824");
      for (let i = 0; i < 11; i++) seg(0, i * 72, 1280, i * 72, "#94f7b824");
      for (let i = 0; i < 156; i++) {
        seg(i * 8 + 18, 355, i * 8 + 18, 365, "#8de6a772");
        seg(636, i * 8, 644, i * 8, "#8de6a772");
      }
      blend("lighter", () => {
        for (let j = 0; j < 18; j++) {
          let pts = seq(750, (_, v) => {
            let t = v * T + a;
            return [
              640 + 392 * S(3 * t + a + 0.025 * j) + 107 * C(5 * t),
              360 + 218 * S(4 * t) + 65 * S(7 * t - a - 0.02 * j),
            ];
          });
          line(pts, j ? "#0a9e6725" : "#84ffb9", j ? 1.15 : 2);
          if (!j) glow(...pts[0], 39, "#9affab");
        }
      });
      for (let i = 0; i < 720; i += 3) box(0, i, 1280, 1, "#00141666");
      text("XY    02", 46, 58, 21, "#a6ffc2", 500, "monospace");
      text("3 : 4", 1156, 676, 22, "#a6ffc2", 500, "monospace");
      vignette();
      grain(0.06);
    },
  );
  add(
    "isometric-blueprint",
    "剖开的房子",
    "Exploded House",
    "0c3270 b8e5e8 f6c15f 204886",
    "轴测投影中楼层依次抬升，显示框架与内部空间",
    "建筑、空间说明、工业工程",
    ({ c, a, C, A, poly, line, seg, text, bg, grain }) => {
      const fg = "#bcdfed",
        yellow = "#ffc862";
      bg("#123d76");
      for (let x = 0; x <= 1280; x += 32) {
        seg(x, 0, x, 720, "#add6fa21");
        if (x < 720) seg(0, x, 1280, x, "#add6fa21");
      }
      const pt = (x, y, z) => [640 + x * 1.21 - y * 1.21, 539 + 0.53 * (x + y) - z];
      function block(x, y, z, X, Y, Z, color = fg) {
        let f = (i, j, k) => pt(x + X * i, y + Y * j, z + Z * k);
        for (let face of [
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          [
            [0, 1],
            [1, 1],
            [1, 1, 0],
            [0, 1, 0],
          ],
          [
            [1, 0],
            [1, 1],
            [1, 1, 0],
            [1, 0, 0],
          ],
        ])
          poly(
            face.map(([i, j, k = 1]) => f(i, j, k)),
            "#15447ced",
            color,
            1.4,
          );
      }
      let k = 0.5 - 0.5 * C(a);
      for (let x of [-164, 164])
        for (let y of [-100, 100]) {
          c.setLineDash([4, 6]);
          line([pt(x, y, 0), pt(x, y, 449)], "#dceafd90");
          c.setLineDash([]);
        }
      for (let j = 0; j < 3; j++) {
        let z = j * (102 + 94 * k);
        block(-172, -110, z, 344, 220, 11, j == 2 ? yellow : fg);
        for (let x = -154; x <= 154; x += 22)
          line([pt(x, -106, z + 11), pt(x, 108, z + 11)], "#91baea", 0.68);
        if (j === 2) {
          block(-145, -86, z + 11, 288, 17, 14, yellow);
          block(-98, -69, z + 11, 56, 61, 35);
          continue;
        }
        for (let x of [-148, -32, 84, 148]) for (let y of [-92, 92]) block(x, y, z + 11, 7, 7, 89);
        block(-128, -73, z + 11, 73, 147, 87);
        block(-32, -74, z + 11, 156, 6, 76);
        for (let i = 0; i < 10; i++) block(25 + i * 10, 29, z + 11, 10, 52, 6 + i * 9, yellow);
        for (let x = -151; x < 151; x += 22) seg(...pt(x, 101, z + 11), ...pt(x, 101, z + 91), fg, 1.1);
        line([pt(-161, 101, z + 61), pt(159, 101, z + 61), pt(159, -102, z + 61)], yellow, 2);
      }
      for (let i = 0; i < 3; i++) {
        let [x, y] = pt(171, -108, i * (102 + 94 * k));
        line(
          [
            [x, y],
            [x + 69, y - 50],
            [1129, y - 50],
          ],
          yellow,
          1,
        );
        text("0" + (i + 1), 1139, y - 44, 20, yellow, 400, "monospace");
      }
      text("AXONOMETRIC", 39, 62, 26, fg, 600, "monospace");
      text("A—03  /  SECTION", 39, 92, 16, fg, 400, "monospace");
      grain(0.067);
    },
  );
  add(
    "retro-mac",
    "黑白工作站",
    "Bitmap Studio",
    "161618 f6f2e6 63635d d1cdc2",
    "单色网屏中，指针环绕着旋转的线框曲面",
    "计算机史、软件、设计工具",
    ({ c, a, S, C, F, T, seq, tint, box, ring, line, path, seg, at, text, bg }) => {
      const k = "#151616",
        p = "#f8f6e9";
      bg(p);
      for (let i = 0; i < 720; i += 4) {
        c.setLineDash([2, 2]);
        seg(i % 8 ? 0 : 2, i, 1280, i, k, 2);
      }
      c.setLineDash([]);
      box(0, 0, 1280, 52, p);
      text("◆    File     Edit     View     Object     Render", 32, 35, 26, k, 700);
      seg(0, 52, 1280, 52, k, 3);
      function win(x, y, w, h, name) {
        box(x + 8, y + 8, w, h, k);
        box(x, y, w, h, p);
        c.strokeStyle = k;
        c.lineWidth = 3;
        c.strokeRect(x, y, w, h);
        for (let i = 0; i < 7; i++) seg(x, y + 9 + i * 4, x + w, y + 9 + i * 4, k, 2);
        box(x + w / 2 - 97, y + 2, 194, 34, p);
        text(name, x + w / 2, y + 28, 23, k, 700, "monospace", "center");
        box(x + 12, y + 7, 27, 27, k);
        box(x + 15, y + 10, 21, 21, p);
      }
      win(92, 123, 590, 425, "Objects");
      for (let i = 0; i < 4; i++) {
        ring(152, 219 + i * 86, 26, k, 2);
        for (let j = 0; j < 5; j++) ring(152, 219 + i * 86, 26, k, 1, 4 + j * 4, i);
        text("mesh_0" + i, 194, 226 + i * 86, 20, k, 700, "monospace");
      }
      win(321, 82, 776, 563, "Torus");
      function p3(t, f) {
        let x = (158 + 69 * C(f)) * C(t),
          y = (158 + 69 * C(f)) * S(t),
          z = 69 * S(f),
          b = 0.89 + 0.55 * C(a);
        return [694 + x * C(a) - S(a) * (y * C(b) + z * S(b)), 382 + x * S(a) + C(a) * (y * C(b) + z * S(b))];
      }
      for (let j = 0; j < 18; j++)
        line(
          seq(96, (_, v) => p3(v * T, (j * T) / 18)),
          k,
          1.5,
        );
      for (let i = 0; i < 32; i++)
        line(
          seq(45, (_, v) => p3((i * T) / 32, v * T)),
          k,
          1.4,
        );
      win(980, 433, 229, 226, "Palette");
      for (let i = 0; i < 12; i++)
        box(998 + (i % 4) * 49, 497 + F(i / 4) * 47, 38, 38, tint("#ffffff", "#000000", i / 11));
      at(700 + 210 * C(a), 354 + 171 * S(a), -0.1, () =>
        path("M0 0 V53 L13 41 L24 64 L35 59 L24 37 H45Z", k, p, 4),
      );
    },
  );
  add(
    "contour-map",
    "等高线",
    "Hypsometry",
    "e2edcc b2cfba 257672 e25829",
    "地形连续穿过测绘平面，峰谷显露",
    "地理、地质、环境",
    ({ a, S, C, seq, rock, poly, line, seg, grad, bg, grain }) => {
      bg("#e9e5ce");
      let previous;
      const terrain = grad(0, 85, 0, 656, "#eeebd8", "#b2d2b3", "#d9cfa8", "#89bfbe", "#12626a");
      for (let j = 0; j < 125; j++) {
        const y = -70 + j * 7;
        const pts = seq(174, (i, v) => {
          const x = v * 1280;
          let h = 0;
          for (let n = 0; n < 4; n++) {
            let dx = x - 270 - 253 * n + 45 * S(n + a),
              dy = y - 354 - 129 * C(n * 4) - 70 * C(a + n);
            h += (119 + n * 36) * Math.exp((-dx * dx) / 52002 - (dy * dy) / 25054);
          }
          return [
            x,
            y - h * (0.55 + 0.8 * rock(3.5 + x * 0.009 + y * 0.001)) + 16 * rock(x * 0.018 + y * 0.012),
          ];
        });
        if (previous) {
          const floor = pts.map(([x, y], i) => [x, Math.max(previous[i][1], y) + 2]).reverse();
          poly([...previous, ...floor], terrain);
          line(previous, j % 10 ? "#0d4c48" : "#b84824", j % 10 ? 1 : 2.7);
        }
        previous = pts;
      }
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 5; j++) {
          let x = i * 161 + 71,
            y = j * 145 + 62;
          seg(x - 7, y, x + 7, y, "#223b38");
          seg(x, y - 7, x, y + 7, "#223b38");
        }
      grain(0.14);
    },
  );
  add(
    "graphic-score",
    "图形乐谱",
    "Graphic Score",
    "1c212d ff6746 f2cf78 7cacca",
    "色块标示乐句，游标扫过不同声部",
    "音乐、数据艺术、时间结构",
    ({ u, r, S, loop, box, dot, ring, seg, bg, grain }) => {
      bg("#141b28");
      for (let j = 0; j < 6; j++) {
        let y = 84 + j * 109;
        for (let n = -4; n < 5; n++) seg(61, y + n * 9, 1220, y + n * 9, "#94b2cc30");
        for (let i = 0; i < 76; i++) {
          let x = 74 + r() * 1123,
            d = y + 28 * S(x / 61 + j * 3) + (r() - 0.5) * 21,
            w = 4 + r() ** 2 * 44;
          const k = loop(u - x / 1280),
            color = ["#e95b40", "#f1cb8e", "#87d1c2", "#d23e57", "#4580b7"][j % 5];
          if (j % 2) dot(x, d, w * 0.32, color, w * 0.13, -0.49);
          else box(x, d, w, 5 + r() * 12, color);
          if (k < 0.12) ring(x, d, k * 430, "#fffdce", 1.6);
        }
      }
      seg(u * 1280, 0, u * 1280, 720, "#fff5d6", 3);
      grain(0.084);
    },
  );
});
