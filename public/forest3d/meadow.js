import * as T from "three";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";
import { harvestModel } from "./gifts.js";

const gold = 0xffb733,
  brown = 0x8e4522,
  dark = 0x382521,
  ivory = 0xfff9e6;
const sphere = new T.SphereGeometry(1, 14, 10);
const palette = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  const part = new T.Group();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}
function oval(parent, color, x, y, z, w, h = w, d = w, tilt = 0) {
  if (!palette.has(color))
    palette.set(color, new T.MeshStandardMaterial({ color, roughness: 0.93, flatShading: true }));
  const part = new T.Mesh(sphere, palette.get(color));
  part.position.set(x, y, z);
  part.scale.set(w, h, d);
  part.rotation.z = tilt;
  parent.add(part);
  return part;
}
const sides = [-1, 1];
function leaves(parent, x, y, z) {
  const bunch = group(parent, x, y, z);
  oval(bunch, 0x417825, 0, -0.095, 0, 0.027, 0.159, 0.025);
  oval(bunch, 0xd0f548, 0, 0.125, 0, 0.113, 0.219, 0.061);
  for (const side of sides) {
    oval(
      bunch,
      side === 1 ? 0x90e433 : 0xc2f265,
      side * 0.14,
      0.043,
      0.044,
      0.105,
      0.215,
      0.073,
      -side * 0.84,
    );
  }
  oval(bunch, 0xffae10, 0, -0.093, 0.072, 0.129, 0.079, 0.059);
  oval(bunch, 0xffec97, 0, -0.092, 0.13, 0.039, 0.04, 0.021);
  return bunch;
}

function makeFriend(parent, tall) {
  const root = group(parent);
  const body = group(root);
  const coat = tall ? gold : ivory;
  const fur = tall ? gold : 0x61433c;
  for (const side of sides) {
    for (const back of sides) {
      const x = side * 0.235,
        z = back * 0.29;
      oval(body, fur, x, 0.36, z, 0.094, 0.35, 0.099);
      oval(body, dark, x, 0.092, z, 0.104, 0.092, 0.113);
    }
  }
  oval(body, coat, 0, 0.69, 0, 0.403, 0.366, 0.57);
  const head = group(body, 0, tall ? 1.85 : 0.99, tall ? 0.43 : 0.48);
  if (tall) {
    oval(body, gold, 0, 1.25, 0.285, 0.183, 0.7, 0.19).rotation.x = 0.19;
    for (let i = 0; i < 5; i++) {
      oval(body, brown, 0, 1.03 + i * 0.14, 0.052 + i * 0.03, 0.09, 0.112, 0.091);
      oval(body, brown, i % 2 ? 0.078 : -0.078, 1.045 + i * 0.146, 0.425 + i * 0.029, 0.078, 0.069, 0.042);
    }
    for (const s of sides) {
      for (const [x, y, z] of [
        [0.391, 0.71, 0.05],
        [0.323, 0.86, -0.17],
        [0.303, 0.58, 0.28],
        [0.295, 0.65, -0.36],
      ]) {
        oval(body, brown, s * x, y, z, 0.055, 0.084, 0.092);
      }
      oval(head, brown, s * 0.136, 0.347, 0, 0.041, 0.17, 0.04, -s * 0.16);
      oval(head, brown, s * 0.16, 0.49, 0, 0.07);
    }
  } else {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      oval(body, ivory, 0.327 * Math.cos(a), 0.765, 0.419 * Math.sin(a), 0.193, 0.235, 0.203);
      oval(body, ivory, 0.22 * Math.cos(a), 0.96, 0.29 * Math.sin(a), 0.209);
    }
    oval(body, ivory, 0, 1.01, 0, 0.295, 0.214, 0.337);
  }
  oval(head, fur, 0, 0, 0, 0.345, 0.356, 0.321);
  for (const s of sides) {
    oval(head, fur, s * 0.354, 0.165, 0, 0.178, 0.086, 0.094, s * (tall ? 0.55 : -0.46));
    oval(head, 0xe89970, s * 0.39, 0.171, 0.069, 0.103, 0.047, 0.033, s * (tall ? 0.55 : -0.46));
    oval(head, dark, s * 0.151, 0.055, 0.282, 0.062, 0.079, 0.049);
    oval(head, 0xffffff, s * 0.151 - 0.015, 0.083, 0.32, 0.021);
    oval(head, 0xf78d70, s * 0.229, -0.054, 0.234, 0.063, 0.031, 0.033);
    if (!tall) oval(head, ivory, s * 0.173, 0.277, 0.084, 0.157);
  }
  if (!tall) oval(head, ivory, 0, 0.31, 0.109, 0.181);
  else oval(head, brown, 0, 0.252, 0.221, 0.091, 0.072, 0.037);
  oval(head, tall ? 0xffdc90 : 0x8c6357, 0, -0.132, 0.247, 0.244, 0.165, 0.185);
  for (const s of sides) oval(head, dark, s * 0.087, -0.09, 0.415, 0.028, 0.022, 0.021);
  oval(head, dark, 0, -0.191, 0.42, 0.051, 0.014, 0.009);
  const tail = group(body, 0, 0.77, -0.488);
  oval(tail, coat, 0, 0, -0.116, 0.067, 0.071, 0.202);
  oval(tail, tall ? brown : ivory, 0, 0.014, -0.292, 0.092, 0.102, 0.099);
  root.rotation.y = tall ? 0.58 : -0.6;
  head.rotation.x = -0.18;
  const snack = leaves(head, 0, -0.195, 0.454);
  snack.rotation.x = Math.PI * 0.42;
  snack.visible = false;
  return { root, body, head, tail, snack, size: 1, goal: 1, fedAt: -10000 };
}

// New arrivals share the same feeding pose and growth animation as Pip and Clover.
function arrival(parent, i) {
  const root = group(parent),
    body = group(root);
  const winged = i === 3,
    bird = i === 2;
  const fur = [0, 0, ivory, gold, 0xce9158, ivory, 0xffd8a2][i];
  const accent = i === 5 ? dark : brown;
  const high = i === 6 ? 1.57 : 1.08;
  const head = group(body, 0, winged ? 0.73 : high, 0.46);
  const tail = group(body, 0, 0.8, -0.48);
  oval(body, fur, 0, 0.72, 0, 0.41, 0.42, 0.58);
  if (winged) {
    for (const z of [-0.25, 0.09]) oval(body, dark, 0, 0.72, z, 0.424, 0.434, 0.103);
    oval(head, gold, 0, 0, 0, 0.35);
  } else {
    for (const s of sides)
      for (const z of bird ? [0] : [-0.27, 0.27]) {
        oval(body, bird ? gold : fur, s * 0.22, 0.31, z, 0.097, 0.32, 0.1);
        oval(body, bird ? gold : accent, s * 0.22, 0.064, z, 0.11, 0.07, 0.13);
      }
    oval(body, fur, 0, (high + 0.7) / 2, 0.28, 0.21, (high - 0.7) / 2 + 0.19, 0.21);
    oval(head, fur, 0, 0, 0, 0.37, 0.36, 0.345);
    oval(tail, accent, 0, 0, 0, 0.08, 0.081, 0.217);
  }
  for (const s of sides) {
    oval(head, dark, s * 0.155, 0.066, 0.307, 0.054, 0.065, 0.048);
    oval(head, ivory, s * 0.145, 0.09, 0.344, 0.017);
    if (winged || bird) {
      oval(
        body,
        winged ? 0xcaf4fb : 0xf2c481,
        s * 0.406,
        winged ? 1.052 : 0.735,
        0,
        0.15,
        0.275,
        0.32,
        -s * 0.8,
      );
      if (winged) oval(head, dark, s * 0.12, 0.34, 0.04, 0.027, 0.153, 0.026, -s * 0.35);
    } else {
      oval(head, accent, s * 0.37, 0.146, 0, 0.192, 0.075, 0.075, s * 0.36);
      if (i === 6) oval(head, fur, s * 0.163, 0.36, 0, 0.075, 0.199, 0.065, -s * 0.22);
      else oval(head, 0xa37543, s * 0.2, 0.339, -0.076, 0.052, 0.149, 0.058, -s * 0.37);
      if (i === 5) oval(body, dark, s * 0.325, 0.82, 0.08, 0.114, 0.22, 0.186);
      if (i === 6) oval(head, ivory, s * 0.1, 0.276, 0.123, 0.165);
    }
  }
  if (bird) {
    oval(head, 0xff9827, 0, -0.05, 0.365, 0.122, 0.073, 0.145);
    for (let n = -1; n <= 1; n++) oval(head, 0xe74321, n * 0.098, 0.348, 0, 0.085, 0.12, 0.077);
  } else if (!winged) {
    oval(head, i === 5 ? 0xf5a58c : 0xffe4b8, 0, -0.102, 0.291, 0.209, 0.137, 0.125);
    for (const s of sides) oval(head, dark, s * 0.073, -0.071, 0.403, 0.022);
    if (i === 4) oval(head, ivory, 0, -0.327, 0.233, 0.1, 0.161, 0.072);
  }
  const snack = leaves(head, 0, -0.155, 0.45);
  snack.rotation.x = 1.25;
  root.rotation.y = i === 2 || i === 5 ? 0.52 : -0.61;
  return { root, body, head, tail, snack, size: 1, goal: 1, fedAt: -10000 };
}

function building(base, silo = false) {
  const cube = (color, x, y, z, w, h, d, a = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }));
    m.position.set(x, y, z);
    m.rotation.z = a;
    base.add(m);
  };
  if (silo) {
    oval(base, 0xf6d28d, 0, 0.455, 0, 0.297, 0.62, 0.297);
    oval(base, 0xab482b, 0, 0.903, 0, 0.346, 0.179, 0.346);
    return;
  }
  cube(0xb93720, 0, 0.375, 0, 1, 0.75, 0.81);
  cube(0x61321d, 0, 0.26, 0.41, 0.43, 0.52, 0.028);
  for (const s of sides) {
    cube(0xffedc3, 0, 0.24, 0.43, 0.045, 0.58, 0.03, s * 0.75);
    cube(0x365567, s * 0.293, 0.875, 0, 0.743, 0.115, 1.01, -s * 0.5);
  }
  cube(0xb93720, 0, 0.818, 0, 0.55, 0.235, 0.808);
  oval(base, 0xffeb94, 0, 0.755, 0.41, 0.105, 0.105, 0.027);
}

export async function createMeadow(host, feed, harvest) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const { scene: kit } = await new GLTFLoader().loadAsync(
    new URL("./tree-reference.glb", import.meta.url).href,
  );
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
  const sun = new T.DirectionalLight(0xfff1d4, 2.25);
  sun.position.set(-5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.1, far: 30 });
  sun.shadow.normalBias = 0.017;
  scene.add(new T.HemisphereLight(0xfff9ef, 0xcdd4b9, 2.25), sun);
  const model = (name, x, z) => {
    const mesh = kit.getObjectByName(name).clone();
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    return mesh;
  };
  const trees = [],
    crop = group(scene),
    flowers = group(scene);
  const pool = model("TILE_pond", 0, 2.6);
  const bridge = pool.getObjectByName("TILE_pond_bridge");
  const props = {};
  function place(key, x, z, type) {
    const base = group(scene, x, 0.2, z);
    if (type) base.add(harvestModel(type, {}));
    (props[key] ??= []).push(base);
    return base;
  }
  for (const s of sides) {
    const land = model("TILE_grass0", s * 4.5, 0);
    (props.field ??= []).push(land);
    place("lantern", s * 2.86, 2.04, "fairy_lantern");
    place("pond", s * 0.65, 2.88, "lily_pond").scale.setScalar(0.78);
  }
  place("shelter", -2.95, -0.98, "gnome_house").scale.setScalar(1.6);
  building(place("barn", 2.97, -0.87));
  building(place("store", 0.86, 0.13), true);
  place("week", 0, 3.06, "rainbow_arch").scale.setScalar(1.33);
  for (const s of sides) {
    const tile = model("TILE_grass0", 2.25 * s, 1.3);
    for (const c of tile.children) if (c.name.endsWith("_decor")) c.visible = false;
    for (let i = 0; i < 3; i++) {
      const bed = harvestModel("wildflowers", {});
      bed.scale.setScalar(0.55 + i * 0.085);
      bed.position.set(s * (1.47 + i * 0.615), 0.2, 1.85 + 0.23 * Math.sin((i * Math.PI) / 2));
      flowers.add(bed);
    }
    const caps = harvestModel("mushroom_ring", {});
    caps.position.set(3.06 * s, 0.2, 1.18);
    caps.scale.setScalar(0.54);
    scene.add(caps);
  }
  for (const [i, x, z] of [
    [1, -2.25, -1.3],
    [2, 2.25, -1.3],
    [3, 0, 0],
  ]) {
    model("TILE_grass" + i, x, z);
    const tree = model(["", "TREE_P1", "TREE_R0", "TREE_R2"][i], x, z);
    tree.scale.setScalar(i === 3 ? 1.25 : 1.12);
    tree.userData.action = harvest;
    trees.push(tree);
    if (i !== 3) {
      const height = new T.Box3().setFromObject(tree).max.y;
      const bunch = leaves(crop, x, height - (i === 1 ? 1.28 : 0.82), z + (i === 1 ? 0.73 : 1.025));
      bunch.rotation.x = -0.37;
      bunch.userData.action = harvest;
    }
  }

  const friends = sides.map((s, i) => {
    const base = group(scene, s * 2.08, 0.2, 1.39);
    base.userData.action = () => feed(i);
    return makeFriend(base, i === 0);
  });
  const originalColors = new Map();
  trees[2].traverse((obj) => {
    if (!obj.isMesh) return;
    const copy = (mat) => {
      if (mat.name !== "Ball_B") return mat;
      const fresh = mat.clone();
      originalColors.set(fresh, fresh.color.clone());
      return fresh;
    };
    obj.material = Array.isArray(obj.material) ? obj.material.map(copy) : copy(obj.material);
  });
  const spots = [
    [-1.34, 2],
    [1.24, 0.28],
    [1.19, 1.92],
    [-4.55, 0.05],
    [4.52, 0.05],
  ];
  spots.forEach(([x, z], k) => {
    const i = k + 2;
    const base = group(scene, x, 0.2, z);
    base.userData.action = () => feed(i);
    friends.push(arrival(base, i));
  });
  const butterflies = [0xff9c23, 0x52b6ea, 0xef638c, 0xffca32, 0xba8ae9, 0xe75e32].map((color) => {
    const root = group(flowers);
    const wings = sides.map((s) => {
      const wing = group(root);
      oval(wing, color, s * 0.082, 0.042, 0, 0.083, 0.104, 0.025, -s * 0.58);
      oval(wing, color, s * 0.064, -0.058, 0, 0.061, 0.054, 0.022);
      oval(wing, ivory, s * 0.108, 0.067, 0.02, 0.021);
      return wing;
    });
    oval(root, dark, 0, 0, 0, 0.019, 0.083, 0.02);
    return { root, wings };
  });
  scene.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  camera.position.set(0, 7.5, 14);
  camera.lookAt(0, 1, 0);
  let expanded = false;
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const half = Math.max(expanded ? 6.27 : 4, (2.73 * w) / h);
    Object.assign(camera, { left: -half, right: half, top: (half * h) / w, bottom: (-half * h) / w });
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  }

  const canvas = renderer.domElement;
  host.append(canvas);
  canvas.setAttribute("aria-hidden", "true");
  const ray = new T.Raycaster();
  function pick(event) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((event.clientX - r.left) * 2) / r.width - 1,
        1 - ((event.clientY - r.top) * 2) / r.height,
      ),
      camera,
    );
    for (const hit of ray.intersectObjects(
      [
        ...trees,
        ...friends.filter((f) => f.root.parent.visible).map((f) => f.root.parent),
        ...(crop.visible ? [crop] : []),
      ],
      true,
    )) {
      for (let p = hit.object; p; p = p.parent) if (p.userData.action) return p.userData.action;
    }
  }
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") canvas.style.cursor = pick(e) ? "pointer" : "";
  });
  canvas.addEventListener("click", (e) => pick(e)?.());

  let last = 0,
    treeAt = -10000;
  function frame(now) {
    if (!reduce && (document.hidden || now - last < 32)) return;
    last = now;
    const t = reduce ? 0 : now * 0.001;
    const shake = Math.min(1, (now - treeAt) / 730);
    trees.forEach((tree, i) => {
      tree.rotation.z = reduce
        ? 0
        : 0.017 * Math.sin(t + i) + 0.085 * Math.sin(4 * Math.PI * shake) * (1 - shake);
    });
    friends.forEach((f, i) => {
      if (!f.root.parent.visible) return;
      if (i === 3) {
        f.root.position.y = 1.05 + 0.18 * Math.sin(3 * t);
        f.root.position.x = 0.23 * Math.cos(2 * t);
      }
      const bite = reduce ? 0 : Math.sin(Math.PI * T.MathUtils.clamp((now - f.fedAt) / 870, 0, 1));
      f.size = reduce ? f.goal : T.MathUtils.lerp(f.size, f.goal, 0.12);
      f.root.scale.setScalar(f.size);
      f.body.scale.y = 1 + 0.014 * Math.sin(2 * t + i);
      f.body.position.y = 0.095 * bite;
      const chew = (now - f.fedAt) / 1100;
      f.snack.visible = !reduce && chew >= 0 && chew < 1;
      if (f.snack.visible) {
        f.snack.scale.setScalar(0.91 * (1 - chew * chew));
        f.snack.rotation.y = 0.32 * Math.sin(chew * 19);
      }
      f.head.rotation.x = -0.18 + 0.04 * Math.sin(1.63 * t + i) + 0.49 * bite;
      f.head.rotation.y = 0.086 * Math.sin(t + i);
      f.tail.rotation.y = 0.48 * Math.sin(4 * t + i);
    });
    butterflies.forEach(({ root, wings }, i) => {
      root.position.set(
        2.94 * Math.sin(t * 0.55 + i * 1.05),
        1.55 + 0.52 * Math.cos(t * 1.64 + i),
        1.55 + 0.91 * Math.cos(t * 0.8 + i),
      );
      wings.forEach((wing, k) => (wing.rotation.y = sides[k] * 0.87 * Math.sin(12 * t + i)));
    });
    renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(host);
  resize();
  if (!reduce) renderer.setAnimationLoop(frame);
  return {
    update(state, effect) {
      crop.visible = !state.harvested;
      bridge.visible = state.bought.includes("bridge");
      for (const [key, objects] of Object.entries(props)) {
        for (const obj of objects) obj.visible = state.bought.includes(key) || state.badges.includes(key);
      }
      for (const [mat, base] of originalColors) {
        if (state.bought.includes("gold")) mat.color.set(0xffb72a);
        else mat.color.copy(base);
      }
      trees[2].scale.setScalar(0.62 + Math.min(6, state.growth) * 0.105);
      if (effect === undefined) treeAt = -10000;
      flowers.visible = state.complete;
      if (typeof effect === "string") treeAt = performance.now();
      friends.forEach((f, i) => {
        f.root.parent.visible = state.owned.includes(i);
        const max = [1.09, 1.41, 0.66, 0.49, 0.78, 1.39, 1.12][i];
        f.goal = max * (0.62 + 0.38 * state.sizes[i]);
        if (effect === undefined) {
          f.size = f.goal;
          f.fedAt = -10000;
        }
        if (effect === i || (effect === "all" && state.fed[i] === state.day)) f.fedAt = performance.now();
      });
      if (expanded !== state.bought.includes("field")) {
        expanded = !expanded;
        resize();
      }
      if (reduce) frame(performance.now());
    },
  };
}
