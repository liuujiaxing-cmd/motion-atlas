(() => {
  const $ = (id) => document.getElementById(id),
    all = MotionAtlas.list();
  const base = "https://liuujiaxing-cmd.github.io/motion-atlas/";
  const groups = {
    all: "全部",
    print: "纸与印刷",
    light: "光与材质",
    design: "平面设计",
    cinema: "电影场景",
    instruments: "仪器与图形",
    pixel: "像素艺术",
  };
  const icons = {
    code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
    external: "M5 19 19 5M5 5h14v14",
    heart: "M12 21 3 12C-3 4 8 0 12 7 16 0 27 4 21 12Z",
    play: "M6 4L20 12L6 20Z",
    pause: "M6 4H9V20H6ZM15 4H18V20H15Z",
    full: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
    close: "M5 5l14 14M5 19 19 5",
    left: "M21 12H3M11 4l-8 8 8 8",
    right: "M3 12h18M13 4l8 8-8 8",
    download: "M12 3v12M6 9l6 6 6-6M3 15v5h18v-5",
    link: "M11 7l2-2a5 5 0 1 1 7 7l-3 3a5 5 0 0 1-7 0M13 17l-2 2a5 5 0 1 1-7-7l3-3a5 5 0 0 1 7 0",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6",
  };
  const icon = (key) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7" fill="' +
    (["pause", "play"].includes(key) ? "currentColor" : "none") +
    '"><path d="' +
    icons[key] +
    '"/></svg>';
  document.querySelectorAll("[data-i]").forEach((el) => (el.innerHTML = icon(el.dataset.i)));
  document.querySelectorAll("button[aria-label]").forEach((el) => (el.title = el.ariaLabel));
  const art = $("art"),
    theater = $("theater"),
    panel = $("panel"),
    range = $("scrub");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const two = (n) => String(n).padStart(2, "0");
  let active = all[0],
    playing = !reduced,
    position = 2.5,
    group = "all",
    onlySaved = false,
    hover = null,
    visible = true,
    recording = false,
    timer;
  let saved = new Set();
  try {
    saved = new Set(
      JSON.parse(localStorage.getItem("atlas.favorites") || "[]").filter((id) =>
        all.some((s) => s.id === id),
      ),
    );
  } catch {}
  const announce = (msg) => {
    clearTimeout(timer);
    $("message").textContent = msg;
    timer = setTimeout(() => ($("message").textContent = ""), 1900);
  };
  function press(button, value) {
    button.setAttribute("aria-pressed", String(value));
  }
  function currentId() {
    return all.find((s) => s.id === location.hash.slice(1));
  }
  function label(el, name) {
    el.setAttribute("aria-label", name);
    el.title = name;
  }
  function save(id) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try {
      localStorage.setItem("atlas.favorites", JSON.stringify([...saved]));
    } catch {
      announce("此浏览器仅支持本次收藏");
    }
    updateSaved();
    if (onlySaved) filter();
  }
  function updateSaved() {
    press($("save"), saved.has(active.id));
    label($("save"), saved.has(active.id) ? "取消收藏" : "收藏");
    $("savedCount").textContent = saved.size;
    all.forEach((s) => {
      const star = $("fav-" + s.id);
      press(star, saved.has(s.id));
      label(star, (saved.has(s.id) ? "取消收藏" : "收藏") + s.name);
    });
  }
  function switchPlay(on) {
    playing = on;
    $("play").innerHTML = icon(on ? "pause" : "play");
    label($("play"), on ? "暂停" : "播放");
    last = performance.now();
  }
  let last = 0;
  function paint(t) {
    position = Math.min(7.999, Math.round(t * 1000) / 1000);
    t = position;
    MotionAtlas.render(art, active.id, t);
    range.value = t;
    range.style.setProperty("--t", (t / 8) * 100 + "%");
    $("time").value = Math.min(7.99, t).toFixed(2).padStart(5, "0");
  }
  function select(s, push = false) {
    active = s;
    const n = all.indexOf(s) + 1;
    if (push && location.hash !== "#" + s.id) history.pushState(null, "", "#" + s.id);
    document.title = s.name + " · " + s.technique + " — Motion Atlas";
    $("title").textContent = s.name;
    $("title").classList.toggle("long", s.name.length > 4);
    $("folio").innerHTML = "<b>PLATE " + two(n) + "</b> / " + all.length;
    $("kind").textContent = groups[s.group] + "　/　" + s.technique;
    $("english").textContent = s.nameEn;
    $("desc").textContent = s.motion + "。";
    art.setAttribute("aria-label", s.name + "，" + s.technique + "。" + s.motion);
    $("theaterTitle").textContent = two(n) + "　" + s.name + " · " + s.technique;
    $("palette").replaceChildren(
      ...s.palette.map((color) => {
        const el = document.createElement("button");
        el.style.background = color;
        label(el, "复制 " + color.toUpperCase());
        el.onclick = () => copy(color, el);
        return el;
      }),
    );
    document
      .querySelectorAll(".tile")
      .forEach((el) => el.setAttribute("aria-current", String(el.dataset.id === s.id)));
    updateSaved();
    paint(2.5);
    last = performance.now();
  }
  function step(d) {
    let matches = all.filter((s) => !$("item-" + s.id).hidden);
    if (!matches.includes(active) || matches.length < 2) matches = all;
    select(matches[(matches.indexOf(active) + d + matches.length) % matches.length], true);
  }
  function enter() {
    if (theater.open) {
      theater.close();
      return;
    }
    theater.append($("player"));
    theater.showModal();
    $("full").innerHTML = icon("close");
    label($("full"), "退出剧场");
  }
  theater.onclose = () => {
    $("stage").append($("player"));
    $("full").innerHTML = icon("full");
    label($("full"), "进入剧场");
  };
  $("full").onclick = art.onclick = enter;
  $("play").onclick = () => switchPlay(!playing);
  range.oninput = () => {
    switchPlay(false);
    paint(Number(range.value));
  };
  $("prev").onclick = $("back").onclick = () => step(-1);
  $("next").onclick = $("forward").onclick = () => step(1);
  $("save").onclick = () => save(active.id);
  $("home").onclick = (e) => {
    e.preventDefault();
    select(all[0], true);
    scrollTo(0, 0);
  };
  addEventListener("hashchange", () => {
    let s = currentId();
    if (!recording) {
      if (s) select(s);
      else if (!location.hash) select(all[0]);
    }
  });
  addEventListener("keydown", (e) => {
    if (recording || panel.open || e.target.matches("input") || e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    }
    if (
      e.code === "Space" &&
      (!e.target.matches("button") || ["prev", "next", "full", "back", "forward"].includes(e.target.id))
    ) {
      e.preventDefault();
      switchPlay(!playing);
    }
    if (e.key === "f") enter();
  });
  const pending = new Set(),
    previews = new IntersectionObserver(
      (entries) => {
        for (let { target, isIntersecting } of entries) {
          if (isIntersecting) pending.add(target);
          else pending.delete(target);
        }
      },
      { rootMargin: "140px" },
    );
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe($("stage"));
  for (const [k, v] of Object.entries(groups)) {
    let button = document.createElement("button");
    button.textContent = v;
    button.dataset.group = k;
    button.onclick = () => {
      group = k;
      onlySaved = false;
      filter();
    };
    $("filters").append(button);
  }
  for (const [i, s] of all.entries()) {
    let el = document.createElement("div");
    el.id = "item-" + s.id;
    el.className = "item";
    el.innerHTML =
      '<button class="tile" data-id="' +
      s.id +
      '"><canvas width="512" height="288"></canvas><span class="caption"><small>' +
      two(i + 1) +
      "</small>" +
      s.name +
      '</span><span class="label">' +
      s.technique +
      '</span></button><button class="star" id="fav-' +
      s.id +
      '"><i data-i="heart">' +
      icon("heart") +
      "</i></button>";
    const tile = el.firstChild,
      canvas = tile.firstChild;
    canvas.dataset.id = s.id;
    previews.observe(canvas);
    tile.onclick = () => {
      select(s, true);
      scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
      $("play").focus({ preventScroll: true });
    };
    tile.onpointerenter = (e) => {
      if (!reduced && e.pointerType === "mouse") hover = { canvas, t: performance.now(), last: 0 };
    };
    tile.onpointerleave = () => {
      if (hover?.canvas === canvas) {
        hover = null;
        pending.add(canvas);
      }
    };
    el.lastChild.onclick = () => save(s.id);
    $("grid").append(el);
  }
  function filter() {
    if (hover) pending.add(hover.canvas);
    hover = null;
    const query = $("search").value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const s of all) {
      const desc = [
        s.id,
        s.name,
        s.nameEn,
        s.technique,
        s.techniqueEn,
        s.motion,
        s.useCases,
        groups[s.group],
        ...s.palette,
      ]
        .join(" ")
        .toLowerCase();
      let show =
        (onlySaved ? saved.has(s.id) : group === "all" || group === s.group) &&
        query.every((q) => desc.includes(q));
      $("item-" + s.id).hidden = !show;
      if (show) count++;
    }
    $("count").textContent = two(count);
    $("empty").hidden = count > 0;
    for (let el of $("filters").children) press(el, !onlySaved && el.dataset.group === group);
    press($("saved"), onlySaved);
  }
  $("saved").onclick = () => {
    onlySaved = !onlySaved;
    group = "all";
    filter();
  };
  $("search").oninput = filter;
  $("clear").onclick = () => {
    $("search").value = "";
    group = "all";
    onlySaved = false;
    filter();
  };
  function tick(now) {
    requestAnimationFrame(tick);
    if (recording || panel.open || document.hidden) {
      last = now;
      return;
    }
    if ((visible || theater.open) && playing) {
      const interval = 1000 / (active.group === "pixel" ? 12 : 30);
      if (now - last >= interval - 1) {
        paint((position + Math.min(0.2, (now - last) / 1000)) % 8);
        last = now;
      }
    } else last = now;
    if (theater.open) return;
    if (pending.size) {
      const canvas = pending.values().next().value;
      pending.delete(canvas);
      previews.unobserve(canvas);
      MotionAtlas.render(canvas, canvas.dataset.id, 2.5);
    } else if (hover && now - hover.last > 70) {
      let { canvas, t } = hover;
      hover.last = now;
      MotionAtlas.render(canvas, canvas.dataset.id, (2.5 + (now - t) / 1000) % 8);
    }
  }

  async function copy(value, el) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      let input = document.createElement("textarea");
      input.value = value;
      (panel.open ? panel : document.body).append(input);
      input.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {}
      input.remove();
      if (!ok) {
        prompt("复制内容", value);
        return;
      }
    }
    if (panel.open) {
      let before = el.innerHTML;
      el.disabled = true;
      el.textContent = "已复制";
      setTimeout(() => {
        el.innerHTML = before;
        el.disabled = false;
      }, 1400);
    } else announce(value.startsWith("#") ? "已复制 " + value : "已复制作品链接");
  }
  $("share").onclick = (e) => copy(base + "#" + active.id, e.currentTarget);
  function showPanel(guide) {
    $("exports").hidden = guide;
    $("guide").hidden = !guide;
    $("panelTitle").textContent = guide ? "程序调用" : "导出作品";
    $("exportDesc").textContent = active.name + "　/　1280 × 720　/　" + position.toFixed(3) + " 秒";
    $("snippet").textContent =
      'MotionAtlas.render(canvas,\n  "' + active.id + '", ' + position.toFixed(3) + ");";
    $("frameLink").href = base + "frame.html?id=" + active.id + "&t=" + position.toFixed(3);
    panel.showModal();
  }
  $("api").onclick = () => showPanel(true);
  $("download").onclick = () => showPanel(false);
  $("close").onclick = () => panel.close();
  $("copyCode").onclick = (e) => copy($("snippet").textContent, e.currentTarget);
  panel.onclick = (e) => {
    if (e.target === panel) {
      const b = panel.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        panel.close();
    }
  };
  function saveFile(blob, name) {
    if (!blob?.size) {
      announce("导出失败，请重试");
      return;
    }
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  $("png").onclick = () => {
    const name = active.id + "-" + position.toFixed(3) + ".png";
    art.toBlob((blob) => saveFile(blob, name));
    panel.close();
  };
  const mime =
    window.MediaRecorder &&
    art.captureStream &&
    ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((v) =>
      MediaRecorder.isTypeSupported(v),
    );
  if (!mime) {
    $("webm").disabled = true;
    $("recordHint").textContent = "当前浏览器无法录制 WebM，可导出 PNG。";
  }
  $("webm").onclick = () => {
    const wasPlaying = playing,
      original = position,
      s = active;
    let rec,
      stream,
      start,
      abort = false,
      done = false,
      chunks = [],
      timeout;
    panel.close();
    recording = true;
    switchPlay(false);
    $("player").closest("main").inert = true;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      stream?.getTracks().forEach((t) => t.stop());
      document.removeEventListener("visibilitychange", stopHidden);
      recording = false;
      document.querySelector("main").inert = false;
      select(s);
      paint(original);
      switchPlay(wasPlaying);
      if (abort) announce("录制中断，请保持此页可见并重试");
      else {
        saveFile(new Blob(chunks, { type: "video/webm" }), s.id + ".webm");
        $("message").textContent = "";
      }
    };
    const stopHidden = () => {
      if (document.hidden) {
        abort = true;
        if (rec?.state === "recording") rec.stop();
        else finish();
      }
    };
    const capture = (now) => {
      if (done || rec.state !== "recording") return;
      const t = Math.max(0, (now - start) / 1000);
      if (t < 8) {
        paint(t);
        $("message").textContent = "正在录制　" + t.toFixed(1) + " / 8.0 s";
        requestAnimationFrame(capture);
      }
    };
    try {
      paint(0);
      stream = art.captureStream(30);
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10000000 });
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = finish;
      rec.onerror = () => {
        abort = true;
        finish();
      };
      rec.start();
      start = performance.now();
      clearTimeout(timer);
      timeout = setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 8000);
      document.addEventListener("visibilitychange", stopHidden);
      requestAnimationFrame(capture);
    } catch {
      abort = true;
      finish();
    }
  };
  select(currentId() || all[0]);
  filter();
  switchPlay(playing);
  requestAnimationFrame(tick);
})();
