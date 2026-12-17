import {
  animals,
  shop,
  foods,
  start,
  total,
  worth,
  capacity,
  adult,
  full,
  has,
  unlock,
  achievements,
  limit,
  sale,
  lock,
  act,
} from "./economy.js";

const $ = (id) => document.getElementById(id);
const icon = (name, size = 22) => window.Art.icon(name, size);
const tabs = {
  forest: ["Forest", "tree"],
  animals: ["Animals", "sprout"],
  inventory: ["Inventory", "bag"],
  market: ["Market", "star"],
  rewards: ["Rewards", "trophy"],
};
const format = (n) => n.toLocaleString("en-US");
const key = "forest-friends-demo-v1";
let s = start(),
  tab = "forest",
  meadow,
  shopTab = "animals";
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.owned && saved.food) s = saved;
} catch {}
const dialog = document.querySelector("dialog");
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon, el.closest(".brand") ? 36 : 22)));
$("trees").innerHTML = icon("tree", 90).repeat(3);
document.querySelector("nav").innerHTML = Object.entries(tabs)
  .map(([id, [label, art]]) => `<button data-do="${id}">${icon(art)}${label}<span></span></button>`)
  .join("");

function button(action, text, style = "", disabled = false, arg = "") {
  return `<button data-do="${action}" data-arg="${arg}" class="${style}" ${disabled ? "disabled" : ""}>${text}</button>`;
}
function meter(n, max) {
  return `<div class="meter"><i style="width:${Math.min(100, (100 * n) / max)}%"></i></div>`;
}
function row(picture, title, detail, control = "") {
  return `<div class="row"><div class="pic" aria-hidden="true">${picture}</div><div class="info"><b>${title}</b><p>${detail}</p></div>${control}</div>`;
}
const heading = (name, info) => `<h1>${name}</h1><p class="guide">${info}</p>`;
const portrait = (i) =>
  i < 2 ? `<svg aria-hidden="true"><use href="#${i ? "sheep" : "giraffe"}"/></svg>` : animals[i].icon;
const hungry = () => s.owned.filter((i) => s.fed[i] !== s.day);
const nextFeed = () => hungry().find((i) => s.food[animals[i].food] > 0);
function forest() {
  const foodCount = total(Object.values(s.food));
  const pending = total(s.pending);
  const action = !s.opened
    ? ["open", "Open sample email"]
    : !s.harvested
      ? ["harvest", "Harvest food"]
      : s.growth >= 6
        ? ["tree", s.trees ? "Harvest tree" : "Harvest tree · Meet Basil"]
        : nextFeed() !== undefined
          ? ["animals", "Feed your animals"]
          : pending
            ? ["collect", "Collect produce"]
            : sale(s).value
              ? ["inventory", "Sell your produce"]
              : !s.clicked
                ? ["click", "Click sample link"]
                : ["market", "Explore the market"];
  return (
    heading("My forest", "Grow food, raise animals and sell produce.") +
    `<div class="tree-card"><div><b>${s.growth >= 6 ? "Ready to harvest" : "Growing tree"}</b>
       <strong>${Math.min(s.growth, 6)} / 6 growth</strong></div>${meter(s.growth, 6)}
       <p>${s.trees ? format(s.trees) + " harvested · Next harvest gives seeds" : "First tree unlocks Basil the goat"}</p></div>` +
    button(...action, "primary") +
    (action[0] === "open"
      ? ""
      : row(
          icon("mail", 25),
          "Daily email",
          "+2 growth · Fresh food",
          button("open", s.opened ? "Opened ✓" : "Open", "soft", s.opened),
        )) +
    (action[0] === "click"
      ? ""
      : row(
          icon("link", 25),
          "Email link",
          "+1 growth · Bonus food",
          button("click", s.clicked ? "Clicked ✓" : "Click link", "soft", !s.opened || s.clicked),
        )) +
    (action[0] === "harvest"
      ? ""
      : row(
          "🧺",
          "Food harvest",
          foodCount + " food in storage",
          button("harvest", s.harvested ? "Picked ✓" : "Harvest", "soft", !s.opened || s.harvested),
        )) +
    (s.growth >= 6 && action[0] !== "tree" ? button("tree", "Harvest mature tree", "wide") : "")
  );
}
function foodShelf() {
  return (
    '<div class="shelf">' +
    Object.entries(foods)
      .map(([name, emoji]) => `<div>${emoji} <b>${s.food[name]}</b><small>${name}</small></div>`)
      .join("") +
    "</div>"
  );
}
function animalPage() {
  const waiting = total(s.pending);
  const list = s.owned
    .map((i) => {
      const a = animals[i],
        fed = s.fed[i] === s.day,
        ok = s.food[a.food] > 0;
      const stage = full(s, i) ? "Adult" : s.meals[i] ? "Young" : "Baby";
      const hearts = Array.from({ length: adult(s) }, (_, k) => (k < s.meals[i] ? "♥" : "♡")).join("");
      return row(
        portrait(i),
        `${a.name} <em>${hearts}</em>`,
        `${stage} ${a.kind.toLowerCase()} · ${a.food}<br>${a.product} ${a.item} · ${a.price} pts${s.pending[i] ? " · " + s.pending[i] + " ready" : ""}`,
        button("feed", fed ? "Fed ✓" : ok ? "Feed" : "No " + a.food.toLowerCase(), "feed", fed || !ok, i),
      );
    })
    .join("");
  const cta = waiting
    ? button("collect", "Collect produce (" + waiting + ")", "primary")
    : nextFeed() !== undefined
      ? button("all", "Feed all available", "soft wide")
      : hungry().length && !s.harvested
        ? button("forest", "Grow more food", "primary")
        : !s.clicked && s.opened && hungry().length
          ? button("click", "Click link for more food", "primary")
          : worth(s)
            ? button("inventory", "View inventory", "primary")
            : button("market", "Meet more animals", "soft wide");
  return (
    heading(
      "My animals",
      s.streak >= 3 ? "Streak active · +1 product per meal." : "One meal a day. Adults produce more.",
    ) +
    foodShelf() +
    cta +
    '<div class="list">' +
    list +
    "</div>"
  );
}
function inventory() {
  const offer = sale(s).value;
  const goods = s.items
    .map((qty, i) => {
      const a = animals[i],
        amount = sale(s, i).value;
      return qty
        ? row(
            a.product,
            a.item + " × " + qty,
            a.price + " pts each",
            button("sell", amount ? "Sell · " + amount : "At limit", "", !amount, i),
          )
        : "";
    })
    .join("");
  return (
    heading("Inventory", `Food storage · ${capacity(s)} per type`) +
    foodShelf() +
    `<div class="section"><b>Produce · ${format(worth(s))} pts</b><small>${s.sold}/${limit} sold today</small></div>` +
    (total(s.pending) ? button("collect", "Collect " + total(s.pending) + " more", "soft wide") : "") +
    (goods
      ? `<div class="list">${goods}</div>` +
        button(
          "sell",
          offer
            ? (offer < worth(s) ? "Sell up to limit" : "Sell all") + " · " + offer + " pts"
            : "Daily limit reached",
          "primary",
          !offer,
        ) +
        '<p class="note">Unsold goods carry over to tomorrow.</p>'
      : row("🧺", "No produce stored", "Feed friends to earn goods.", button("animals", "Animals", "soft"))) +
    button("market", "Visit marketplace →", "wide soft")
  );
}
function market() {
  const list = shop
    .filter((p) => (shopTab === "animals" ? p.animal !== undefined : p.animal === undefined))
    .map((p) => {
      const blocked = lock(s, p.id);
      return row(
        p.icon,
        p.title,
        p.detail + (blocked && blocked !== "Owned" ? " · " + blocked : ""),
        button(
          "buy",
          blocked === "Owned" ? "Owned ✓" : (blocked ? "" : "Buy · ") + p.cost + " pts",
          "",
          !!blocked || s.wallet < p.cost,
          p.id,
        ),
      );
    })
    .join("");
  return (
    heading("Marketplace", format(s.wallet) + " points to spend · Earn more by selling produce.") +
    '<div class="switch">' +
    ["animals", "upgrades"]
      .map((id) =>
        button("shop", id === "animals" ? "Livestock" : "Upgrades", shopTab === id ? "" : "soft", false, id),
      )
      .join("") +
    "</div>" +
    '<div class="list">' +
    list +
    (shopTab === "animals"
      ? row("🐐", "Goat", "First tree harvest", s.trees ? "✓" : button("forest", "Forest", "soft"))
      : "") +
    "</div>" +
    button(
      "inventory",
      worth(s) ? "View produce · " + format(worth(s)) + " pts" : "View inventory",
      "wide soft",
    )
  );
}
function rewards() {
  return (
    heading(
      "Achievements",
      s.badges.length + " of " + achievements.length + " unlocked · " + format(s.earned) + " pts earned",
    ) +
    meter(s.badges.length, achievements.length) +
    '<div class="list">' +
    achievements
      .map(([id, name, detail, pic]) =>
        row(
          pic,
          name,
          detail,
          s.badges.includes(id) ? '<strong class="check">✓</strong>' : "<small>Locked</small>",
        ),
      )
      .join("") +
    "</div>"
  );
}

function sceneState() {
  return {
    ...s,
    complete: s.badges.includes("garden"),
    harvested: s.harvested || !s.opened,
    sizes: s.meals.map((n) => Math.min(1, n / adult(s))),
  };
}
function paint(message, effect) {
  const current = $("view").querySelector(".list");
  const pos = current?.scrollTop || 0;
  const focused = document.activeElement;
  $("day").textContent = "Day " + s.day;
  $("streak").textContent = s.streak ? s.streak + "-day streak" : "Start a streak";
  $("balance").textContent = format(s.wallet);
  $("news").textContent = message;
  document.querySelectorAll("nav button").forEach((b) => {
    const id = b.dataset.do;
    b.setAttribute("aria-pressed", id === tab);
    b.querySelector("span").hidden = !(
      (id === "inventory" && worth(s)) ||
      (id === "animals" && total(s.pending)) ||
      (id === "forest" && s.growth >= 6)
    );
  });
  $("view").innerHTML = { forest, animals: animalPage, inventory, market, rewards }[tab]();
  if ($("view").dataset.tab === tab) {
    const list = $("view").querySelector(".list");
    if (list) list.scrollTop = pos;
  }
  $("view").dataset.tab = tab;
  if (focused && !focused.isConnected) {
    const replacement = [...$("view").querySelectorAll("button:enabled")].find(
      (b) => b.dataset.do === focused.dataset.do && b.dataset.arg === focused.dataset.arg,
    );
    (
      replacement ||
      $("view").querySelector("button:enabled") ||
      document.querySelector("nav [aria-pressed=true]")
    ).focus({ preventScroll: true });
  }
  for (const b of $("view").querySelectorAll("button[data-arg]")) {
    const { do: key, arg } = b.dataset;
    if (key === "feed")
      b.setAttribute(
        "aria-label",
        b.disabled ? animals[arg].name + " · " + b.textContent : "Feed " + animals[arg].name,
      );
    if (key === "buy")
      b.setAttribute("aria-label", shop.find((p) => p.id === arg).title + " · " + b.textContent);
    if (key === "sell" && arg) b.setAttribute("aria-label", animals[arg].item + " · " + b.textContent);
  }
  const state = sceneState();
  $("trees").style.filter = state.harvested ? "none" : "drop-shadow(0 0 9px #fff649)";
  $("fallback")
    .querySelectorAll(":scope > svg")
    .forEach((el, i) => (el.style.transform = "scale(" + (0.72 + state.sizes[i] * 0.4) + ")"));
  $("extras").textContent =
    s.owned
      .slice(2)
      .map((i) => animals[i].icon)
      .join(" ") + (state.complete ? " 🦋" : "");
  meadow?.update(state, effect);
  if (effect !== undefined) {
    const pop = $("reaction");
    pop.textContent =
      effect === "open"
        ? "+2"
        : effect === "click"
          ? "+1"
          : effect === "sell"
            ? "★"
            : effect === "harvest"
              ? "🌿"
              : "♥";
    pop.style.left = (effect === 0 ? 30 : effect === 1 ? 70 : 50) + "%";
    pop.style.top = "43%";
    pop.classList.remove("pop");
    void pop.offsetWidth;
    pop.classList.add("pop");
  }
}
function run(action, arg) {
  if (action === "reset" || action === "week") {
    const reset = action === "reset";
    $("question").textContent = reset ? "Restart this demo?" : "Simulate one week?";
    $("explain").textContent = reset
      ? "Clear this browser’s demo progress and return to day one."
      : "Advance seven days. Each day opens an email, clicks a link, harvests, feeds your animals and sells produce. No points are spent.";
    $("confirm").textContent = reset ? "Restart" : "Run week";
    dialog.returnValue = "";
    dialog.onclose = () => {
      if (dialog.returnValue === "ok") run(reset ? "restart" : "advance");
    };
    dialog.showModal();
    return;
  }
  if (Object.hasOwn(tabs, action)) {
    tab = action;
    paint(tabs[tab][0] + " · Day " + s.day);
    return;
  }
  if (action === "shop") {
    shopTab = arg;
    paint("Choose an upgrade or a new friend");
    return;
  }
  let message, effect;
  if (action === "restart") {
    s = start();
    tab = "forest";
    shopTab = "animals";
    message = "A new email is here";
  } else if (action === "all") {
    let count = 0;
    for (const i of s.owned) if (act(s, "feed", i)) count++;
    message = count + " friends fed";
    effect = "all";
  } else {
    if (action === "advance") action = "week";
    message = act(s, action, arg);
    if (!message) {
      if (action === "feed") {
        tab = "animals";
        paint(
          s.fed[arg] === s.day
            ? "Already fed today"
            : "Harvest " + animals[arg].food.toLowerCase() + " first",
        );
      } else if (action === "harvest") {
        tab = "forest";
        paint(!s.opened ? "Open today's sample email" : "Food already harvested");
      }
      return;
    }
    if (["next", "week"].includes(action)) tab = "forest";
    if (action === "feed") tab = "animals";
    if (action === "collect") tab = "inventory";
    if (action === "buy" && shop.find((p) => p.id === arg).animal !== undefined) tab = "animals";
    if (action !== "next") effect = action === "feed" ? arg : action;
  }
  const added = unlock(s);
  if (added.includes("Butterfly garden")) message = "Butterfly garden unlocked!";
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    $("foot").textContent = "Demo only · Progress lasts until refresh";
  }
  paint(message, effect);
  if (["week", "next", "buy", "restart"].includes(action)) window.scrollTo({ top: 0, behavior: "instant" });
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-do]");
  if (!b || b.disabled) return;
  const arg = b.dataset.arg;
  run(b.dataset.do, !arg ? undefined : /^\d+$/.test(arg) ? Number(arg) : arg);
});
function harvest() {
  run(s.growth >= 6 ? "tree" : "harvest");
}
function feed(i) {
  run("feed", i);
}
$("trees").onclick = harvest;
$("fallback")
  .querySelectorAll(":scope > svg")
  .forEach((el, i) => (el.onclick = () => feed(i)));
paint(s.opened ? "Welcome back to your forest" : "A new email is here");
import("./forest3d/meadow.js")
  .then(async ({ createMeadow }) => {
    meadow = await createMeadow($("scene"), feed, harvest);
    meadow.update(sceneState());
    $("fallback").hidden = true;
  })
  .catch((error) => console.warn("Using illustrated animal meadow", error));
