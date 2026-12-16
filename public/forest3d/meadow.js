import * as T from "three";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";
import { harvestModel } from "./gifts.js";

const gold = 0xffb733, brown = 0x8e4522, dark = 0x382521, ivory = 0xfff9e6;
const sphere = new T.SphereGeometry(1,14,10);
const palette = new Map();
function group(parent,x=0,y=0,z=0) {
  const part = new T.Group();
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}
function oval(parent,color,x,y,z,w,h=w,d=w,tilt=0) {
  if (!palette.has(color)) palette.set(color,new T.MeshStandardMaterial({color,roughness:.93,flatShading:true}));
  const part = new T.Mesh(sphere,palette.get(color));
  part.position.set(x,y,z);
  part.scale.set(w,h,d);
  part.rotation.z = tilt;
  parent.add(part);
  return part;
}
const sides = [-1,1];
function leaves(parent,x,y,z) {
  const bunch=group(parent,x,y,z);
  oval(bunch,0x417825,0,-.095,0,.027,.159,.025);
  oval(bunch,0xd0f548,0,.125,0,.113,.219,.061);
  for(const side of sides) {
    oval(bunch,side===1?0x90e433:0xc2f265,side*.14,.043,.044,.105,.215,.073,-side*.84);
  }
  oval(bunch,0xffae10,0,-.093,.072,.129,.079,.059);
  oval(bunch,0xffec97,0,-.092,.13,.039,.04,.021);
  return bunch;
}

function makeFriend(parent, tall) {
  const root = group(parent);
  const body = group(root);
  const coat = tall ? gold : ivory;
  const fur = tall ? gold : 0x61433c;
  for (const side of sides) {
    for (const back of sides) {
      const x=side*.235, z=back*.29;
      oval(body,fur,x,.36,z,.094,.35,.099);
      oval(body,dark,x,.092,z,.104,.092,.113);
    }
  }
  oval(body,coat,0,.69,0,.403,.366,.57);
  const head = group(body,0,tall ? 1.85 : .99,tall ? .43 : .48);
  if (tall) {
    oval(body,gold,0,1.25,.285,.183,.7,.19).rotation.x = .19;
    for(let i=0;i<5;i++) {
      oval(body,brown,0,1.03+i*.14,.052+i*.03,.09,.112,.091);
      oval(body,brown,i%2 ? .078:-.078,1.045+i*.146,.425+i*.029,.078,.069,.042);
    }
    for(const s of sides) {
      for (const [x,y,z] of [[.391,.71,.05],[.323,.86,-.17],[.303,.58,.28],[.295,.65,-.36]]) {
        oval(body,brown,s*x,y,z,.055,.084,.092);
      }
      oval(head,brown,s*.136,.347,0,.041,.17,.04,-s*.16);
      oval(head,brown,s*.16,.49,0,.07);
    }
  } else {
    for (let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      oval(body,ivory,.327*Math.cos(a),.765,.419*Math.sin(a),.193,.235,.203);
      oval(body,ivory,.22*Math.cos(a),.96,.29*Math.sin(a),.209);
    }
    oval(body,ivory,0,1.01,0,.295,.214,.337);
  }
  oval(head,fur,0,0,0,.345,.356,.321);
  for (const s of sides) {
    oval(head,fur,s*.354,.165,0,.178,.086,.094,s*(tall ? .55:-.46));
    oval(head,0xe89970,s*.39,.171,.069,.103,.047,.033,s*(tall ? .55:-.46));
    oval(head,dark,s*.151,.055,.282,.062,.079,.049);
    oval(head,0xffffff,s*.151-.015,.083,.32,.021);
    oval(head,0xf78d70,s*.229,-.054,.234,.063,.031,.033);
    if (!tall) oval(head,ivory,s*.173,.277,.084,.157);
  }
  if (!tall) oval(head,ivory,0,.31,.109,.181);
  else oval(head,brown,0,.252,.221,.091,.072,.037);
  oval(head,tall?0xffdc90:0x8c6357,0,-.132,.247,.244,.165,.185);
  for (const s of sides) oval(head,dark,s*.087,-.09,.415,.028,.022,.021);
  oval(head,dark,0,-.191,.42,.051,.014,.009);
  const tail = group(body,0,.77,-.488);
  oval(tail,coat,0,0,-.116,.067,.071,.202);
  oval(tail,tall?brown:ivory,0,.014,-.292,.092,.102,.099);
  root.rotation.y=tall ? .58:-.6;
  head.rotation.x=-.18;
  const snack=leaves(head,0,-.195,.454);
  snack.rotation.x=Math.PI*.42;
  snack.visible=false;
  return {root,body,head,tail,snack,size:1,goal:1,fedAt:-10000};
}

export async function createMeadow(host,feed,harvest) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const {scene:kit}=await new GLTFLoader().loadAsync(new URL("./tree-reference.glb",import.meta.url).href);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,3,-3,.1,60);
  const sun=new T.DirectionalLight(0xfff1d4,2.25);
  sun.position.set(-5,9,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:30});
  sun.shadow.normalBias=.017;
  scene.add(new T.HemisphereLight(0xfff9ef,0xcdd4b9,2.25),sun);
  const model=(name,x,z)=>{
    const mesh=kit.getObjectByName(name).clone();
    mesh.position.set(x,0,z);
    scene.add(mesh);
    return mesh;
  };
  const trees=[],crop=group(scene),flowers=group(scene);
  model("TILE_pond",0,2.6);
  for (const s of sides) {
    const tile=model("TILE_grass0",2.25*s,1.3);
    for(const c of tile.children) if(c.name.endsWith("_decor")) c.visible=false;
    for(let i=0;i<3;i++) {
      const bed=harvestModel("wildflowers",{});
      bed.scale.setScalar(.55+i*.085);
      bed.position.set(s*(1.47+i*.615),.2,1.85+.23*Math.sin(i*Math.PI/2));
      flowers.add(bed);
    }
    const caps=harvestModel("mushroom_ring",{});
    caps.position.set(3.06*s,.2,1.18);
    caps.scale.setScalar(.54);
    scene.add(caps);
  }
  for (const [i,x,z] of [[1,-2.25,-1.3],[2,2.25,-1.3],[3,0,0]]) {
    model("TILE_grass"+i,x,z);
    const tree=model(["","TREE_P1","TREE_R0","TREE_R2"][i],x,z);
    tree.scale.setScalar(i===3?1.25:1.12);
    tree.userData.action=harvest;
    trees.push(tree);
    if(i!==3) {
      const height=new T.Box3().setFromObject(tree).max.y;
      const bunch=leaves(crop,x,height-(i===1?1.28:.82),z+(i===1?.73:1.025));
      bunch.rotation.x=-.37;
      bunch.userData.action=harvest;
    }
  }

  const friends=sides.map((s,i)=>{
    const base=group(scene,s*2.08,.2,1.39);
    base.userData.action=()=>feed(i);
    return makeFriend(base,i===0);
  });
  const butterflies=[0xff9c23,0x52b6ea,0xef638c,0xffca32,0xba8ae9,0xe75e32].map(color=>{
    const root=group(flowers);
    const wings=sides.map(s=>{
      const wing=group(root);
      oval(wing,color,s*.082,.042,0,.083,.104,.025,-s*.58);
      oval(wing,color,s*.064,-.058,0,.061,.054,.022);
      oval(wing,ivory,s*.108,.067,.02,.021);
      return wing;
    });
    oval(root,dark,0,0,0,.019,.083,.02);
    return {root,wings};
  });
  scene.traverse(o=>{if(o.isMesh) o.castShadow=o.receiveShadow=true;});
  camera.position.set(0,7.5,14);
  camera.lookAt(0,1,0);
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const half=Math.max(4,2.73*w/h);
    Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    renderer.render(scene,camera);
  }

  const canvas=renderer.domElement;
  host.append(canvas);
  canvas.setAttribute("aria-hidden","true");
  const ray=new T.Raycaster();
  function pick(event) {
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((event.clientX-r.left)*2/r.width-1,1-(event.clientY-r.top)*2/r.height),camera);
    for (const hit of ray.intersectObjects([...trees,...friends.map(f=>f.root.parent),...(crop.visible?[crop]:[])],true)) {
      for(let p=hit.object;p;p=p.parent) if(p.userData.action) return p.userData.action;
    }
  }
  canvas.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")canvas.style.cursor=pick(e)?"pointer":"";});
  canvas.addEventListener("click",e=>pick(e)?.());

  let last=0,treeAt=-10000;
  function frame(now) {
    if(!reduce && (document.hidden || now-last<32)) return;
    last=now;
    const t=reduce?0:now*.001;
    const shake=Math.min(1,(now-treeAt)/730);
    trees.forEach((tree,i)=>{
      tree.rotation.z=reduce?0:.017*Math.sin(t+i)+.085*Math.sin(4*Math.PI*shake)*(1-shake);
    });
    friends.forEach((f,i)=>{
      const bite=reduce?0:Math.sin(Math.PI*T.MathUtils.clamp((now-f.fedAt)/870,0,1));
      f.size=reduce?f.goal:T.MathUtils.lerp(f.size,f.goal,.12);
      f.root.scale.setScalar(f.size);
      f.body.scale.y=1+.014*Math.sin(2*t+i);
      f.body.position.y=.095*bite;
      const chew=(now-f.fedAt)/1100;
      f.snack.visible=!reduce && chew>=0 && chew<1;
      if(f.snack.visible) {
        f.snack.scale.setScalar(.91*(1-chew*chew));
        f.snack.rotation.y=.32*Math.sin(chew*19);
      }
      f.head.rotation.x=-.18+.04*Math.sin(1.63*t+i)+.49*bite;
      f.head.rotation.y=.086*Math.sin(t+i);
      f.tail.rotation.y=.48*Math.sin(4*t+i);
    });
    butterflies.forEach(({root,wings},i)=>{
      root.position.set(2.94*Math.sin(t*.55+i*1.05),1.55+.52*Math.cos(t*1.64+i),1.55+.91*Math.cos(t*.8+i));
      wings.forEach((wing,k)=>wing.rotation.y=sides[k]*.87*Math.sin(12*t+i));
    });
    renderer.render(scene,camera);
  }
  new ResizeObserver(resize).observe(host);
  resize();
  if (!reduce) renderer.setAnimationLoop(frame);
  return {
    update(state,effect) {
      crop.visible=!state.harvested;
      if(effect===undefined) treeAt=-10000;
      flowers.visible=state.complete;
      if(typeof effect==="string")treeAt=performance.now();
      friends.forEach((f,i)=>{
        f.goal=(i===0? .68:.87)+state.meals[i]*(i===0? .137:.18);
        if(effect===undefined) {f.size=f.goal;f.fedAt=-10000;}
        if(effect===i) f.fedAt=performance.now();
      });
      if(reduce) frame(performance.now());
    }
  };
}
