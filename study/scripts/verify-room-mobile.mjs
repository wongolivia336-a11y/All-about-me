// Run against the Vite preview and an isolated Chromium/Edge debugging target.
// STUDY_CDP_PORT=9231 STUDY_URL=http://127.0.0.1:5176/ node scripts/verify-room-mobile.mjs
import assert from "node:assert/strict";

const port = Number(process.env.STUDY_CDP_PORT || 9227);
const base = process.env.STUDY_URL || "http://127.0.0.1:5176/";
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const target = targets.find((page) => page.type === "page" && page.url.startsWith(base));
assert.ok(target, `No preview page for ${base} on port ${port}`);
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let sequence = 0;
const pending = new Map();
const errors = [];
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
  if (!message.id || !pending.has(message.id)) return;
  const job = pending.get(message.id);
  pending.delete(message.id);
  message.error ? job.reject(new Error(message.error.message)) : job.resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeout = 45000) => {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const focus = async (id) => {
  await evaluate(`import('/src/interaction/studyStore.ts').then((store) => store.focus(${JSON.stringify(id)}))`);
  await sleep(900);
};
const tap = async (selector) => {
  const point = await evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    return { x, y, hit: document.elementFromPoint(x, y)?.closest(${JSON.stringify(selector)}) === element };
  })()`);
  assert.ok(point?.hit, `Control is not reachable: ${selector}`);
  await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: point.x, y: point.y, id: 1 }] });
  await sleep(70);
  await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(250);
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  const url = new URL(base);
  url.searchParams.set("room-mobile-check", Date.now().toString());
  url.hash = "#room";
  await send("Page.navigate", { url: url.href });
  await until(`document.querySelector('.room-reveal-surface')?.dataset.revealInteractive === 'true'`);

  for (const width of [320, 390, 430]) {
    await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 1, mobile: true });
    await focus("whiteboard");
    const result = await evaluate(`(() => {
      const panel = document.querySelector('.panel');
      const card = document.querySelector('.research-project--no-cover');
      const body = card.querySelector('.research-project__body');
      panel.scrollTop = panel.scrollHeight;
      const close = panel.querySelector('.panel__close').getBoundingClientRect();
      const description = panel.querySelector('.panel__body').getBoundingClientRect();
      return { card: card.clientWidth, body: body.clientWidth, modal: panel.getAttribute('aria-modal'),
        close: { top: close.top, bottom: close.bottom, width: close.width, height: close.height },
        headingClear: close.left >= description.right || close.bottom <= description.top,
        cameraEnabled: window.__studyCameraControls?.enabled };
    })()`);
    assert.ok(result.body > result.card * 0.8, `No-cover research text is squeezed at ${width}px`);
    assert.equal(result.modal, "true");
    assert.equal(result.cameraEnabled, false);
    assert.equal(result.headingClear, true, `Close control covers the heading at ${width}px`);
    assert.ok(result.close.top >= 0 && result.close.bottom <= 844 && result.close.width >= 44 && result.close.height >= 44);
    await tap(".panel__close");
    assert.equal(await evaluate(`!!document.querySelector('.panel')`), false);
    console.log(`PASS research sheet and close control at ${width}px`);
  }

  await focus("shelf");
  assert.equal(await evaluate(`!!document.querySelector('.panel--reading') && !window.__studyCameraControls.enabled`), true);
  await focus("portfolio");
  await until(`document.activeElement === document.querySelector('.viewer__close')`);
  assert.equal(await evaluate(`document.querySelector('.viewer')?.getAttribute('aria-modal')`), "true");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await until(`!document.querySelector('.viewer')`);
  console.log("PASS reading and portfolio dialog focus, camera lock and Escape");

  await focus("laptop");
  await sleep(1300);
  await tap(".laptop-os__shortcut");
  await until(`!!document.querySelector('.laptop-os__window--active')`);
  assert.equal(await evaluate(`!!document.querySelector('.laptop-os')`), true);
  console.log("PASS the anchored Macintosh desktop responds to touch");
  assert.deepEqual(errors, []);
  console.log("PASS no uncaught page exceptions");
} finally {
  socket.close();
}
