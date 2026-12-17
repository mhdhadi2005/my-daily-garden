// Local, accelerated demo. No subscriber data or production point balances.
export const animals = [
  ["Pip", "Giraffe", "Leaves", "Rare seeds", 35, "🦒", "🌰"],
  ["Clover", "Sheep", "Grass", "Wool", 15, "🐑", "🧶"],
  ["Sunny", "Chicken", "Seeds", "Eggs", 10, "🐔", "🥚"],
  ["Honey", "Bees", "Flowers", "Honey", 25, "🐝", "🍯"],
  ["Basil", "Goat", "Leaves", "Goat cheese", 30, "🐐", "🧀"],
  ["Maple", "Cow", "Grass", "Milk", 20, "🐄", "🥛"],
  ["Peach", "Alpaca", "Grass", "Luxury fleece", 40, "🦙", "🧣"],
].map(([name, kind, food, item, price, icon, product]) => ({ name, kind, food, item, price, icon, product }));

export const shop = [
  ["chick", 45, "Chicken", "Seeds → eggs", "🐔", 2],
  ["hive", 85, "Bee colony", "Flowers → honey", "🐝", 3],
  ["field", 110, "Extra meadow", "Room for cows & alpacas · +1 grass", "🌱"],
  ["cow", 125, "Cow", "Grass → milk", "🐄", 5],
  ["alpaca", 175, "Alpaca", "Grass → luxury fleece", "🦙", 6],
  ["bridge", 50, "Wooden bridge", "Cross the pond", "🪵"],
  ["shelter", 75, "Animal shelter", "Grow up in two meals", "🏡"],
  ["store", 90, "Feed silo", "Store 24 of each food", "🌾"],
  ["pond", 95, "Lily pond", "Water flowers · +1 flower", "🪷"],
  ["lantern", 60, "Fairy lanterns", "Light the meadow", "🏮"],
  ["barn", 160, "Red barn", "+1 wool per adult sheep meal", "🚜"],
  ["gold", 200, "Golden tree seed", "Golden canopy · +1 of each food", "🌳"],
].map(([id, cost, title, detail, icon, animal]) => ({ id, cost, title, detail, icon, animal }));

export const foods = { Leaves: "🍃", Grass: "🌿", Seeds: "🌱", Flowers: "🌸" };
export const limit = 240;
const zeros = () => animals.map(() => 0);
export function start() {
  return {
    day: 1,
    streak: 0,
    opened: false,
    clicked: false,
    harvested: false,
    growth: 0,
    trees: 0,
    wallet: 0,
    earned: 0,
    sold: 0,
    owned: [0, 1],
    bought: [],
    meals: zeros(),
    fed: zeros(),
    pending: zeros(),
    items: zeros(),
    food: { Leaves: 0, Grass: 0, Seeds: 0, Flowers: 0 },
    badges: [],
  };
}
export const has = (s, key) => s.bought.includes(key);
export const capacity = (s) => (has(s, "store") ? 24 : 8);
export const adult = (s) => (has(s, "shelter") ? 2 : 3);
export const full = (s, i) => s.meals[i] >= adult(s);
export const total = (list) => list.reduce((a, b) => a + b, 0);
export const worth = (s) => total(s.items.map((n, i) => n * animals[i].price));
export const crop = (s) => ({
  Leaves: 2,
  Grass: 2 + Number(has(s, "field")),
  Seeds: 1,
  Flowers: 1 + Number(has(s, "pond")),
});
export const achievements = [
  ["meal", "First meal", "Feed a friend", "♥", (s) => total(s.meals) > 0],
  ["sale", "Market day", "Sell your first product", "🪙", (s) => s.earned > 0],
  ["goat", "Meet Basil", "Harvest your first tree to unlock a goat", "🐐", (s) => s.trees > 0],
  ["garden", "Butterfly garden", "Raise Pip and Clover to adulthood", "🦋", (s) => full(s, 0) && full(s, 1)],
  ["bonus", "Extra produce", "Open 3 days in a row for +1 per meal", "🔥", (s) => s.streak >= 3],
  ["alpaca", "Alpaca licence", "Harvest 2 trees to unlock alpacas", "🦙", (s) => s.trees >= 2],
  ["week", "Rainbow arch", "Reach a 7-day email streak", "🌈", (s) => s.streak >= 7],
  ["friends", "Full meadow", "Welcome all seven animals", "🏆", (s) => s.owned.length === animals.length],
];
export function unlock(s) {
  const added = [];
  for (const [id, name, , , test] of achievements) {
    if (test(s) && !s.badges.includes(id)) {
      s.badges.push(id);
      added.push(name);
    }
  }
  return added;
}
export function lock(s, id) {
  if (has(s, id)) return "Owned";
  if (["cow", "alpaca"].includes(id) && !has(s, "field")) return "Needs meadow";
  if (id === "alpaca" && s.trees < 2) return "Harvest 2 trees";
  return "";
}
function add(s, amounts, bonus = 0) {
  let count = 0;
  for (const [food, n] of Object.entries(amounts)) {
    const amount = Math.min(n + bonus, capacity(s) - s.food[food]);
    count += amount;
    s.food[food] += amount;
  }
  return count;
}
export function sale(s, choice) {
  // Sell whole units only. Anything above today's limit stays in inventory.
  const remaining = limit - s.sold;
  const options = new Map([[0, zeros()]]);
  for (const [i, item] of animals.entries()) {
    if (choice !== undefined && choice !== i) continue;
    // Bounded change-making. A high-value item may leave a gap that two smaller sales fill.
    for (const [value, counts] of [...options]) {
      for (let n = 1; n <= s.items[i] && value + n * item.price <= remaining; n++) {
        const amount = value + n * item.price;
        if (options.has(amount)) continue;
        const nextCounts = counts.slice();
        nextCounts[i] = n;
        options.set(amount, nextCounts);
      }
    }
  }
  const value = Math.max(...options.keys());
  return { units: options.get(value), value };
}
function next(s) {
  if (!s.opened) s.streak = 0;
  s.day++;
  s.sold = 0;
  s.opened = s.clicked = s.harvested = false;
}
export function act(s, key, arg) {
  switch (key) {
    case "open":
      if (s.opened) return;
      s.opened = true;
      s.streak++;
      s.growth += 2;
      return s.streak === 3 ? "Streak bonus! +1 per meal" : "Email opened · +2 growth";
    case "click":
      if (!s.opened || s.clicked) return;
      s.clicked = true;
      s.growth++;
      return "Link clicked · +1 growth · +" + add(s, { Leaves: 1, Grass: 1, Seeds: 1, Flowers: 1 }) + " food";
    case "harvest":
      if (!s.opened || s.harvested) return;
      s.harvested = true;
      return "Harvested " + add(s, crop(s), Number(has(s, "gold"))) + " food";
    case "tree":
      if (s.growth < 6) return;
      s.trees++;
      s.growth -= 6;
      if (s.trees === 1) {
        s.owned.push(4);
        return "Basil the goat joined your forest!";
      }
      add(s, { Seeds: 3 });
      return s.trees === 2 ? "Alpacas unlocked in the market!" : "New tree · Seeds restocked";
    case "feed": {
      if (!s.owned.includes(arg) || s.fed[arg] === s.day) return;
      const a = animals[arg];
      if (!s.food[a.food]) return;
      s.food[a.food]--;
      s.fed[arg] = s.day;
      s.meals[arg]++;
      const amount =
        1 +
        Number(full(s, arg)) +
        Number(s.streak >= 3) +
        Number(arg === 1 && full(s, arg) && has(s, "barn"));
      s.pending[arg] += amount;
      return a.name + " · +" + amount + " " + a.item.toLowerCase();
    }
    case "collect": {
      const count = total(s.pending);
      if (!count) return;
      s.items = s.items.map((n, i) => n + s.pending[i]);
      s.pending = zeros();
      return "Collected " + count + " · Ready to sell";
    }
    case "sell": {
      const { units, value } = sale(s, arg);
      if (!value) return;
      s.items = s.items.map((n, i) => n - units[i]);
      s.sold += value;
      s.wallet += value;
      s.earned += value;
      return "Sold " + total(units) + " · +" + value + " market points";
    }
    case "buy": {
      const item = shop.find((o) => o.id === arg);
      if (!item || lock(s, arg) || s.wallet < item.cost) return;
      s.wallet -= item.cost;
      s.bought.push(arg);
      if (item.animal !== undefined) s.owned.push(item.animal);
      return item.title + " · Added to your forest";
    }
    case "next":
      next(s);
      return "Day " + s.day + " · A new email is here";
    case "week": {
      const before = s.wallet;
      for (let n = 0; n < 7; n++) {
        next(s);
        for (const action of ["open", "click", "harvest"]) act(s, action);
        if (s.growth >= 6) act(s, "tree");
        for (const i of s.owned) act(s, "feed", i);
        act(s, "collect");
        act(s, "sell");
        unlock(s);
      }
      return "7 days · +" + (s.wallet - before) + " market points";
    }
  }
}
