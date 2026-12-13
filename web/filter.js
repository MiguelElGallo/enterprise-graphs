import { Engine } from "./engine.js";
import { orders } from "../lessons/order-case.js";
const first = { setup: orders };

const engine = new Engine();
const boxes = [...document.querySelectorAll("input")],
  el = (id) => document.getElementById(id);
let queue = Promise.resolve();
function update() {
  const allowed = boxes.flatMap((box, i) =>
    box.checked ? ["'" + "ABC"[i] + "'"] : [],
  );
  const sql = `SELECT coalesce(sum(eur),0), count(*)
FROM orders
WHERE account IN (${allowed.join(", ") || "NULL"});`;
  queue = queue
    .then(async () => {
      if (!engine.worker) await engine.guard(() => engine.start(), 60000);
      const { data } = await engine.guard(
        () => engine.execute(first, sql),
        15000,
      );
      const [total, count] = data[0].map(Number);
      el("amount").textContent = "€" + total.toLocaleString("en-US");
      el("change").textContent =
        (total < 1000 ? "−" : total > 1000 ? "+" : "") +
        "€" +
        Math.abs(total - 1000).toLocaleString("en-US") +
        " vs v1";
      el("part").textContent = count + " of 3 orders included";
      el("bar").style.width = (total / 1250) * 100 + "%";
      el("live-query").textContent = first.setup + "\n\n" + sql;
    })
    .catch((err) => {
      el("amount").textContent = "Unavailable";
      el("change").textContent = err.message;
      el("part").textContent = "Try a preset to reload.";
    });
}
function setVersion(n) {
  boxes.forEach((b, i) => (b.checked = i < n));
  update();
}
el("first").onclick = () => setVersion(2);
el("second").onclick = () => setVersion(1);
boxes.forEach((b) => (b.onchange = update));
update();
