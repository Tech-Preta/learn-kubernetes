import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const files = process.argv.slice(2);
if (!files.length) files.push(new URL("./lesson.js", import.meta.url).pathname);

const CHAPTERS = new Set(["setup", "problem", "technique", "insight", "solution", "tradeoff", "recap"]);
const TYPES = new Set(["node", "pod", "db", "ring", "user"]);
const KINDS = new Set(["request", "write", "bind", "start", "ready", "new"]);

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of files) {
  const before = Object.keys(sandbox.window.LESSONS || {}).length;
  vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
  assert.ok(
    Object.keys(sandbox.window.LESSONS || {}).length > before,
    `${file}: must add at least one lesson to window.LESSONS`
  );
}

for (const extra of ["i18n.js", "text-en.js"]) {
  const file = new URL(`./${extra}`, import.meta.url);
  if (fs.existsSync(file)) vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: extra });
}

const registry = { ...sandbox.window.LESSONS };
if (sandbox.window.LESSON) registry[sandbox.window.LESSON.id] = sandbox.window.LESSON;
assert.ok(Object.keys(registry).length > 0, "no lesson found");

for (const [key, data] of Object.entries(registry)) {
  const where = key;
  const steps = data.steps;

  assert.equal(data.id, key, `${where}: id matches its registry key`);
  assert.ok(data.title && data.summary, `${where}: title and summary`);
  assert.ok(data.minutes > 0, `${where}: minutes > 0`);
  assert.ok(data.version, `${where}: version`);
  assert.ok(Array.isArray(data.metrics) && data.metrics.length >= 3, `${where}: at least three metrics`);
  assert.ok(Array.isArray(data.legend) && data.legend.length >= 3, `${where}: legend is required`);
  assert.ok(Array.isArray(steps) && steps.length >= 2, `${where}: at least two steps`);
  assert.ok(Array.isArray(data.goals) && data.goals.length > 0, `${where}: goals are required`);

  const ids = new Set();
  const shorts = new Set();
  for (const [i, step] of steps.entries()) {
    const n = i + 1;
    assert.ok(step.id && !ids.has(step.id), `${where} step ${n}: unique id`);
    ids.add(step.id);
    assert.ok(step.short && !shorts.has(step.short), `${where} step ${n}: unique short`);
    shorts.add(step.short);
    assert.ok(CHAPTERS.has(step.chapter), `${where} step ${n}: valid chapter`);
    assert.ok(step.title, `${where} step ${n}: title`);
    assert.ok(Array.isArray(step.body) && step.body.length > 0, `${where} step ${n}: body`);
    assert.ok(Array.isArray(step.changes), `${where} step ${n}: changes`);
    assert.ok(Array.isArray(step.sources) && step.sources.length > 0, `${where} step ${n}: sources`);
    assert.ok(step.scene && step.scene.alt, `${where} step ${n}: alt text`);
    assert.ok(Array.isArray(step.scene.visible) && step.scene.visible.length > 0, `${where} step ${n}: visible entities`);
    assert.ok(Array.isArray(step.scene.links), `${where} step ${n}: links array`);
    assert.ok(Array.isArray(step.scene.flows), `${where} step ${n}: flows array`);

    for (const source of step.sources) {
      assert.ok(source.label, `${where} step ${n}: source label`);
      assert.ok(
        typeof source.url === "string" && source.url.startsWith("https://kubernetes.io/"),
        `${where} step ${n}: source url on kubernetes.io`
      );
    }

    assert.deepEqual(Object.keys(step.metrics).sort(), [...data.metrics].sort(), `${where} step ${n}: exact metric keys`);
    for (const metric of data.metrics) {
      assert.equal(typeof step.metrics[metric], "number", `${where} step ${n}: metric ${metric} is numeric`);
    }

    const visible = new Set(step.scene.visible);
    for (const id of visible) {
      assert.ok(data.world[id], `${where} step ${n}: entity ${id} exists`);
      assert.ok(TYPES.has(data.world[id].type), `${where} step ${n}: entity ${id} has a known type`);
    }
    for (const id of step.scene.links) {
      const link = data.links[id];
      assert.ok(link, `${where} step ${n}: link ${id} exists`);
      assert.ok(visible.has(link.from) && visible.has(link.to), `${where} step ${n}: link ${id} endpoints are visible`);
    }
    for (const flow of step.scene.flows) {
      assert.ok(step.scene.links.includes(flow.link), `${where} step ${n}: flow ${flow.link} is a drawn link`);
      assert.ok(flow.rate > 0 && flow.rate <= 1, `${where} step ${n}: flow rate in (0,1]`);
      assert.ok(KINDS.has(flow.kind), `${where} step ${n}: flow kind ${flow.kind}`);
    }
    if (step.scene.card) {
      assert.ok(step.scene.card.title, `${where} step ${n}: card title`);
      assert.ok(Array.isArray(step.scene.card.lines), `${where} step ${n}: card lines`);
    }
    if (step.scene.view) {
      const v = step.scene.view;
      assert.equal(typeof v.x, "number", `${where} step ${n}: view.x is numeric`);
      assert.equal(typeof v.y, "number", `${where} step ${n}: view.y is numeric`);
      assert.ok(typeof v.zoom === "number" && v.zoom > 0.2 && v.zoom <= 3, `${where} step ${n}: view.zoom in (0.2,3]`);
    }
  }

  for (const [id, link] of Object.entries(data.links)) {
    assert.ok(data.world[link.from] && data.world[link.to], `${where} link ${id}: endpoints exist`);
  }
  for (const goal of data.goals) {
    assert.ok(goal.text, `${where}: goal text`);
    assert.ok(Number.isInteger(goal.step) && goal.step >= 1 && goal.step <= steps.length, `${where}: goal step in range`);
  }

  console.log(
    `ok ${where}: ${steps.length} steps, ${Object.keys(data.world).length} entities, ` +
      `${Object.keys(data.links).length} links, ${data.goals.length} goals`
  );
}

const i18n = sandbox.window.I18N;
if (i18n) {
  const base = i18n["pt-BR"];
  assert.ok(base, "i18n: pt-BR is the base locale");
  const keys = (o) => Object.keys(o || {}).sort().join(",");
  for (const [locale, dict] of Object.entries(i18n)) {
    for (const group of ["ui", "chapters", "metrics"]) {
      assert.equal(keys(dict[group]), keys(base[group]), `i18n ${locale}: ${group} keys match pt-BR`);
    }
    for (const [key, lesson] of Object.entries(registry)) {
      for (const metric of lesson.metrics) {
        assert.ok(dict.metrics[metric], `i18n ${locale}: metric ${metric} (${key}) has a label`);
      }
      for (const step of lesson.steps) {
        assert.ok(dict.chapters[step.chapter], `i18n ${locale}: chapter ${step.chapter} has a label`);
      }
    }
  }

  const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
  const used = [...html.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(used.length > 10, "index.html: usa o dicionário para a interface");
  for (const [locale, dict] of Object.entries(i18n)) {
    for (const key of used) assert.ok(dict.ui[key], `i18n ${locale}: index.html key ${key} exists`);
  }
  const engine = fs.readFileSync(new URL("./app.js", import.meta.url), "utf8");
  const engineKeys = [...new Set([...engine.matchAll(/\bt\.ui\.(\w+)/g)].map((m) => m[1]))];
  assert.ok(engineKeys.length > 10, "app.js: usa o dicionário para a interface");
  for (const [locale, dict] of Object.entries(i18n)) {
    for (const key of engineKeys) assert.ok(dict.ui[key], `i18n ${locale}: app.js key ${key} exists`);
  }

  let translated = 0;
  for (const [locale, lessons] of Object.entries(sandbox.window.LESSON_TEXT || {})) {
    assert.ok(i18n[locale], `text ${locale}: locale exists in I18N`);
    for (const [id, over] of Object.entries(lessons)) {      const lesson = registry[id];
      assert.ok(lesson, `text ${locale}: lesson ${id} exists`);
      assert.ok(over.title && over.summary, `text ${locale} ${id}: title and summary`);
      if (over.goals) assert.equal(over.goals.length, lesson.goals.length, `text ${locale} ${id}: goals length`);
      for (const entity of Object.keys(over.labels || {})) {
        assert.ok(lesson.world[entity], `text ${locale} ${id}: label for entity ${entity} exists`);
      }
      for (const [sid, step] of Object.entries(over.steps || {})) {
        const origin = lesson.steps.find((x) => x.id === sid);
        assert.ok(origin, `text ${locale} ${id}: step ${sid} exists`);
        assert.ok(step.title && Array.isArray(step.body) && step.body.length, `text ${locale} ${id} ${sid}: title and body`);
        assert.ok(step.alt, `text ${locale} ${id} ${sid}: alt`);
        if (step.changes) assert.equal(step.changes.length, origin.changes.length, `text ${locale} ${id} ${sid}: changes length`);
        if (step.sources) assert.equal(step.sources.length, origin.sources.length, `text ${locale} ${id} ${sid}: sources length`);
        translated++;
      }
    }
  }
  console.log(`ok i18n: ${Object.keys(i18n).length} locales, ${translated} translated steps`);
}
