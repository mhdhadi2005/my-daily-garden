import test from "node:test";
import assert from "node:assert/strict";
import { start, act, unlock, worth, limit, sale, shop, animals, capacity, full } from "../public/economy.js";

test("first-day sales pay for a chicken and earned progress survives JSON storage", () => {
  let s = start();
  for (const action of ["open", "click", "harvest"]) {
    assert.ok(act(s, action));
    assert.equal(act(s, action), undefined);
  }
  for (const i of [1, 0]) {
    act(s, "feed", i);
    assert.equal(act(s, "feed", i), undefined);
  }
  act(s, "collect");
  assert.equal(worth(s), 50);
  act(s, "sell", 1);
  assert.equal(s.wallet, 15);
  assert.equal(act(s, "buy", "chick"), undefined);
  act(s, "sell");
  act(s, "buy", "chick");
  s = JSON.parse(JSON.stringify(s));
  assert.equal(s.wallet, 5);
  assert.equal(s.growth, 3);
  assert.ok(s.owned.includes(2));
  act(s, "feed", 2);
  assert.equal(s.pending[2], 1);
});

test("skipping a day only breaks the email streak", () => {
  const s = start();
  act(s, "open");
  act(s, "harvest");
  act(s, "feed", 1);
  act(s, "next");
  act(s, "next");
  assert.equal(s.streak, 0);
  assert.equal(s.meals[1], 1);
  assert.equal(s.pending[1], 1);
  assert.equal(s.growth, 2);
});

test("a capped sale chooses whole items and preserves the rest for tomorrow", () => {
  const s = start();
  s.items[0] = 1;
  s.items[1] = 3;
  s.sold = limit - 45;
  assert.equal(sale(s).value, 45);
  act(s, "sell");
  assert.equal(worth(s), 35);
  assert.equal(s.sold, limit);
  assert.equal(act(s, "sell"), undefined);
  act(s, "next");
  act(s, "sell");
  assert.equal(s.wallet, 80);
  assert.equal(worth(s), 0);
});

test("weekly simulation follows daily rules including unlocks and sales", () => {
  const s = start(),
    manual = start();
  act(s, "week");
  for (let n = 0; n < 7; n++) {
    for (const a of ["next", "open", "click", "harvest", "tree"]) act(manual, a);
    for (const i of manual.owned) act(manual, "feed", i);
    act(manual, "collect");
    act(manual, "sell");
    unlock(manual);
  }
  assert.deepEqual(s, manual);
  assert.ok(s.badges.includes("week"));
  assert.ok(s.badges.includes("garden"));
  assert.equal(s.trees, 3);
  assert.ok(s.owned.includes(4));
});

test("land, storage, upgrades, all species and all achievements", () => {
  const s = start();
  act(s, "week");
  act(s, "week");
  assert.equal(act(s, "buy", "cow"), undefined);
  for (const p of shop) {
    assert.ok(act(s, "buy", p.id));
    assert.equal(act(s, "buy", p.id), undefined);
  }
  assert.equal(s.owned.length, animals.length);
  assert.equal(capacity(s), 24);
  act(s, "week");
  assert.equal(s.badges.length, 8);
  assert.ok(s.owned.every((i) => full(s, i)));
  assert.equal(s.wallet, s.earned - shop.reduce((n, p) => n + p.cost, 0));
  act(s, "next");
  act(s, "open");
  act(s, "harvest");
  for (const i of s.owned) act(s, "feed", i);
  assert.deepEqual(s.pending, [3, 4, 3, 3, 3, 3, 3]);
  assert.ok(Object.values(s.food).every((n) => n >= 0 && n <= capacity(s)));
});
