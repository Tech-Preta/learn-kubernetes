(() => {
  "use strict";

  const registry = window.LESSONS || (window.LESSON ? { [window.LESSON.id]: window.LESSON } : {});
  const lessonKeys = Object.keys(registry);
  const requested = new URLSearchParams(location.search).get("lesson");
  const data = registry[requested] || registry[lessonKeys[0]];
  const SVG = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);
  const layers = {
    grid: $("#grid"),
    links: $("#links"),
    ents: $("#ents"),
    flows: $("#flows")
  };

  const S = 34;
  const COS = Math.cos(Math.PI / 6);
  const SIN = 0.5;
  const CX = 450;
  const CY = 300;
  const state = { i: 0, t: 0, paused: false };
  const flows = [];
  let last = performance.now();

  const CHAPTERS = {
    setup: { label: "Cenário", color: "var(--sand2)" },
    problem: { label: "Problema", color: "var(--rust)" },
    technique: { label: "Técnica", color: "var(--violet2)" },
    insight: { label: "Insight", color: "var(--green2)" },
    solution: { label: "Solução", color: "var(--green2)" },
    tradeoff: { label: "Trade-off", color: "var(--rust)" },
    recap: { label: "Recap", color: "var(--muted)" }
  };

  const METRICS = {
    podsReady: { label: "Pods prontos" },
    traffic: { label: "Tráfego" },
    restarts: { label: "Reinícios" },
    dns: { label: "Resoluções DNS" },
    conns: { label: "Conexões" },
    backends: { label: "Backends" },
    claims: { label: "Claims" },
    mounts: { label: "Volumes montados" },
    gib: { label: "GiB" }
  };

  const ANCHOR = { node: 46, pod: 34, db: 50, ring: 10, user: 38 };

  function el(name, attrs, parent) {
    const n = document.createElementNS(SVG, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function proj(x, y, z) {
    return {
      x: CX + (x - y) * S * COS,
      y: CY + (x + y) * S * SIN - (z || 0) * S
    };
  }

  function anchor(e) {
    const p = proj(e.x, e.y, e.z);
    return { x: p.x, y: p.y - (ANCHOR[e.type] || 20) };
  }

  function label(parent, x, y, text) {
    if (!text) return;
    const t = el("text", { x, y }, parent);
    t.textContent = text;
  }

  function box(parent, cx, cy, w, d, h) {
    const top = `${cx},${cy - h - d} ${cx + w},${cy - h} ${cx},${cy - h + d} ${cx - w},${cy - h}`;
    const left = `${cx - w},${cy - h} ${cx},${cy - h + d} ${cx},${cy + d} ${cx - w},${cy}`;
    const right = `${cx + w},${cy - h} ${cx},${cy - h + d} ${cx},${cy + d} ${cx + w},${cy}`;
    el("polygon", { points: left, class: "left" }, parent);
    el("polygon", { points: right, class: "right" }, parent);
    el("polygon", { points: top, class: "top" }, parent);
  }

  function drawNode(g, e, x, y) {
    box(g, x, y, 52, 30, 24);
    el("line", { x1: x - 28, y1: y - 30, x2: x + 24, y2: y - 30, stroke: "var(--line2)", "stroke-width": 1 }, g);
    el("line", { x1: x - 24, y1: y - 22, x2: x + 24, y2: y - 22, stroke: "var(--line2)", "stroke-width": 1 }, g);
    label(g, x, y + 42, e.label);
  }

  function drawPod(g, e, x, y) {
    box(g, x, y, 21, 12, 18);
    el("circle", { cx: x, cy: y - 26, r: 3.2, fill: "var(--green2)" }, g);
    label(g, x, y + 26, e.label);
  }

  function drawDb(g, e, x, y) {
    const rx = 38;
    const ry = 15;
    const h = 42;
    el("path", {
      d: `M ${x - rx} ${y - h} A ${rx} ${ry} 0 0 0 ${x + rx} ${y - h} L ${x + rx} ${y} A ${rx} ${ry} 0 0 1 ${x - rx} ${y} Z`,
      fill: "var(--left)",
      stroke: "var(--line2)",
      "stroke-width": 1
    }, g);
    el("ellipse", { cx: x, cy: y - h, rx, ry, fill: "var(--top)", stroke: "var(--line2)", "stroke-width": 1 }, g);
    el("ellipse", { cx: x, cy: y, rx, ry, fill: "none", stroke: "var(--line2)", "stroke-width": 1 }, g);
    label(g, x, y + 34, e.label);
  }

  function drawRing(g, e, x, y) {
    el("ellipse", {
      cx: x, cy: y - 10, rx: 32, ry: 15,
      fill: "none", stroke: "var(--rust)", "stroke-width": 3, "stroke-dasharray": "4 6"
    }, g);
    el("circle", { cx: x, cy: y - 10, r: 5, fill: "var(--rust)" }, g);
    label(g, x, y + 30, e.label);
  }

  function drawUser(g, e, x, y) {
    el("polygon", { points: `${x},${y - 10} ${x + 30},${y} ${x},${y + 10} ${x - 30},${y}`, class: "top" }, g);
    el("rect", { x: x - 22, y: y - 44, width: 44, height: 28, rx: 3, fill: "var(--sheet)", stroke: "var(--line2)", "stroke-width": 1 }, g);
    el("line", { x1: x - 15, y1: y - 36, x2: x + 9, y2: y - 36, stroke: "var(--rust)", "stroke-width": 2 }, g);
    label(g, x, y + 28, e.label);
  }

  function drawEntity(g, e, x, y) {
    if (e.type === "node") drawNode(g, e, x, y);
    else if (e.type === "pod") drawPod(g, e, x, y);
    else if (e.type === "db") drawDb(g, e, x, y);
    else if (e.type === "ring") drawRing(g, e, x, y);
    else drawUser(g, e, x, y);
  }

  function drawCard(card) {
    const x = 610;
    const y = 48;
    const w = 244;
    const h = 34 + card.lines.length * 18;
    const g = el("g", { class: "card-box" }, layers.ents);
    el("rect", { x, y, width: w, height: h, rx: 10, class: "card-shape" }, g);
    const title = el("text", { x: x + 16, y: y + 24, class: "card-title" }, g);
    title.textContent = card.title;
    card.lines.forEach((line, i) => {
      const t = el("text", { x: x + 16, y: y + 48 + i * 18, class: "card-line" }, g);
      t.textContent = line;
    });
  }

  function drawGrid() {
    for (let i = -10; i <= 10; i++) {
      const a = proj(i, -10);
      const b = proj(i, 10);
      el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "grid-line" }, layers.grid);
      const c = proj(-10, i);
      const d = proj(10, i);
      el("line", { x1: c.x, y1: c.y, x2: d.x, y2: d.y, class: "grid-line" }, layers.grid);
    }
  }

  function drawLinks(specs, visible) {
    const paths = new Map();
    for (const id of specs) {
      const spec = data.links[id];
      if (!spec || !visible.has(spec.from) || !visible.has(spec.to)) continue;
      const a = anchor(data.world[spec.from]);
      const b = anchor(data.world[spec.to]);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const bend = spec.bend == null ? 18 : spec.bend;
      const mx = (a.x + b.x) / 2 - (dy / len) * bend;
      const my = (a.y + b.y) / 2 + (dx / len) * bend;
      const p = el("path", {
        d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
        class: `link ${spec.style || "solid"}`,
        "marker-end": "url(#arrow)"
      }, layers.links);
      if (spec.label) {
        const t = el("text", { x: mx, y: my - 5, class: "link-label" }, layers.links);
        t.textContent = spec.label;
      }
      paths.set(id, p);
    }
    return paths;
  }

  function addFlow(path, kind, rate, offset) {
    const len = path.getTotalLength();
    const dot = el("circle", { r: 4, class: `flow ${kind}` }, layers.flows);
    flows.push({
      dot,
      path,
      len,
      rate: rate || 0.5,
      offset: offset == null ? Math.random() : offset
    });
  }

  function placeFlows() {
    for (const f of flows) {
      if (!f.len) continue;
      const pos = ((state.t * f.rate + f.offset) % 1 + 1) % 1;
      const p = f.path.getPointAtLength(pos * f.len);
      f.dot.setAttribute("cx", p.x);
      f.dot.setAttribute("cy", p.y);
    }
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!state.paused) state.t += dt;
    placeFlows();
    requestAnimationFrame(tick);
  }

  function updateText(step) {
    const ch = CHAPTERS[step.chapter] || CHAPTERS.technique;
    const eyebrow = $("#eyebrow");
    eyebrow.textContent = `${ch.label} · passo ${state.i + 1} de ${data.steps.length}`;
    eyebrow.style.setProperty("--chip", ch.color);
    $("#title").textContent = step.title;
    $("#body").innerHTML = step.body.map((p) => `<p>${p}</p>`).join("");
    $("#changes").innerHTML = step.changes
      .map((c) => `<li class="${c.startsWith("+") ? "plus" : "warn"}">${c}</li>`)
      .join("");
    $("#metrics").innerHTML = data.metrics
      .map((k) => {
        const m = METRICS[k] || { label: k };
        return `<span class="metric"><b>${step.metrics[k]}</b><small>${m.label}</small></span>`;
      })
      .join("");
    $("#goals").innerHTML = data.goals
      .map((g) => {
        const done = state.i + 1 >= g.step;
        const now = state.i + 1 === g.step;
        return `<li class="${done ? "done" : ""} ${now ? "now" : ""}"><span class="tick">${done ? "✓" : "○"}</span>${g.text}</li>`;
      })
      .join("");
    $("#alt").textContent = step.scene.alt;
    $("#sources").innerHTML = step.sources
      .map((s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>`)
      .join("");
    $("#scene-desc").textContent = step.scene.alt;
    $("#counter").textContent = `${String(state.i + 1).padStart(2, "0")} / ${String(data.steps.length).padStart(2, "0")}`;
    $("#prev").disabled = state.i === 0;
    $("#next").disabled = state.i === data.steps.length - 1;
    $("#progress").style.width = `${((state.i + 1) / data.steps.length) * 100}%`;
    $("#dots").innerHTML = data.steps
      .map((s, j) => `<button class="dot ${j === state.i ? "is-on" : ""}" type="button" data-j="${j}" aria-label="Passo ${j + 1}: ${s.title}" aria-current="${j === state.i ? "step" : "false"}"></button>`)
      .join("");
    document.title = `${step.title} · ${data.title}`;
  }

  function render() {
    const step = data.steps[state.i];
    flows.length = 0;
    layers.links.innerHTML = "";
    layers.ents.innerHTML = "";
    layers.flows.innerHTML = "";

    const visible = new Set(step.scene.visible);
    const paths = drawLinks(step.scene.links || [], visible);

    for (const id of step.scene.visible) {
      const e = data.world[id];
      if (!e) continue;
      const g = el("g", { class: `ent tone-${e.tone || "sand"}` }, layers.ents);
      const p = proj(e.x, e.y, e.z);
      drawEntity(g, e, p.x, p.y);
      if (step.scene.status && step.scene.status[id]) g.classList.add(`st-${step.scene.status[id]}`);
      if (step.scene.pulse && step.scene.pulse.includes(id)) g.classList.add("pulse");
    }

    if (step.scene.card) drawCard(step.scene.card);

    for (const f of step.scene.flows || []) {
      const path = paths.get(f.link);
      if (path) addFlow(path, f.kind, f.rate, f.offset);
    }

    placeFlows();
    updateText(step);
  }

  function go(i) {
    state.i = Math.max(0, Math.min(data.steps.length - 1, i));
    history.replaceState(null, "", `#step-${state.i + 1}`);
    render();
  }

  function readHash() {
    const m = location.hash.match(/step-(\d+)/);
    return m ? Math.max(0, Math.min(data.steps.length - 1, parseInt(m[1], 10) - 1)) : 0;
  }

  function setPause(p) {
    state.paused = p;
    const b = $("#pause");
    b.textContent = p ? "Retomar" : "Pausar";
    b.setAttribute("aria-pressed", String(p));
  }

  const THEME_KEY = "k8s-pod:theme";

  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem(THEME_KEY, t);
    $("#theme").textContent = t === "dark" ? "Claro" : "Escuro";
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  $("#legend").innerHTML = data.legend
    .map((l) => `<span><i style="background:${l.color}"></i>${l.label}</span>`)
    .join("");

  const lessonsNav = $("#lessons");
  if (lessonsNav) {
    lessonsNav.innerHTML = lessonKeys
      .map((key) => {
        const on = registry[key] === data;
        return `<a class="btn" href="?lesson=${key}"${on ? ' aria-current="page"' : ""}>${registry[key].title}</a>`;
      })
      .join("");
  }

  $("#prev").addEventListener("click", () => go(state.i - 1));
  $("#next").addEventListener("click", () => go(state.i + 1));
  $("#dots").addEventListener("click", (e) => {
    const b = e.target.closest(".dot");
    if (b) go(Number(b.dataset.j));
  });
  $("#pause").addEventListener("click", () => setPause(!state.paused));
  $("#replay").addEventListener("click", () => {
    state.t = 0;
    render();
  });
  $("#theme").addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  window.addEventListener("hashchange", () => {
    const i = readHash();
    if (i !== state.i) {
      state.i = i;
      render();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(state.i + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(state.i - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      setPause(!state.paused);
    } else if (e.key === "r" || e.key === "R") {
      state.t = 0;
      render();
    }
  });

  drawGrid();
  state.i = readHash();
  setPause(matchMedia("(prefers-reduced-motion: reduce)").matches);
  render();
  requestAnimationFrame(tick);
})();