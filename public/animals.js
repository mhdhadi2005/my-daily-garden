(() => {
  const get = id => document.getElementById(id);
  const friends = [
    { name: "Pip", kind: "giraffe", stages: ["Calf", "Growing", "Tall", "Grown"] },
    { name: "Clover", kind: "sheep", stages: ["Lamb", "Growing", "Fluffy", "Grown"] }
  ];
  let day, harvested, meals, meadow;
  const bundles = () => harvested ? day * 2 - meals[0] - meals[1] : 0;
  const finished = () => meals.every(n => n === 3);
  const ready = () => harvested && !bundles();

  document.querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = Art.icon(el.dataset.icon, el.closest("header") ? 36 : 24);
  });
  get("butterfly").innerHTML = Art.badge("butterfly",42);
  get("trees").innerHTML = Art.icon("tree",90).repeat(3);

  const fallbackReward = document.createElement("div");
  fallbackReward.id = "fallback-reward";
  fallbackReward.innerHTML = Art.badge("butterfly",42).repeat(3);
  get("fallback").append(fallbackReward);

  const rows = friends.map(({name,kind}, i) => {
    const row = document.createElement("div");
    row.className = "friend";
    row.innerHTML = `<svg aria-hidden="true"><use href="#${kind}"/></svg>
      <div><b>${name}</b><p></p><div class="hearts"><span>♥</span><span>♥</span><span>♥</span></div></div>
      <button></button>`;
    row.querySelector("button").onclick = () => feed(i);
    get("friends").append(row);
    return row;
  });

  function draw(message, effect) {
    get("day").textContent = "Day " + day + " of 3";
    [...get("steps").children].forEach((node, i) => {
      node.className = i < day - 1 || (i === day - 1 && ready()) ? "done" : i === day - 1 ? "active" : "";
    });
    get("trees").style.filter = harvested ? "none" : "drop-shadow(0 0 9px #fff649)";
    get("stock").textContent = bundles() + (bundles() === 1 ? " bundle" : " bundles");
    get("news").textContent = message;
    get("guide").textContent = finished() ? "You raised both animals! Their meadow is now home to butterflies and wildflowers."
      : ready() ? "Both friends have eaten. Open the next sample newsletter to grow a fresh crop."
      : harvested ? "Each friend eats one bundle a day. Choose who gets the next meal."
      : day === 1 ? "Your first email grew fresh leaves. Harvest them to feed the animals you unlocked."
      : "Your newsletter grew two more bundles of leaves. Harvest them for today’s meals.";
    get("action").textContent = finished() ? "Play again" : ready() ? "Open next sample email"
      : harvested ? "Feed your friends below" : "Harvest 2 bundles";
    get("action").disabled = harvested && !ready();
    rows.forEach((row,i) => {
      const {name, kind, stages} = friends[i];
      const fed = meals[i] === day;
      row.querySelector("p").textContent = kind[0].toUpperCase() + kind.slice(1) + " · " + stages[meals[i]];
      row.querySelector(".hearts").setAttribute("aria-label", meals[i] + " of 3 meals");
      row.querySelectorAll(".hearts span").forEach((heart,k) => heart.classList.toggle("filled", k < meals[i]));
      const button = row.querySelector("button");
      button.disabled = fed || !harvested;
      button.textContent = fed ? "Fed ✓" : "Feed " + name;
      button.setAttribute("aria-label", fed ? name + " has eaten today" : "Feed " + name);
      get("fallback").querySelectorAll(":scope > svg")[i].style.transform = "scale(" + (.72 + meals[i]*.13) + ")";
    });
    get("goal").textContent = finished() ? "Unlocked! Both friends are fully grown." : "Feed both friends for 3 days to unlock.";
    fallbackReward.hidden = !finished();
    get("reward").classList.toggle("unlocked",finished());
    meadow?.update({meals:[...meals], harvested, complete:finished()},effect);
    if (effect !== undefined) {
      const pop = get("reaction");
      pop.textContent = typeof effect === "number" ? "♥" : effect === "harvest" ? "+2" : "✦";
      pop.style.left = (effect === 0 ? 30 : effect === 1 ? 70 : 50) + "%";
      pop.style.top = (effect === 0 ? 40 : effect === 1 ? 53 : 32) + "%";
      pop.classList.remove("pop");
      void pop.offsetWidth;
      pop.classList.add("pop");
    }
  }

  get("fallback").querySelectorAll(":scope > svg").forEach((icon,i) => {
    icon.onclick = () => feed(i);
  });
  get("trees").onclick = harvest;
  function restart() {
    day = 1;
    meals = [0,0];
    harvested = false;
    get("reaction").classList.remove("pop");
    draw("Your first harvest is ready");
  }
  function feed(i) {
    if (!bundles() || meals[i] === day) return;
    meals[i]++;
    draw(finished() ? "Butterfly garden unlocked!" : ready() ? "Two happy friends!" :
      friends[i].name + " grew a little taller!", i);
    if (ready()) get("action").focus({preventScroll:true});
    else rows[1-i].querySelector("button").focus({preventScroll:true});
  }
  function harvest() {
    if (harvested) return;
    harvested = true;
    draw("Two bundles for two friends", "harvest");
    rows[0].querySelector("button").focus({preventScroll:true});
  }
  get("action").onclick = () => {
    if (finished()) return restart();
    if (!harvested) return harvest();
    if (!ready()) return;
    day++;
    harvested = false;
    draw("New email, fresh leaves!", "email");
  };
  get("reset").onclick = restart;
  restart();

  // The illustrated version stays playable while 3D loads or if WebGL is unavailable.
  import("./forest3d/meadow.js").then(async ({createMeadow}) => {
    meadow = await createMeadow(get("scene"),feed,harvest);
    meadow.update({meals:[...meals], harvested, complete:finished()});
    get("fallback").hidden = true;
  }).catch(error => console.warn("Using illustrated animal meadow", error));
})();
