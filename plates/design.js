AtlasStudio.group("design", (add) => {
  add(
    "swiss-kinetic",
    "错拍排印",
    "Offset",
    "ef4229 151615 f6f0dc",
    "黑红两行字沿斜轴上移，左右反向错开",
    "字体、专辑、片头",
    ({ a, u, S, PI, loop, box, at, text, bg, grain }) => {
      bg("#f3efde");
      const ink = "#191a17",
        red = "#e43519";

      at(651, 371, -0.155, () => {
        for (let i = -4; i < 5; i++) {
          let y = i * 211 + 65 - 211 * u * 2;
          let offset = 100 * S(a + i * PI) + 163 * (i % 2 === 0 ? 0 : 1);
          for (let j = -2; j <= 2; j++) {
            let x = j * 874 + offset - 522;
            text("Tempo", x, y, 279, i % 2 === 0 ? ink : red, 900, "Helvetica Neue,Arial", "left", 862);
          }
        }
      });
      box(0, 0, 1280, 99, "#f3efde");
      box(50, 43, 1180, 4, ink);
      for (let i = 0; i < 5; i++)
        text(["01 / 06", "RHYTHM", "GROTESK", "08 SEC", "TYPE IN MOTION"][i], 50 + i * 254, 79, 19, ink, 700);
      grain(0.09);
    },
  );
  add(
    "risograph-collage",
    "苦橙",
    "Bitter Orange",
    "f7dda8 f6421e 152b96 1b1b27",
    "双色孔版错印，果肉纹理与网点随切面转动",
    "饮食、独立出版、夏日海报",
    ({ u, r, S, F, T, box, dot, path, at, blend, text, bg, grain }) => {
      const blue = "#193899",
        red = "#f34519",
        paper = "#f4dfb5",
        t = (F(12 * u * 8) / 96) * T;
      bg(paper);
      for (let i = 0; i < 11; i++) {
        box(0, 370 + i * 36, 1280, 15, blue);
      }
      text("Sole", 35, 365, 418, blue, 900, "Georgia,serif", "left", 845);
      at(892, 351 + 25 * S(t), 0.1 * S(t), () => {
        dot(-12, 52, 298, "#15274a");
        dot(0, 0, 302, red);
        dot(0, 0, 279, paper);
        at(0, 0, t, () => {
          for (let i = 0; i < 12; i++)
            at(0, 0, (i * T) / 12, () => {
              path("M16 -3 Q33 -15 241 -65 Q275 -70 259 48 Q255 66 231 56 L16 3Z", red);
              for (let j = 0; j < 130; j++) {
                const x = 40 + 207 * r(),
                  y = x * (r() - 0.5) * 0.43;
                dot(x, y, r() * 14, "#ffdd846f", r() * 2.4, y / x);
              }
              if (i % 4 === 1) dot(93, 6, 14, paper, 6, 0.27);
            });
        });
        at(-76, -259, -0.21 * S(t), () =>
          path("M0 0 Q-115 -153 -346 -25 Q-169 104 0 0 M-16 -10 Q-203 -42 -306 -27 Q-122 -36 -16 -10", blue),
        );
      });
      blend("multiply", () => {
        for (let i = 0; i < 129; i++)
          for (let j = 0; j < 72; j++)
            dot(i * 10 + (j % 2) * 5, j * 10, 1 + 0.7 * S(i * 0.07 + j * 0.12 + t), "#9443346d");
      });
      grain(0.19);
    },
  );
  add(
    "bauhaus",
    "圆与杠杆",
    "Balance Study",
    "d9381e 15171a f6d679 144671",
    "圆盘、杠杆和半圆构件依次换位",
    "构成课、设计史、音乐节",
    ({ a, S, C, PI, box, dot, ring, poly, seg, at, text, bg, grain }) => {
      const black = "#171816",
        red = "#d83d21",
        paper = "#efe5cf",
        blue = "#134876",
        gold = "#e9ad32";
      bg(paper);
      at(580, 360, -0.32 + 0.17 * C(a), () => {
        box(-780, -33, 1560, 66, black);
        dot(-232, -24, 218, red);
        at(-244, -30, a, () => {
          ring(0, 0, 162, black, 27, 162, 0, 0, PI);
          dot(0, 0, 48, black);
          dot(133, 0, 27, gold);
        });
        poly(
          [
            [-254, 318],
            [41, -234],
            [41, 318],
          ],
          blue,
        );
        for (let i = 0; i < 11; i++) box(65 + i * 13, -237, 5, 552, black);
        at(349, 21, a, () => {
          ring(0, 0, 115, gold, 204, 115, 0, 0, PI);
          dot(0, 0, 43, black);
          seg(-254, 0, 254, 0, black, 5);
        });
      });
      for (let i = 0; i < 6; i++)
        dot(1090, 99 + 91 * i, 31 + 17 * S(a + i * 0.87), [black, red, blue][i % 3]);
      text("BAU", 39, 82, 64, black, 900);
      text("HAUS", 39, 142, 64, black, 900);
      grain(0.12);
    },
  );
  add(
    "op-art",
    "视错觉",
    "Elastic Grid",
    "f3f1e9 151523 485afa",
    "网格在两个移动的球面上拉伸和压缩",
    "知觉、节奏、视觉实验",
    ({ a, S, C, max, hypot, seq, poly, bg, grain }) => {
      const pts = seq(39, (i) =>
        seq(65, (j) => {
          let x = j * 24 - 104,
            y = i * 24 - 94;
          for (let e of [-1, 1]) {
            let X = x - 640 - e * (258 + 74 * C(a)),
              Y = y - 360 - e * 126 * S(a),
              d = hypot(X, Y),
              f = 0.92 * max(0, 1 - (d / 335) ** 2) ** 3;
            x += X * f;
            y += Y * f;
          }
          return [x, y];
        }),
      );
      bg("#ecebe2");
      for (let j = 0; j < 38; j++)
        for (let i = 0; i < 64; i++) {
          const p = pts[j],
            q = pts[j + 1],
            col = (i + j) % 2 ? "#15151b" : i > 28 && i < 36 ? "#675dfc" : "#f5f2e9";
          poly([p[i], p[i + 1], q[i + 1], q[i]], col, col, 0.7);
        }
      grain(0.055);
    },
  );
  add(
    "art-deco",
    "鎏金剧院",
    "Metropolis",
    "0c252a c49354 f5deb1 285057",
    "金箔射线沿扇面起伏，楼顶以对称的节奏升降",
    "建筑、庆典、开幕",
    ({ a, C, box, dot, ring, poly, line, seg, at, grad, bg, grain }) => {
      const gold = grad(0, 0, 1200, 510, "#794c26", "#e3c17b", "#f3d79f", "#94602b", "#ffebb1", "#bb8a4b");
      bg("#0e2627");
      at(640, 504, 0, () => {
        for (let i = -44; i <= 44; i++)
          at(0, 0, i * 0.041, () => {
            let h = 395 + 71 * C(i * 0.52 + a);
            poly(
              [
                [-3, 0],
                [-8, -h],
                [0, -h - 33],
                [8, -h],
                [3, 0],
              ],
              gold,
            );
          });
        for (let j = 0; j < 4; j++) ring(0, -100, 164 + j * 12, gold, j % 2 ? 1 : 4);
        for (let e of [-1, 1])
          at(
            0,
            0,
            0,
            () => {
              for (let i = 7; i >= 0; i--) {
                let x = 85 * i,
                  y = 98 - 56 * i + 23 * C(a + i);
                poly(
                  [
                    [x - 72, 265],
                    [x - 72, y + 132],
                    [x, y],
                    [x + 72, y + 132],
                    [x + 72, 265],
                  ],
                  "#0b2226",
                  gold,
                  4,
                );
                for (let j = 1; j < 7; j++) {
                  let d = 10 * j;
                  line(
                    [
                      [x - d, 260],
                      [x - d, y + 125],
                      [x, y + 137 - d * 1.77],
                      [x + d, y + 125],
                      [x + d, 260],
                    ],
                    gold,
                    2,
                  );
                }
              }
            },
            e,
            1,
          );
        for (let j = 0; j < 7; j++) {
          let w = 162 - 21 * j;
          box(-w, -63 - j * 33, w * 2, 385, "#11282b");
          seg(-w, -63 - j * 33, -w, 228, gold, 4);
          seg(w, -63 - j * 33, w, 228, gold, 4);
        }
        dot(0, -118, 29, gold);
        seg(0, -310, 0, -171, gold, 4);
      });
      for (let i of [22, 29])
        line(
          [
            [i, i],
            [1280 - i, i],
            [1280 - i, 720 - i],
            [i, 720 - i],
            [i, i],
          ],
          gold,
          2,
        );
      grain(0.14);
    },
  );
  add(
    "type-echo",
    "回声",
    "Echo Chamber",
    "ddff49 171619 eee9d9",
    "层叠的字形沿纵深收束，拖出荧光残影",
    "现场视觉、电子乐、实验字体",
    ({ c, a, S, C, at, bg, grain }) => {
      bg("#151419");
      for (let i = 27; i >= 0; i--) {
        const v = i / 27,
          x = 640 + 231 * S(a + v * 2.7) * v,
          y = 356 + 180 * C(a + v * 2.7) * v;
        at(
          x,
          y,
          0.15 * S(a + v * 3),
          () => {
            c.font = "900 360px Helvetica Neue,Arial";
            c.textAlign = "center";
            c.strokeStyle = "#dcff48";
            c.lineWidth = 3;
            c.fillStyle = i ? "#16151a" : "#dcff48";
            c.fillText("ECHO", 0, 126, 1050);
            c.strokeText("ECHO", 0, 126, 1050);
          },
          1 - 0.44 * v,
        );
      }
      grain(0.08);
    },
  );
});
