// Small clay models. Bake the coloured parts into a single shared mesh per design.
import * as THREE from "three";
import { mergeGeometries } from "./vendor/utils/BufferGeometryUtils.js";

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: true });
const cache = new Map();
const cream = 0xffedc2, brown = 0x844422, dark = 0x291827, red = 0xe34126;
const gold = 0xffb521, green = 0x3f9746, blue = 0x49cfe0, stone = 0xab9c90;
const pair = [-1, 1];
const circle = Math.PI * 2;

function build(type) {
  const parts = [];
  function part(shape, tint, x, y, z, tilt = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.rotateZ(tilt).translate(x, y, z);
    const color = new THREE.Color(tint);
    const count = g.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.deleteAttribute("uv");
    parts.push(g);
    return g;
  }
  const oval = (c,x,y,z,w,h=w,d=w,a=0) =>
    part(new THREE.SphereGeometry(1,10,7).scale(w,h,d),c,x,y,z,a);
  const post = (c,x,y,z,base,top,h,a=0) =>
    part(new THREE.CylinderGeometry(top,base,h,12),c,x,y,z,a);
  const bar = (c,x,y,z,w,h,d,a=0) => part(new THREE.BoxGeometry(w,h,d),c,x,y,z,a);
  const arch = (c,y,r,width) => part(new THREE.TorusGeometry(r,width,6,16,Math.PI),c,0,y,0);
  function eyes(x,y,z,size) {
    for (const s of pair) {
      oval(dark,s*x,y,z,size);
      oval(0xffffff,s*x-.01,y+size*.4,z+size*.84,size*.26);
    }
  }
  function cap(x,y,z,r) {
    oval(red,x,y,z,r,r*.58,r);
    oval(cream,x,y+r*.56,z,r*.18,r*.05,r*.18);
    for (let i=0; i<6; i++) {
      const a = circle*i/6;
      oval(cream,x+r*.72*Math.cos(a),y+r*.39,z+r*.72*Math.sin(a),r*.14,r*.08,r*.14);
    }
  }
  switch (type) {
    case "gnome_house":
      post(cream,0,.19,0,.28,.24,.38);
      bar(brown,0,.1,.26,.17,.2,.045);
      oval(brown,0,.19,.26,.085,.085,.025);
      oval(gold,.05,.12,.295,.019);
      for (const s of pair) oval(0x429ca8,s*.18,.235,.185,.053,.064,.048);
      post(brown,.17,.57,-.08,.05,.06,.22);
      cap(0,.4,0,.38);
      break;
    case "hedgehog":
      oval(0x683929,0,.245,-.045,.325,.265,.31);
      for(let i=0;i<13;i++) {
        const a = (i-6)*.235;
        post(i%2 ? 0x80442e : 0x9e5939,.29*Math.sin(a),.23+.255*Math.cos(a),-.04,.081,.008,.15,-a);
      }
      oval(0xf9be86,0,.216,.15,.255,.205,.215);
      for (const s of pair) {
        oval(brown,s*.147,.054,.14,.07,.054,.09);
        oval(0xf09e74,s*.18,.35,.22,.067);
      }
      eyes(.099,.267,.342,.034);
      oval(cream,0,.201,.351,.094,.073,.069);
      oval(dark,0,.23,.408,.048,.036,.04);
      break;
    case "owl":
      oval(brown,0,.32,0,.268,.305,.22);
      oval(cream,0,.264,.104,.21,.217,.147);
      for(const s of pair) {
        post(brown,s*.16,.577,0,.105,0,.19,-s*.34);
        oval(0x9c522b,s*.219,.26,.032,.087,.183,.14,s*.26);
        oval(gold,s*.1,.044,.103,.079,.044,.096);
        oval(cream,s*.112,.449,.163,.138,.146,.078);
        oval(gold,s*.112,.457,.224,.08);
      }
      eyes(.112,.46,.265,.061);
      post(gold,0,.371,.26,0,.052,.102);
      break;
    case "peacock":
      for(let i=-4;i<=4;i++) {
        const a=i*.35;
        const feather=(c,r,z,w,h)=>oval(c,r*Math.sin(a),.22+r*Math.cos(a),z,w,h,.042,-a);
        feather(i%2?0x168f80:0x28b669,.24,-.13,.107,.255);
        feather(gold,.398,-.08,.057,.076);
        feather(0x145ba4,.402,-.045,.037,.05);
      }
      for(const s of pair) post(gold,s*.059,.077,0,.018,.02,.154);
      oval(0x1369b8,0,.23,.065,.15,.15,.153);
      oval(0x1463af,0,.403,.14,.07,.175,.072);
      oval(0x1586ce,0,.55,.14,.118);
      eyes(.054,.565,.236,.02);
      oval(gold,0,.521,.263,.04,.026,.062);
      break;
    case "bird_bath":
      post(stone,0,.042,0,.235,.19,.084);
      post(cream,0,.223,0,.117,.078,.3);
      post(stone,0,.404,0,.112,.35,.147);
      post(blue,0,.48,0,.306,.306,.015);
      oval(gold,.169,.538,0,.107,.079,.072);
      oval(gold,.102,.625,0,.072);
      oval(dark,.08,.635,.062,.014);
      oval(red,.032,.612,0,.042,.023,.023);
      break;
    case "tiny_fence":
    case "golden_gate": {
      const gate = type==="golden_gate", c=gate?gold:cream;
      for(const y of [.11,.315]) bar(c,0,y,-.035,.79,.052,.066);
      for(let i=-2;i<=2;i++) {
        const h = gate ? .64 - .043*i*i : .4;
        bar(c,i*.17,h/2,0,.088,h,.085);
        post(c,i*.17,h+.04,0,.064,0,.09);
      }
      if(gate) arch(gold,.37,.343,.033);
      break;
    }
    case "stone_well":
      post(stone,0,.145,0,.305,.31,.29);
      post(0x345972,0,.292,0,.23,.23,.012);
      for (let i=0;i<10;i++) {
        const a = circle*i/10;
        oval(i%2?0xc1afa5:0x998279,.27*Math.sin(a),.29,.27*Math.cos(a),.093,.056,.093);
      }
      for(const s of pair) {
        bar(brown,s*.228,.46,0,.056,.4,.06);
        bar(red,s*.17,.692,0,.409,.063,.49,-s*.43);
      }
      break;
    case "fairy_lantern":
      post(brown,0,.316,0,.042,.033,.632);
      post(brown,0,.056,0,.15,.105,.112);
      post(0xffec72,0,.499,0,.126,.155,.28);
      for(const s of pair) bar(brown,s*.132,.495,0,.027,.29,.039);
      post(brown,0,.35,0,.117,.19,.079);
      post(0x4e6c69,0,.68,0,.224,.042,.143);
      oval(gold,0,.775,0,.053);
      break;
    case "wildflowers":
      for(let i=-2;i<=2;i++) {
        const x=i*.136, h=.33+.105*Math.cos(i*2), z = i%2 ? .105 : -.08;
        post(green,x,h/2,z,.018,.015,h);
        oval(green,x+.046,h*.45,z,.042,.093,.03,-.72);
        for(let j=0;j<5;j++){
          const a=circle*j/5;
          oval([0xff8362,cream,0xf254a8,cream,0xad70ff][i+2],x+.068*Math.cos(a),h+.055*Math.sin(a),z-.04*Math.sin(a),.054);
        }
        oval(gold,x,h+.016,z+.031,.046);
      }
      break;
    case "mushroom_ring":
      for(let i=0;i<7;i++) {
        const a=circle*i/7, x=.269*Math.cos(a), z=.269*Math.sin(a), h = i%2 ? .145 : .224;
        post(cream,x,h/2,z,.062,.046,h);
        cap(x,h,z,h*.65);
      }
      break;
    case "lily_pond":
      oval(stone,0,.044,0,.424,.067,.344);
      oval(blue,0,.083,0,.393,.058,.314);
      for(const s of pair) oval(green,s*.168,.141,s*.066,.132,.018,.123);
      for(let i=0;i<7;i++) {
        const a=circle*i/7;
        oval(0xff8fac,.091*Math.sin(a),.19,.091*Math.cos(a),.062,.081,.056,-Math.sin(a)*.84);
      }
      oval(gold,0,.206,0,.054);
      break;
    case "rainbow_arch":
      [red,gold,green,blue,0x9853da].forEach((c,i)=>arch(c,.061,.41-i*.049,.032));
      for(const s of pair) oval(cream,s*.313,.084,0,.143,.084,.111);
      break;
    default: return null;
  }
  return new THREE.Mesh(mergeGeometries(parts),material);
}

export function harvestModel(type, animals) {
  const kind = type === "bunny" ? "rabbit" : type;
  if (!cache.has(type)) {
    const model = animals[kind]?.clone() || build(type);
    if (!model) return null;
    if (animals[kind]) model.scale.multiplyScalar({rabbit:1.62,fox:1.36,deer:1.1}[kind]);
    cache.set(type,model);
  }
  return cache.get(type).clone();
}
