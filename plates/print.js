AtlasStudio.group("print", (add) => {
  add(
    "ukiyoe-woodblock",
    "潮生",
    "The Ninth Tide",
    "133048 275577 669ba3 ece1be db4326",
    "木刻排线沿浪脊翻卷，飞沫被风卷走",
    "海洋、旅行、片头",
    ({
      c,
      a,
      u,
      r,
      S,
      C,
      PI,
      loop,
      seq,
      box,
      dot,
      poly,
      line,
      path,
      seg,
      at,
      clip,
      grad,
      sky,
      grain,
      bird,
    }) => {
      const paper = "#f6ecd1",
        ink = "#132d42";
      sky("#94a9a3", "#f7dfb7", "#ebcf9a");
      dot(904, 248, 158, "#cd3e22");
      for (let j = 0; j < 46; j++) {
        const x = r() * 1400 - 180,
          y = r() * 310;
        box(x + 27 * S(a + j), y, r() * 340, 1 + r() ** 4 * 11, "#fff2ce72");
      }
      poly(
        [
          [420, 469],
          [791, 335],
          [986, 245],
          [1030, 247],
          [1175, 344],
          [1330, 409],
          [1330, 480],
        ],
        "#405867",
      );
      poly(
        [
          [813, 330],
          [986, 245],
          [1030, 247],
          [1158, 332],
          [1052, 290],
          [1093, 326],
          [1025, 290],
          [1017, 333],
          [997, 281],
          [940, 323],
          [962, 290],
        ],
        paper,
      );
      for (let j = 0; j < 9; j++)
        bird(709 + j * 33 + 36 * C(a), 125 + S(j * 0.62) * 29 + 15 * S(a), 8 + (j % 5), ink, a * 3 + j);
      for (let i = 0; i < 8; i++) {
        const h = 382 + i * 54,
          ang = a + i,
          curve = (x) => h + 20 * S(x / 115 + ang) + 42 * C(x / 176 - i * 0.95) + 17 * C(x / 85 + i - ang);
        let row = seq(200, (_, v) => [v * 1280, curve(v * 1280)]);
        poly([...row, [1280, 930], [0, 930]], ["#5d8586", "#305672", "#123653"][i % 3]);
        for (let j = 0; j < 8; j++)
          line(
            row.map(([x, y]) => [x, y + j * 5 + 4 * S(x / 74 + j / 4 + ang)]),
            j === 0 ? paper : j % 3 ? "#e9dfbc94" : ink,
            j ? 1 : 4,
          );
      }
      at(-40 + 17 * C(a), 23 + 20 * S(a), -0.045 * C(a), () => {
        const d =
          "M-50 740 L-50 469 Q132 422 224 251 C337 31 601 -53 742 183 Q597 74 518 218 C426 405 731 580 1022 593 L1220 873Z";
        path(d, grad(300, 66, 400, 610, "#ede6c8", "#669ea6", "#12516a", "#0b3154"), ink, 5);

        c.save();
        c.clip(new Path2D(d));
        for (let j = 0; j < 78; j++) {
          let f = j / 78,
            X = 482 - 245 * f + 12 * S(a + j / 5);
          path(
            "M-90 " +
              (473 + 410 * f) +
              " C" +
              X +
              " " +
              (366 + 324 * f) +
              " " +
              (X - 233) +
              " " +
              (54 - j * 2) +
              " 724 " +
              (145 + j * 0.77),
            null,
            j % 7 === 0 ? ink : j % 4 ? "#d8dfc9" : "#76a6a2",
            j % 6 ? 1.2 : 4,
          );
          path(
            "M" + (514 - j * 4) + " 198 Q" + (371 - j * 3) + " " + (463 + j * 5) + " 980 " + (600 + j * 4),
            null,
            j % 3 ? "#9bbeb2" : ink,
            1.8,
          );
        }
        c.restore();
        for (let i = 0; i < 86; i++) {
          const f = i / 85,
            g = 1 - f;
          // Sample the exact cubic forming the crest, including its local tangent.
          const x = 224 * g ** 3 + 3 * 337 * g * g * f + 3 * 601 * g * f * f + 742 * f ** 3;
          const y = 251 * g ** 3 + 3 * 31 * g * g * f - 3 * 53 * g * f * f + 183 * f ** 3;
          const t = Math.atan2(
            -220 * g * g - 168 * f * g + 236 * f * f,
            113 * g * g + 528 * g * f + 141 * f * f,
          );

          const z = (6 + r() * 14) * (1 - 0.52 * f);
          dot(x, y, z, paper);
          const b = t - 0.21 + 0.56 * S(21 * f + a);
          at(
            x,
            y,
            b,
            () => {
              path("M0 0 Q31 -23 48 10 Q34 -6 25 4 Q15 14 0 10Z", paper);
              dot(42, 14, 2.6, paper);
            },
            (0.65 + r() * 0.6) * (1 - 0.15 * f),
          );
        }
        for (let i = 0; i < 420; i++) {
          const k = loop(r() + u),
            x = 440 + 310 * r() + 110 * k,
            y = 91 + 120 * r() - 115 * S(k * PI) + 100 * k;
          dot(x, y, (1 + r() ** 4 * 6) * S(k * PI), paper);
        }
      });
      const shore = (x) => 625 + 43 * S(x / 132 + a) + 26 * S(x / 73 - a);
      const shoreLine = seq(241, (_, v) => [v * 1280, shore(v * 1280)]);
      poly([...shoreLine, [1280, 750], [0, 750]], ink);
      for (let j = 0; j < 28; j++)
        line(
          shoreLine.map(([x, y]) => [x, y + 6 * j + 7 * S(x / 70 + j * 0.11 + a)]),
          j % 4 ? "#6c9da3" : paper,
          j % 4 ? 1 : 2,
        );
      for (let i = 0; i < 178; i++) {
        let x = i * 7.3,
          y = shore(x);
        dot(x, y, 5 + r() * 11, paper);
        dot(x + 12 * r(), y + 25 * r(), 4 * r(), paper);
      }
      for (let i = 0; i < 89; i++) {
        let x = r() * 1280,
          y = shore(x);
        dot(x + 6 * C(a + i), y - 13 - 20 * r() + 11 * S(i + a * 3), 4 * r(), paper);
      }
      grain(0.16);
    },
  );
  add(
    "ink-wash",
    "烟岚",
    "Mountains Beyond Mist",
    "eee9db 9eaba3 475953 182b2b b53721",
    "薄雾在皴擦的山石间流动，飞鸟掠过孤舟",
    "东方山水、诗歌、静场",
    ({
      a,
      r,
      S,
      C,
      seq,
      tint,
      rock,
      box,
      dot,
      poly,
      path,
      seg,
      at,
      grad,
      glow,
      bg,
      sky,
      grain,
      bird,
      pine,
    }) => {
      sky("#e4e3d8", "#fcf7e8", "#c9d0c5");
      dot(839, 162, 60, "#bb4836");
      for (let j = 0; j < 6; j++) {
        let n = j * 103 + 74,
          base = 155 + j * 82;
        const top = (x) =>
          base +
          150 * C(x / 310 + j * 0.51 - 3) +
          250 * (rock(n + x / 189 + 0.017 * S(a + j)) - 0.45) +
          75 * (rock(x / 50 - n) - 0.5);
        const pts = seq(641, (i) => [i * 2, top(i * 2)]);
        const col = tint("#b3bdb5", "#0a2322", j / 5);
        poly([...pts, [1280, 950], [0, 950]], grad(0, base - 170, 0, base + 143, col, "#e7e8dc"));
        for (let i = 0; i < 820; i++) {
          let x = r() * 1290,
            y = top(x) + r() ** 3 * 80;
          seg(x, y, x - 6 - r() * 15, y + 8 + r() * 88, col + "3e", r() ** 2 * 6);
          if (i % 6 === 0) pine(x, y, r() * r() * j * 10 + 4, col + "ad");
        }
        for (let i = 0; i < 10; i++) {
          const x = r() * 1300 + 70 * C(a + j + i);
          at(x, base + 55 + r() * 97, 0, () => glow(0, 0, 420, "#fffbed94"), 1, 0.12);
        }
      }
      bg(grad(0, 548, 0, 610, "#efecde00", "#efecde"));
      for (let i = 0; i < 300; i++) {
        let x = r() * 1280,
          y = 572 + r() * 150;
        box(x + 10 * S(a + y), y, r() * 100, 1, "#546d651f");
      }
      for (let i = 0; i < 11; i++)
        bird(557 - i * 23 + 40 * S(a), 141 + 9 * i + 16 * S(i + a), 13 - i * 0.7, "#273837", a * 3 + i);
      at(770 + 26 * C(a), 626 + 2 * S(a * 3), 0.025 * C(a), () => {
        path("M-72 -8 Q0 9 72 -12 L45 6 H-46Z", "#152c2a");
        dot(25, -17, 6, "#172624", 14);
        poly(
          [
            [11, -25],
            [23, -34],
            [38, -25],
          ],
          "#b34427",
        );
        seg(26, -19, 65, 12, "#152321", 2);
      });
      for (let i = 0; i < 105; i++) {
        let x = r() * 415;
        pine(x, 787 - 158 * (1 - x / 420) + 37 * S(x * 0.03), 58 + 95 * r(), "#18302deb");
      }
      grain(0.14);
    },
  );
  add(
    "cyanotype",
    "蓝晒蕨叶",
    "Sun Print",
    "062863 0048a9 569bd3 e4f1d6",
    "两排羽叶随主脉弯曲，摇动时叠出深浅蓝影",
    "标本、自然史、植物",
    ({ a, r, S, C, PI, seq, dot, line, seg, at, radial, bg, grain }) => {
      bg(radial(500, 360, 880, "#1b64b8", "#093784", "#001e53"));
      function stem(x, y, rot, len, col) {
        at(x, y, rot, () => {
          let point = (t) => [len * (0.27 * t * t + 0.028 * S(a) * t * t), -len * t];
          line(
            seq(91, (_, t) => point(t)),
            col,
            3,
          );
          for (let i = 1; i <= 38; i++) {
            let t = i / 39,
              [X, Y] = point(t);
            for (let side of [-1, 1]) {
              const l = len * (0.06 + 0.19 * S(PI * t)) * (1 - 0.5 * t) * (0.8 + r() * 0.22);
              at(X, Y, side * (0.97 - 0.45 * t) + 0.46 * t + 0.05 * C(a + i * 0.14), () => {
                seg(0, 0, 0, -l, col, 1.6);
                for (let j = 0; j < 24; j++) {
                  let v = j / 24,
                    w = l * 0.079 * (1 - v * v) * (0.8 + r() * 0.3);
                  for (let e of [-1, 1]) dot(e * w * 0.7, -v * l, w, col, w * 0.29, -e * (0.25 + 0.3 * v));
                }
              });
            }
          }
        });
      }
      stem(1300, 745, -1.2, 750, "#488dcb");
      stem(1100, 838, -0.55, 965, "#98d1ee");
      stem(440, 820, -0.71, 778, "#79b0d9");
      stem(100, 835, 0.55, 1060, "#f1edcf");
      for (let j = 0; j < 2000; j++) dot(r() * 1280, r() * 720, r() * 1.4, "#ecf6fa6b");
      grain(0.15);
    },
  );
  add(
    "copperplate",
    "夜蛾图谱",
    "Noctua",
    "f2e4c1 1a2927 cb673f 47604a",
    "铜版细线随两对翅膀改变透视",
    "昆虫、博物志、章节页",
    ({ c, a, S, C, T, dot, ring, path, seg, at, clip, bg, grain }) => {
      const ink = "#172d2b";
      bg("#efe3c7");
      for (let i = 0; i < 4; i++) ring(640, 351, 218 + 38 * i, ink + "6a", 0.7);
      for (let i = 0; i < 180; i++)
        at(640, 351, (i * T) / 180, () => seg(0, -325, 0, -(i % 5 ? 330 : 342), ink, 0.8));
      at(640, 350 + 9 * S(a), 0, () => {
        for (let s of [-1, 1])
          at(
            0,
            0,
            0.018 * s * S(a),
            () => {
              for (let j = 1; j >= 0; j--)
                at(
                  18,
                  j ? 36 : -23,
                  j ? 1.15 : 0.02,
                  () => {
                    let wing =
                      "M0 0 C55 -160 359 -245 531 -231 Q486 -165 456 -27 C430 72 356 47 244 92 Q80 145 0 0Z";
                    path(wing, j ? "#a34927" : "#20403a", ink, 6);
                    c.save();
                    c.clip(new Path2D(wing));
                    for (let i = 0; i < 260; i++) {
                      let v = i / 260;
                      path(
                        "M0 0 Q228 " + (-242 + 344 * v) + " 526 " + (-296 + 420 * v),
                        null,
                        i % 9 ? "#f5d99eaa" : "#131f18",
                        i % 14 ? 1.2 : 4,
                      );
                    }
                    for (let k = 0; k < 5; k++)
                      path(
                        "M" + (144 + k * 68) + " -236 Q" + (341 + k * 47) + " -61 " + (130 + k * 67) + " 141",
                        null,
                        k === 1 ? "#efa54f" : ink,
                        5,
                      );
                    for (let i = 0; i < 17; i++) dot(422 - i * 6, -169 + i * 12, 8, "#e9bb72", 3, 0.37);
                    for (let i = 0; i < 14; i++)
                      ring(
                        232,
                        -49,
                        67 - i * 4,
                        i % 4 === 1 ? "#e4d5a2" : i % 4 ? "#14261f" : "#ba5228",
                        5,
                        (67 - i * 4) * 0.73,
                        -0.6,
                      );
                    dot(243, -58, 18, "#eee1b7", 8, -0.53);
                    c.restore();
                  },
                  j ? 0.59 : 1,
                );
              for (let i = 0; i < 14; i++) path("M0 -85 Q50 " + (-194 - i * 3) + " 124 -248", null, ink, 1.2);
            },
            s * (0.85 + 0.125 * C(a * 2)),
            1,
          );
        dot(0, 7, 28, ink, 139);
        for (let i = 0; i < 20; i++) ring(0, -77 + i * 10, 25 - 0.045 * i * i, "#dcba7e", 1.3, 6);
      });
      grain(0.16);
    },
  );
  add(
    "paper-cut",
    "林隙",
    "Paper Forest",
    "132e39 146159 72aba0 e2c990 f39d4d",
    "层叠纸张产生投影，鹿角随着抬头的动作轻轻偏转",
    "绘本、自然、手工",
    ({ c, a, r, S, C, A, seq, rock, dot, poly, line, seg, at, sky, grain, pine }) => {
      sky("#e19150", "#fee3a2", "#7cac86");
      dot(703, 288, 151, "#fff5cb");
      for (let j = 0; j < 7; j++) {
        const color = ["#d5ac6b", "#94ac83", "#519583", "#277571", "#145055", "#113b42", "#092432"][j];
        at((j - 3) * 7 * S(a), 0, 0, () => {
          let y = (x) => 371 + j * 47 + 55 * S(x / 205 + j * 2) + 45 * rock(x * 0.01 + j);
          c.shadowColor = "#04192399";
          c.shadowBlur = 15;
          c.shadowOffsetX = 9;
          c.shadowOffsetY = -6;
          poly([...seq(105, (_, t) => [t * 1500 - 100, y(t * 1500 - 100)]), [1430, 850], [-130, 850]], color);
          c.shadowColor = "transparent";
          for (let i = 0; i < 22; i++) {
            let x = r() * 1500 - 100;
            if (A(x - 660) > 170 + j * 13) pine(x, y(x) + 45, 120 + r() * (130 + j * 69), color);
          }
          if (j === 3)
            at(680, y(680) - 77, 0, () => {
              dot(0, 0, 62, "#172f34", 27);
              for (let x of [-42, -29, 35, 43]) seg(x, 7, x + 7, 107, "#172f34", 6);
              at(40, -8, 0.07 * C(a * 2), () => {
                poly(
                  [
                    [-19, 0],
                    [14, -66],
                    [30, -70],
                    [15, 11],
                  ],
                  "#172f34",
                );
                dot(27, -69, 24, "#172f34", 10, 0.32);
                for (let i = 0; i < 3; i++)
                  line(
                    [
                      [16, -71],
                      [-12, -96],
                      [-33 + i * 24, -133 + i * 7],
                    ],
                    "#172f34",
                    4,
                  );
              });
            });
        });
      }
      for (let i = 0; i < 70; i++)
        dot(r() * 1280 + 30 * S(a + i), r() * 720 + 26 * C(a + i), r() * 3, "#fbdb8e");
      grain(0.09);
    },
  );
  add(
    "stained-glass",
    "玫瑰花窗",
    "Rose Window",
    "10162e 184494 008590 b42b38 ffb856",
    "彩玻窗格逐圈点亮，铅条分隔扇形纹样",
    "建筑、礼仪、音乐",
    ({ a, S, T, PI, dot, ring, path, at, grad, glow, bg, grain, vignette }) => {
      const colors = ["#cc3431", "#078e90", "#1e4fb4", "#d59038", "#80cdd7", "#bf335c"];
      bg("#090e21");
      for (let xx of [-132, 1412, 640])
        at(xx, 360, xx === 640 ? 0 : 0.19, () => {
          for (let j = 0; j < 7; j++) {
            let N = [8, 12, 12, 24, 24, 36, 36][j],
              l = 62 + j * 65;
            for (let i = 0; i < N; i++)
              at(0, 0, (T * (i + j * 0.5)) / N, () => {
                const w = l * S(PI / N),
                  d =
                    "M0 " +
                    (-l + 34) +
                    " Q" +
                    -w * 1.62 +
                    " " +
                    -l +
                    " 0 " +
                    (-l - 87) +
                    " Q" +
                    w * 1.62 +
                    " " +
                    -l +
                    " 0 " +
                    (-l + 34) +
                    "Z";
                const col = colors[((i % 3) + j * 2) % 6];
                path(d, grad(0, -l + 28, 0, -l - 78, col, "#fff19e", col), "#060c22", 6);
                ring(0, -l - 6, w * 0.44, "#241a38", 4, w * 0.6);
                glow(
                  0,
                  -l,
                  72,
                  col +
                    Math.round(60 + 58 * S(a * 2 + ((i * T) / N) * 3 + j))
                      .toString(16)
                      .padStart(2, "0"),
                );
              });
          }
          dot(0, 0, 46, "#eeb949");
          glow(0, 0, 270, "#ffd78e90");
        });
      vignette(0.83);
      grain(0.09);
    },
  );
});
