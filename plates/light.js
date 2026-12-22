AtlasStudio.group("light", (add) => {
  add(
    "liquid-glass",
    "虹膜",
    "Iridescence",
    "101324 4fe2dc b98fff ffbeb2",
    "扭转的透明薄片有连续彩色边缘和高光",
    "材质、唱片、产品",
    ({ a, S, C, T, dot, ring, alpha, blend, grad, radial, bg, grain, vignette }) => {
      bg(radial(610, 369, 720, "#39396e", "#12132c", "#060914"));
      blend("screen", () => {
        for (let i = 0; i < 268; i++) {
          const t = (i * T) / 268,
            k = t * 3 + a,
            x = 640 + 259 * C(t) + 81 * S(k),
            y = 360 + 139 * S(t) + 36 * C(k * 2),
            z = 0.55 + 0.45 * S(k + t);
          const w = 148 + 54 * C(k),
            h = 63 + 35 * S(k);
          const g = grad(x - w, y - h, x + w, y + h, "#63eee4", "#4c3aff", "#f99bc3", "#fef1b5", "#6053ff");
          alpha(0.1 + 0.65 * z ** 4, () => ring(x, y, w, g, 1.35, h, t + S(k) * 1.22));
          if (i % 6 === 0) alpha(0.05, () => dot(x, y, w, g, h, t + S(k) * 1.22));
        }
      });
      vignette(0.5);
      grain(0.038);
    },
  );
  add(
    "bioluminescent-flow",
    "深水焰",
    "Pelagia",
    "020f22 00587b 18dde1 ffd5a1",
    "伞状体收缩，发光触须以相位差传递波动",
    "海洋、生命、流体",
    ({ a, u, r, S, C, T, PI, loop, seq, dot, ring, line, at, blend, glow, sky, grain, vignette }) => {
      sky("#0a3653", "#04172d", "#000917");
      blend("lighter", () => {
        for (let j = 0; j < 960; j++) {
          let y = loop(r() - u) * 720;
          dot(r() * 1280 + 8 * S(a + j), y, r() ** 4 * 2.6 + 0.4, "#339fb23d");
        }
        function medusa(x, y, s, p) {
          at(
            x + 18 * C(a + p),
            y + 26 * S(a * 2 + p),
            -0.24 + 0.1 * C(a + p),
            () => {
              const k = a * 2 + p,
                w = 164 + 24 * C(k);
              glow(0, -36, 310, "#0651738c");
              for (let i = 0; i < 104; i++) {
                let x0 = (r() - 0.5) * w * 1.9,
                  phase = r() * T,
                  l = 168 + 330 * r();
                line(
                  seq(90, (_, v) => [
                    x0 * (1 - v * 0.59) +
                      v * 82 * S(v * 8 - k) +
                      v * 34 * C(v * 14 + phase - k) +
                      13 * S(v * 26 + phase + k),
                    l * v - 9 * S(18 * v + phase + k),
                  ]),
                  i % 5 ? "#15a3c752" : "#fc937588",
                  0.62 + r() * 0.95,
                );
              }
              for (let i = 0; i < 88; i++) {
                let f = i / 88;
                line(
                  seq(90, (_, v) => [
                    w * C(v * PI) * (0.87 + 0.13 * f),
                    -S(v * PI) * (151 - 33 * C(k)) * (0.68 + 0.32 * f) +
                      20 * C(v * PI * 6 + k) * (1 - f) +
                      20 * (1 - f),
                  ]),
                  i % 4 ? "#16a3d537" : "#f8d48a50",
                  1,
                );
              }
              for (let i = 0; i < 42; i++) {
                const t = (T * i) / 42;
                line(
                  seq(32, (_, v) => [
                    w * S((PI * v) / 2) * C(t + 0.3 * S(k) * v),
                    -(153 - 32 * C(k)) * C((v * PI) / 2) + 21 * v * S(t),
                  ]),
                  "#65e2ef6d",
                  1.4,
                );
                dot(w * C(t), 20 * S(t), 3, "#fad2aa");
              }
              ring(0, 0, w, "#52cbdc", 2, 20);
            },
            s,
          );
        }
        medusa(192, 316, 0.44, 3);
        medusa(1100, 173, 0.33, 1);
        medusa(675, 279, 1.26, 0);
      });
      vignette(0.74);
      grain(0.045);
    },
  );
  add(
    "mercury-knot",
    "水银纽结",
    "Mercury Knot",
    "edece7 1e2431 607ba9 ffffff",
    "三叶结围绕斜轴旋转，金属反光随管线走向流动",
    "数学、工业设计、时装",
    ({ a, S, C, T, clamp, seq, box, at, grad, glow, sky, grain }) => {
      sky("#e0e2e9", "#f4f4f1", "#c0c5d3");
      at(640, 656, 0, () => glow(0, 0, 384, "#2d314999"), 1, 0.113);
      const P = (t) => {
        let b = t * 2 + a,
          X = (197 + 68 * C(t * 3)) * C(b),
          Y = (197 + 68 * C(t * 3)) * S(b),
          Z = 95 * S(t * 3),
          d = 0.46 * S(a);
        return [X, Y * C(d) - Z * S(d), Y * S(d) + Z * C(d)];
      };
      const dirs = seq(820, (i) => {
        let t = (i * T) / 820,
          [x, y, z] = P(t),
          [X, Y, Z] = P(t + 0.002),
          k = 727 / (808 - z);
        return {
          x: 640 + x * k * 1.27,
          y: 346 + y * k * 0.88,
          z,
          d: Math.atan2((Y - y) * 0.88, (X - x) * 1.27),
          w: 58 * k,
        };
      });
      dirs.sort((q, b) => q.z - b.z);
      for (let { x, y, z, d, w } of dirs)
        at(x, y, d, () => {
          const f = 0.5 + 0.5 * S(d * 2 + a),
            highlight = clamp(0.17 + f * 0.67);
          const g = grad(
            0,
            -w,
            0,
            w,
            "#111724",
            "#aec1d8",
            "#fafbff",
            "#50596b",
            "#152137",
            "#151824",
            "#e1d8c3",
            "#141922",
            "#818a99",
            "#fbffff",
            "#8797ac",
          );
          box(-7, -w, 14, w * 2, g);
          const H = w * (highlight * 2 - 1);
          box(-7, H - 6, 14, 12, grad(0, H - 6, 0, H + 6, "#ffffff00", "#ffffffed", "#ffffff00"));
        });
      grain(0.054);
    },
  );
  add(
    "prism",
    "分光",
    "Dispersion",
    "111022 f75c31 f4df49 28d8dd 9486ff",
    "光线在棱镜的两次折射后展开成光谱",
    "光学、实验、舞台",
    ({ a, r, S, C, dot, poly, line, blend, grad, glow, bg, grain, vignette }) => {
      bg("#080910");
      const Y = 346 + 44 * S(a);
      poly(
        [
          [640, 99],
          [383, 552],
          [897, 552],
        ],
        grad(560, 179, 666, 511, "#fafaff26", "#070814", "#89aecc31"),
        "#c4ccdc",
        2,
      );
      blend("lighter", () => {
        for (let i = 0; i < 128; i++) {
          let v = i / 127,
            col = "hsla(" + v * 278 + ",100%,54%,.22)",
            yy = Y + 87 * v - 13;
          line(
            [
              [-40, 527 + 55 * C(a)],
              [640 - (Y - 99) * 0.567, Y],
              [640 + (yy - 99) * 0.567, yy],
              [1330, 405 + 310 * v + 60 * S(a)],
            ],
            col,
            2,
          );
        }
        for (let i = 0; i < 1300; i++) {
          let x = r() * 1280,
            y = r() * 720;
          dot(x + 16 * C(i + a), y + 10 * S(a + i), r() ** 5 * 1.9 + 0.3, "#ffead577");
        }
        glow(640 - (Y - 99) * 0.567, Y, 121, "#a7c5f5ba");
        glow(792, Y + 18, 120, "#ec857652");
      });
      vignette(0.55);
      grain(0.055);
    },
  );
  add(
    "spiral-galaxy",
    "旋臂",
    "Island Universe",
    "060913 6468ab d4c4bb ffe8a2",
    "星团沿对数螺线排列，旋臂随转动舒展又收拢",
    "天文、宇宙尺度",
    ({ a, r, S, C, F, T, dot, at, blend, glow, bg, grain, vignette, stars }) => {
      bg("#040711");
      stars(550, "#dde3fc");
      at(
        645,
        360,
        -0.36,
        () => {
          blend("lighter", () => {
            glow(0, 0, 620, "#302c4b");
            for (let i = 0; i < 13700; i++) {
              const d = r() ** 1.4,
                v =
                  d * 5.8 +
                  (F(r() * 3) * T) / 3 +
                  (r() + r() + r() - 1.5) * (0.55 + d * 0.36) +
                  a +
                  (1 - d) * 0.17 * S(a),
                l = 621 * d + 35 * (r() - 0.5);
              let x = l * C(v),
                y = l * S(v) + 70 * (r() - 0.5);
              dot(
                x,
                y,
                0.47 + r() ** 5 * 2.2,
                r() < 0.17 ? "#ff9570ae" : d > 0.39 ? "#83a0f871" : "#ffd39f7e",
              );
              if (i % 51 === 0) glow(x, y, 21, "#9080db72");
            }
            glow(0, 0, 198, "#f8a65a");
            glow(0, 0, 91, "#ffde96");
          });
        },
        1,
        0.59,
      );
      vignette(0.4);
      grain(0.055);
    },
  );
  add(
    "kinetic-mobile",
    "重力剧场",
    "Pendulum Choir",
    "b7502b e4a362 e3ceb9 23191c",
    "相邻的悬球依次荡开，投影随球面远近聚散",
    "物理、韵律、装置艺术",
    ({ a, S, C, dot, poly, seg, at, radial, glow, sky, grain, vignette }) => {
      sky("#662f27", "#c45f39", "#ea9865");
      poly(
        [
          [0, 620],
          [1280, 514],
          [1280, 720],
          [0, 720],
        ],
        "#a04e33",
      );
      for (let i = 0; i < 17; i++) {
        let x = 132 + i * 60,
          y = 467 - i * 9,
          z = S(a * 2 + i * 0.43) * C(a) * 134,
          w = 41 + z * 0.143,
          d = y - (z * z) / 305;
        at(x + z * 0.54, 626 - i * 3, 0, () => glow(0, 0, w * 1.9, "#441e23da"), 1, 0.23);
        for (let q of [-1, 1]) seg(x + q * 21, -50, x + z * 0.48 + q * w * 0.31, d, "#432129", 2);
        dot(
          x + z * 0.48,
          d,
          w,
          radial(
            x + z * 0.48 - w * 0.31,
            d - w * 0.48,
            w * 1.53,
            "#fff5d1",
            "#ffd093",
            "#bd6033",
            "#472027",
            "#271b28",
            "#e88049",
          ),
        );
      }
      vignette(0.66);
      grain(0.085);
    },
  );
});
