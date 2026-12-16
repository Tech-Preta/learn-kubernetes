(() => {
  "use strict";

  const registry = window.LESSONS || (window.LESSON ? { [window.LESSON.id]: window.LESSON } : {});
  const lessonKeys = Object.keys(registry);
  // Trilhas do curso: a mesma divisão em 14 partes de docs/roadmap.md.
  const PARTS = [
    ["01", "O problema", "one-server ten-servers desired-state what-it-does-not-do"],
    ["02", "Control plane", "api-server etcd kube-scheduler kube-controller-manager cloud-controller-manager control-plane-cai"],
    ["03", "O nó", "nodes kubelet container-runtime kube-proxy node-lifecycle"],
    ["04", "Modelo de objetos", "objects api-versioning labels namespaces owners apply"],
    ["05", "Pods", "life-of-a-pod pod-anatomy init-sidecar probes qos disruptions"],
    ["06", "Cargas de trabalho", "deployment replicaset statefulset daemonset jobs hpa"],
    ["07", "Rede", "request-path pod-network service-vip endpoint-slices proxy-rules cluster-dns ingress network-policy"],
    ["08", "Armazenamento", "where-data-lives volumes pv-pvc storage-class csi dynamic-provisioning snapshots"],
    ["09", "Configuração e Secrets", "configmap secret config-consumo encryption-at-rest kms"],
    ["10", "Scheduling e recursos", "node-affinity taints topology-spread priority node-pressure dra pending"],
    ["11", "Segurança", "authentication rbac serviceaccounts admission pod-security security-context supply-chain"],
    ["12", "Extensibilidade", "crds controllers webhooks aggregation operators"],
    ["13", "Confiabilidade e upgrades", "self-healing rollout version-skew etcd-backup observability disaster-recovery maintenance"],
    ["14", "Sistemas inteiros", "apply-lifecycle failure-modes debug-order scorecard"]
  ];
  const params = new URLSearchParams(location.search);
  const requested = params.get("lesson");
  const source = registry[requested] || registry[lessonKeys[0]];

  const LANG_KEY = "k8s-pod:lang";
  const PAUSE_KEY = "k8s-pod:paused";
  const DICT = window.I18N || { "pt-BR": { ui: {}, chapters: {}, metrics: {} } };
  const TEXTS = window.LESSON_TEXT || {};
  let lang = params.get("lang") || localStorage.getItem(LANG_KEY) || "pt-BR";
  if (!DICT[lang]) lang = "pt-BR";
  let t = DICT[lang];
  let data = localize(source, lang);

  function fill(key, vars) {
    return String(key).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ""));
  }

  // Texto vive no arquivo de tradução; a cena nunca é duplicada.
  function localize(lesson, l) {
    const over = (TEXTS[l] || {})[lesson.id];
    if (!over) return lesson;
    const steps = over.steps || {};
    return {
      ...lesson,
      title: over.title || lesson.title,
      summary: over.summary || lesson.summary,
      legend: lesson.legend.map((x) => ({ ...x, label: (over.legend || {})[x.id] || x.label })),
      world: Object.fromEntries(
        Object.entries(lesson.world).map(([id, e]) => [id, (over.labels || {})[id] ? { ...e, label: over.labels[id] } : e])
      ),
      goals: lesson.goals.map((g, i) => ({ ...g, text: (over.goals || [])[i] || g.text })),
      steps: lesson.steps.map((s) => {
        const o = steps[s.id];
        if (!o) return s;
        return {
          ...s,
          title: o.title || s.title,
          body: o.body || s.body,
          changes: o.changes || s.changes,
          sources: s.sources.map((src, i) => ({ ...src, label: (o.sources || [])[i] || src.label })),
          scene: { ...s.scene, alt: o.alt || s.scene.alt, card: o.card || s.scene.card }
        };
      })
    };
  }
  const SVG = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);
  const layers = {
    camera: $("#camera"),
    grid: $("#grid"),
    links: $("#links"),
    ents: $("#ents"),
    flows: $("#flows"),
    hud: $("#hud")
  };
  const drawn = new Map();
  const linksDrawn = new Map();
  let camera = "";

  const S = 34;
  const COS = Math.cos(Math.PI / 6);
  const SIN = 0.5;
  const CX = 450;
  const CY = 300;
  const state = { i: 0, t: 0, paused: localStorage.getItem(PAUSE_KEY) === "1" };
  const flows = [];
  let last = performance.now();

  const CHAPTER_COLOR = {
    setup: "var(--sand2)",
    problem: "var(--rust)",
    technique: "var(--violet2)",
    insight: "var(--green2)",
    solution: "var(--green2)",
    tradeoff: "var(--rust)",
    recap: "var(--muted)"
  };


  const ANCHOR = { node: 46, pod: 34, db: 50, ring: 10, user: 38 };

  function el(name, attrs, parent) {
    const n = document.createElementNS(SVG, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function fadeIn(node) {
    node.style.opacity = "0";
    node.getBoundingClientRect();
    node.style.opacity = "1";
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
    const g = el("g", { class: "card-box" }, layers.hud);
    el("rect", { x, y, width: w, height: h, rx: 10, class: "card-shape" }, g);
    const title = el("text", { x: x + 16, y: y + 24, class: "card-title" }, g);
    title.textContent = card.title;
    card.lines.forEach((line, i) => {
      const t = el("text", { x: x + 16, y: y + 48 + i * 18, class: "card-line" }, g);
      t.textContent = line;
    });
  }

  function drawGrid() {
    for (let i = -14; i <= 14; i++) {
      const a = proj(i, -14);
      const b = proj(i, 14);
      el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "grid-line" }, layers.grid);
      const c = proj(-14, i);
      const d = proj(14, i);
      el("line", { x1: c.x, y1: c.y, x2: d.x, y2: d.y, class: "grid-line" }, layers.grid);
    }
  }

  function drawLinks(specs, visible) {
    const paths = new Map();
    const keep = new Set();
    for (const id of specs) {
      const spec = data.links[id];
      if (!spec || !visible.has(spec.from) || !visible.has(spec.to)) continue;
      keep.add(id);
      let rec = linksDrawn.get(id);
      if (rec) {
        if (rec.out) {
          rec.out = false;
          clearTimeout(rec.timer);
          rec.g.style.opacity = "1";
        }
        paths.set(id, rec.path);
        continue;
      }
      const a = anchor(data.world[spec.from]);
      const b = anchor(data.world[spec.to]);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const bend = spec.bend == null ? 18 : spec.bend;
      const mx = (a.x + b.x) / 2 - (dy / len) * bend;
      const my = (a.y + b.y) / 2 + (dx / len) * bend;
      const g = el("g", { class: "link-g" }, layers.links);
      fadeIn(g);
      const p = el("path", {
        d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
        class: `link ${spec.style || "solid"}`,
        "marker-end": "url(#arrow)"
      }, g);
      if (spec.label) {
        const t = el("text", { x: mx, y: my - 5, class: "link-label" }, g);
        t.textContent = spec.label;
      }
      rec = { g, path: p };
      linksDrawn.set(id, rec);
      paths.set(id, p);
    }
    for (const [id, rec] of linksDrawn) {
      if (keep.has(id) || rec.out) continue;
      rec.out = true;
      rec.g.style.opacity = "0";
      rec.timer = setTimeout(() => {
        rec.g.remove();
        linksDrawn.delete(id);
      }, 320);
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
    const eyebrow = $("#eyebrow");
    eyebrow.textContent = `${t.chapters[step.chapter] || t.chapters.technique} · ${t.ui.step} ${state.i + 1} ${t.ui.of} ${data.steps.length}`;
    eyebrow.style.setProperty("--chip", CHAPTER_COLOR[step.chapter] || CHAPTER_COLOR.technique);
    $("#title").textContent = step.title;
    $("#body").innerHTML = step.body.map((p) => `<p>${p}</p>`).join("");
    $("#changes").innerHTML = step.changes
      .map((c) => `<li class="${c.startsWith("+") ? "plus" : "warn"}">${c}</li>`)
      .join("");
    $("#metrics").innerHTML = data.metrics
      .map((k) => `<span class="metric"><b>${step.metrics[k]}</b><small>${t.metrics[k] || k}</small></span>`)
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
    $("#sources").dataset.label = t.ui.source;
    $("#scene-desc").textContent = step.scene.alt;
    $("#scene-title").textContent = fill(t.ui.sceneTitle, { title: data.title });
    $("#counter").textContent = `${String(state.i + 1).padStart(2, "0")} / ${String(data.steps.length).padStart(2, "0")}`;
    $("#prev").disabled = state.i === 0;
    const last = state.i === data.steps.length - 1;
    const nk = lessonKeys[lessonKeys.indexOf(source.id) + 1];
    $("#next").disabled = last && !nk;
    const nextLabel = last && nk ? `${t.ui.nextLesson}: ${localize(registry[nk], lang).title}` : t.ui.next;
    $("#next").textContent = nextLabel;
    $("#next").title = last && nk ? nextLabel : "";
    $("#progress").style.width = `${((state.i + 1) / data.steps.length) * 100}%`;
    $("#dots").innerHTML = data.steps
      .map((s, j) => `<button class="dot ${j === state.i ? "is-on" : ""}" type="button" data-j="${j}" aria-label="${fill(t.ui.dotAria, { n: j + 1, title: s.title })}" aria-current="${j === state.i ? "step" : "false"}"></button>`)
      .join("");
    const onDot = $(".dot.is-on");
    // rola só a faixa de bolinhas: scrollIntoView também arrasta a página no load
    if (onDot) {
      const strip = $("#dots");
      const r = onDot.getBoundingClientRect();
      const b = strip.getBoundingClientRect();
      strip.scrollLeft += r.left - b.left - (b.width - r.width) / 2;
    }
    document.title = `${step.title} · ${data.title}`;
    $("#legend").innerHTML = data.legend
      .map((l) => `<span><i style="background:${l.color}"></i>${esc(l.label)}</span>`)
      .join("");
    $("#fallback").hidden = !(lang !== "pt-BR" && !(TEXTS[lang] || {})[source.id]);
  }

  function frame(step) {
    const v = step.scene.view;
    let s = 1;
    let cx = CX;
    let cy = CY;
    let ox = CX;
    let oy = CY;
    if (v) {
      s = v.zoom || 1;
      const p = proj(v.x, v.y, v.z || 0);
      cx = p.x;
      cy = p.y;
    } else {
      const pts = step.scene.visible.map((id) => data.world[id]).filter(Boolean).map((e) => proj(e.x, e.y, e.z));
      if (!pts.length) return;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of pts) {
        x0 = Math.min(x0, p.x - 74);
        x1 = Math.max(x1, p.x + 74);
        y0 = Math.min(y0, p.y - 86);
        y1 = Math.max(y1, p.y + 62);
      }
      const pad = 24;
      const right = step.scene.card ? 592 : 876;
      const tw = right - pad;
      const th = 560 - pad * 2;
      s = Math.max(0.65, Math.min(1.5, Math.min(tw / (x1 - x0), th / (y1 - y0))));
      cx = (x0 + x1) / 2;
      cy = (y0 + y1) / 2;
      ox = pad + tw / 2;
      oy = pad + th / 2;
    }
    const t = `translate(${(ox - s * cx).toFixed(1)}px, ${(oy - s * cy).toFixed(1)}px) scale(${s.toFixed(3)})`;
    if (t !== camera) {
      camera = t;
      layers.camera.style.transform = t;
    }
  }

  function render() {
    const step = data.steps[state.i];
    const visible = new Set(step.scene.visible);
    const keep = new Set();

    flows.length = 0;
    layers.flows.innerHTML = "";

    for (const id of step.scene.visible) {
      const e = data.world[id];
      if (!e) continue;
      keep.add(id);
      const p = proj(e.x, e.y, e.z);
      let rec = drawn.get(id);
      const fresh = !rec;
      if (fresh) {
        rec = { g: el("g", {}, layers.ents) };
        rec.g.setAttribute("data-id", id);
        rec.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
        drawEntity(rec.g, e, 0, 0);
        drawn.set(id, rec);
        fadeIn(rec.g);
      } else {
        rec.g.style.transform = `translate(${p.x}px, ${p.y}px)`;
        if (rec.out) {
          rec.out = false;
          clearTimeout(rec.timer);
          rec.g.style.opacity = "1";
          rec.cls = null;
        }
      }
      const cls =
        `ent tone-${e.tone || "sand"}` +
        (step.scene.status && step.scene.status[id] ? ` st-${step.scene.status[id]}` : "") +
        (step.scene.pulse && step.scene.pulse.includes(id) ? " pulse" : "");
      if (rec.cls !== cls) {
        rec.cls = cls;
        rec.g.setAttribute("class", cls);
      }
    }

    for (const [id, rec] of drawn) {
      if (keep.has(id) || rec.out) continue;
      rec.out = true;
      rec.g.style.opacity = "0";
      rec.timer = setTimeout(() => {
        rec.g.remove();
        drawn.delete(id);
      }, 400);
    }

    const paths = drawLinks(step.scene.links || [], visible);

    layers.hud.innerHTML = "";
    if (step.scene.card) drawCard(step.scene.card);

    frame(step);

    for (const f of step.scene.flows || []) {
      const path = paths.get(f.link);
      if (path) addFlow(path, f.kind, f.rate, f.offset);
    }

    placeFlows();
    updateText(step);
  }

  function stepUrl(i) {
    const q = new URLSearchParams(location.search);
    if (lang !== "pt-BR") q.set("lang", lang);
    else q.delete("lang");
    const qs = q.toString();
    return `${qs ? `?${qs}` : ""}#step-${i + 1}`;
  }

  function go(i) {
    stopSpeech();
    state.i = Math.max(0, Math.min(data.steps.length - 1, i));
    history.replaceState(null, "", stepUrl(state.i));
    render();
    announce();
  }

  // Só o essencial vai para o leitor de tela: a cena inteira já está no alt.
  function announce() {
    const step = data.steps[state.i];
    $("#announcer").textContent = fill(t.ui.announceStep, {
      n: state.i + 1,
      total: data.steps.length,
      title: step.title
    });
  }

  function readHash() {
    const m = location.hash.match(/step-(\d+)/);
    return m ? Math.max(0, Math.min(data.steps.length - 1, parseInt(m[1], 10) - 1)) : 0;
  }

  function setPause(p, persist = true) {
    state.paused = p;
    if (persist) localStorage.setItem(PAUSE_KEY, p ? "1" : "0");
    const b = $("#pause");
    b.textContent = p ? t.ui.resume : t.ui.pause;
    b.setAttribute("aria-pressed", String(p));
  }

  const speech = "speechSynthesis" in window ? window.speechSynthesis : null;
  let speaking = false;

  function stopSpeech() {
    if (!speech || !speaking) return;
    speech.cancel();
    speaking = false;
    updateListenBtn();
  }

  function updateListenBtn() {
    const b = $("#listen");
    b.hidden = !speech;
    b.textContent = speaking ? t.ui.stop : t.ui.listen;
    b.setAttribute("aria-pressed", String(speaking));
  }

  // ponytail: voz do passo = título + corpo + mudanças + métricas + alt, sem fila e sem controle de velocidade.
  function stepSpeech() {
    const s = data.steps[state.i];
    const plain = (x) => new DOMParser().parseFromString(x, "text/html").body.textContent || "";
    return [
      fill(t.ui.announceStep, { n: state.i + 1, total: data.steps.length, title: s.title }),
      ...s.body.map(plain),
      `${t.ui.whatChanged}: ${s.changes.map((c) => plain(c).replace(/^[+!]\s*/, "")).join(", ")}`,
      data.metrics.map((k) => `${t.metrics[k] || k}: ${s.metrics[k]}`).join(", "),
      s.scene.alt
    ]
      .join(". ")
      .replace(/\s+/g, " ")
      .replace(/\.\.+/g, ".");
  }

  function toggleSpeech() {
    if (!speech) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    const u = new SpeechSynthesisUtterance(stepSpeech());
    u.lang = lang === "pt-BR" ? "pt-BR" : "en-US";
    const voices = speech.getVoices();
    const match =
      voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase())) ||
      voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.slice(0, 2)));
    try {
      if (match) u.voice = match; // voz inválida em algum motor: cai na voz padrão
    } catch (e) {}
    u.onend = u.onerror = () => {
      speaking = false;
      updateListenBtn();
    };
    speaking = true;
    updateListenBtn();
    speech.speak(u);
  }

  $("#listen").addEventListener("click", toggleSpeech);

  const THEME_KEY = "k8s-pod:theme";

  function setTheme(mode) {
    document.documentElement.dataset.theme = mode;
    localStorage.setItem(THEME_KEY, mode);
    $("#theme").textContent = mode === "dark" ? t.ui.themeLight : t.ui.themeDark;
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    for (const n of document.querySelectorAll("[data-i18n]")) n.textContent = t.ui[n.dataset.i18n];
    for (const n of document.querySelectorAll("[data-i18n-aria]")) n.setAttribute("aria-label", t.ui[n.dataset.i18nAria]);
    $("#lessons").setAttribute("aria-label", t.ui.lessonsNav);
    $("#theme").textContent = document.documentElement.dataset.theme === "dark" ? t.ui.themeLight : t.ui.themeDark;
    $("#fallback").textContent = t.ui.fallback;
    $("#palette-hint").textContent = t.ui.searchHint;
    $("#palette-input").setAttribute("placeholder", t.ui.searchPlaceholder);
    $("#palette-input").setAttribute("aria-label", t.ui.searchAria);
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    setPause(state.paused, false);
    updateListenBtn();
  }

  function lessonHref(key) {
    return `?lesson=${key}${lang !== "pt-BR" ? `&lang=${lang}` : ""}`;
  }

  function navLink(key) {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = lessonHref(key);
    a.textContent = localize(registry[key], lang).title;
    if (key === source.id) a.setAttribute("aria-current", "page");
    return a;
  }

  function buildNav() {
    const nav = $("#lessons");
    nav.textContent = "";
    const seen = new Set();
    const addGroup = (title, keys) => {
      if (!keys.length) return;
      const group = document.createElement("section");
      group.className = "lessons-group";
      const head = document.createElement("h3");
      head.className = "lessons-part";
      head.textContent = title;
      group.append(head);
      for (const key of keys) {
        seen.add(key);
        group.append(navLink(key));
      }
      nav.append(group);
    };
    for (const [n, title, ids] of PARTS) addGroup(`${n} · ${title}`, ids.split(" ").filter((k) => registry[k]));
    addGroup(t.ui.lessonsOther, lessonKeys.filter((k) => !seen.has(k)));
  }

  function setLang(next) {
    if (!DICT[next] || next === lang) return;
    stopSpeech();
    lang = next;
    t = DICT[next];
    localStorage.setItem(LANG_KEY, next);
    data = localize(source, lang);
    drawn.clear();
    linksDrawn.clear();
    layers.ents.innerHTML = "";
    layers.links.innerHTML = "";
    camera = "";
    history.replaceState(null, "", stepUrl(state.i));
    applyStatic();
    buildNav();
    buildIndex();
    render();
    announce();
  }

  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let index = [];
  let hits = [];
  let active = 0;
  let opener = null;

  function buildIndex() {
    index = [];
    for (const key of lessonKeys) {
      const L = localize(registry[key], lang);
      index.push({ lesson: key, step: -1, title: L.title, sub: L.summary });
      L.steps.forEach((s, i) => index.push({ lesson: key, step: i, title: s.title, sub: L.title }));
    }
    for (const it of index) {
      it.head = norm(it.title);
      it.body = norm(it.sub);
    }
  }

  function search(q) {
    const n = norm(q.trim());
    if (!n) return index.slice(0, 24);
    const pre = [];
    const mid = [];
    for (const it of index) {
      if (it.head.startsWith(n)) pre.push(it);
      else if (it.head.includes(n) || it.body.includes(n)) mid.push(it);
    }
    return pre.concat(mid).slice(0, 24);
  }

  function renderHits() {
    const list = $("#palette-list");
    const status = $("#palette-status");
    if (!hits.length) {
      list.innerHTML = `<li class="palette-empty">${esc(t.ui.searchEmpty)}</li>`;
      $("#palette-input").removeAttribute("aria-activedescendant");
      status.textContent = t.ui.searchEmpty;
      return;
    }
    list.innerHTML = hits
      .map((it, i) => {
        const kind = it.step < 0 ? t.ui.searchLesson : fill(t.ui.searchStep, { n: it.step + 1 });
        return `<li role="option" id="palette-opt-${i}" class="palette-item${i === active ? " is-on" : ""}" data-i="${i}" aria-selected="${i === active}">` +
          `<span class="palette-kind">${esc(kind)}</span><b>${esc(it.title)}</b><small>${esc(it.sub)}</small></li>`;
      })
      .join("");
    $("#palette-input").setAttribute("aria-activedescendant", `palette-opt-${active}`);
    status.textContent = fill(t.ui.searchCount, { n: hits.length });
  }

  let menuOpener = null;
  let lockedY = 0;

  function lockScroll() {
    lockedY = window.scrollY;
    document.body.style.position = "fixed";
    document.body.style.top = `-${lockedY}px`;
    document.body.style.width = "100%";
  }

  function unlockScroll() {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    window.scrollTo(0, lockedY);
  }

  function openMenu() {
    if (!$("#palette").hidden) closePalette();
    stopSpeech();
    menuOpener = document.activeElement;
    $("#drawer").hidden = false;
    lockScroll();
    $(".app").inert = true;
    $("#menu-btn").setAttribute("aria-expanded", "true");
    const current = $("#lessons").querySelector('[aria-current="page"]') || $("#menu-close");
    current.focus();
  }

  function closeMenu() {
    if ($("#drawer").hidden) return;
    $("#drawer").hidden = true;
    unlockScroll();
    $(".app").inert = false;
    $("#menu-btn").setAttribute("aria-expanded", "false");
    if (menuOpener && menuOpener.focus) menuOpener.focus({ preventScroll: true });
    else $("#menu-btn").focus({ preventScroll: true });
  }

  function openPalette() {
    if (!$("#drawer").hidden) closeMenu();
    stopSpeech();
    opener = document.activeElement;
    hits = search("");
    active = 0;
    $("#palette").hidden = false;
    lockScroll();
    $(".app").inert = true;
    $("#search-btn").setAttribute("aria-expanded", "true");
    $("#palette-input").value = "";
    renderHits();
    $("#palette-status").textContent = "";
    $("#palette-input").focus();
  }

  function closePalette() {
    $("#palette").hidden = true;
    unlockScroll();
    $(".app").inert = false;
    $("#search-btn").setAttribute("aria-expanded", "false");
    if (opener && opener !== document.body && opener.focus) opener.focus({ preventScroll: true });
    else $("#search-btn").focus({ preventScroll: true });
  }

  function openResult(it) {
    closePalette();
    if (it.lesson === source.id) go(Math.max(0, it.step));
    else location.href = `${lessonHref(it.lesson)}${it.step >= 0 ? `#step-${it.step + 1}` : ""}`;
  }

  $("#prev").addEventListener("click", () => go(state.i - 1));
  $("#next").addEventListener("click", () => {
    const last = state.i === data.steps.length - 1;
    const nk = lessonKeys[lessonKeys.indexOf(source.id) + 1];
    if (last && nk) location.href = lessonHref(nk);
    else go(state.i + 1);
  });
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
  $("#menu-btn").addEventListener("click", () => ($("#drawer").hidden ? openMenu() : closeMenu()));
  $("#menu-close").addEventListener("click", closeMenu);
  $("#drawer").addEventListener("click", (e) => {
    if (e.target.id === "drawer") closeMenu();
  });
  $("#drawer").addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    }
  });
  $("#search-btn").addEventListener("click", openPalette);
  $("#palette").addEventListener("click", (e) => {
    if (e.target.id === "palette") closePalette();
  });
  $("#palette-input").addEventListener("input", (e) => {
    hits = search(e.target.value);
    active = 0;
    renderHits();
  });
  $("#palette-list").addEventListener("click", (e) => {
    const li = e.target.closest(".palette-item");
    if (li) openResult(hits[Number(li.dataset.i)]);
  });
  $("#palette").addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      $("#palette-input").focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closePalette();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!hits.length) return;
      active = (active + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length;
      renderHits();
      const on = $(`#palette-opt-${active}`);
      if (on) on.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (hits[active]) openResult(hits[active]);
    }
  });
  for (const b of document.querySelectorAll("[data-lang]")) {
    b.addEventListener("click", () => setLang(b.dataset.lang));
  }

  window.addEventListener("hashchange", () => {
    const i = readHash();
    if (i !== state.i) {
      stopSpeech();
      state.i = i;
      render();
      announce();
    }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if ($("#palette").hidden) openPalette();
      else closePalette();
      return;
    }
    if (!$("#palette").hidden || !$("#drawer").hidden) return;
    // Atalho global nunca rouba a tecla de um controle focado.
    if (e.target.closest && e.target.closest("input, textarea, select, button, a, summary, [contenteditable]")) return;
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

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  drawGrid();
  if (speech) speech.getVoices(); // acorda a lista de vozes do sistema
  applyStatic();
  buildNav();
  buildIndex();
  state.i = readHash();
  if (localStorage.getItem(PAUSE_KEY) === null) setPause(matchMedia("(prefers-reduced-motion: reduce)").matches, false);
  render();
  requestAnimationFrame(tick);
})();
