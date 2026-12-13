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