import { useRef, useState } from "react";
import { Icon, InfoCard, Narr, SimControls, SimFrame, useStepper } from "../components/ui";
import { useStore } from "../lib/store";
import { Api, Ctx, lerp, ThreeStage } from "./three-util";

const STAGES = [
  { t: "رحلة الحيوان المنوي", what: "تسبح الحيوانات المنوية (ن) في قناة البيض نحو الخلية البيضية (ن).", why: "الذيل يحرك الحيوان المنوي، لكن واحداً فقط سينجح.", p: "n", proc: "" },
  { t: "الإخصاب", what: "يخترق حيوان منوي واحد البويضة فتندمج النواتان ويتكوّن الزيجوت (2ن).", why: "الإخصاب يعيد العدد الصبغي إلى 2ن ويمنع دخول حيوانات أخرى.", p: "2n", proc: "إخصاب" },
  { t: "الانقسام والكيسة الأريمية", what: "ينقسم الزيجوت ميتوزياً أثناء انتقاله إلى الرحم فتتكون كتلة خلايا ثم كيسة أريمية مجوفة.@@", why: "الميتوزي يزيد عدد الخلايا مع بقاء 2ن.", p: "2n", proc: "ميتوزي" },
  { t: "الانغراس", what: "تنغرس الكيسة الأريمية في بطانة الرحم السميكة الغنية بالأوعية.", why: "البروجستيرون جهّز البطانة لاستقبال الجنين.", p: "2n", proc: "" },
  { t: "الأغشية الجنينية", what: "يحيط بالجنين أمنيون مملوء بسائل، وكوريون خارجي، ويظهر كيس المح.", why: "السائل الأمنيوني يحمي الجنين من الصدمات والجفاف، والكوريون يكوّن الزغابات التي تنغرس في الرحم.", p: "2n", proc: "ميتوزي" },
  { t: "المشيمة والحبل السري", what: "تتكوّن المشيمة من زغابات الكوريون وأنسجة الرحم، ويصلها الجنين بالحبل السري.", why: "عبر المشيمة تنتقل الأغذية والأكسجين إلى الجنين ويخرج ثاني أكسيد الكربون والفضلات دون اختلاط الدمين.", p: "2n", proc: "" },
];
const PARTS: Record<string, { t: string; d: string }> = {
  egg: { t: "الخلية البيضية (البويضة)", d: "كبيرة الحجم وتحيط بها طبقة واقية. تتحد نواتها (ن) مع نواة الحيوان المنوي." },
  sperm: { t: "الحيوان المنوي", d: "خلية ن لها رأس يحمل النواة وذيل للسباحة." },
  blast: { t: "الكيسة الأريمية", d: "كرة مجوفة من الخلايا: طبقة خارجية وكتلة خلايا داخلية ينشأ منها الجنين. @@" },
  wall: { t: "بطانة الرحم", d: "طبقة سميكة غنية بالأوعية والغدد بتأثير البروجستيرون، وفيها ينغرس الجنين." },
  amnion: { t: "الأمنيون", d: "غشاء رقيق يحيط بالجنين ويحوي السائل الأمنيوني الذي يحميه من الصدمات والجفاف." },
  chorion: { t: "الكوريون", d: "الغشاء الخارجي، ومنه تنشأ الزغابات المكوّنة للجزء الجنيني من المشيمة." },
  yolk: { t: "كيس المح", d: "كيس صغير متصل بالجنين، في الإنسان يرتبط بتكوين أولى خلايا الدم. @@" },
  embryo: { t: "الجنين", d: "ينمو من الكتلة الخلوية الداخلية بالانقسام الميتوزي وخلاياه 2ن." },
  placenta: { t: "المشيمة والحبل السري", d: "عضو تبادل بين دم الأم والجنين دون اختلاط الدمين، ويصله الحبل السري بالجنين." },
};
const PAL = {
  light: { egg: 0xd69a2d, nuc: 0x0b5a4a, sperm: 0x10221c, blast: 0x1f8a70, wall: 0xbc4f2c, amn: 0x1f8a70, cho: 0xbc4f2c, emb: 0xd69a2d, yolk: 0xd69a2d, plc: 0xbc4f2c },
  dark: { egg: 0xf3c063, nuc: 0x3cc7a0, sperm: 0xe7e4d6, blast: 0x3cc7a0, wall: 0xec8660, amn: 0x3cc7a0, cho: 0xec8660, emb: 0xf3c063, yolk: 0xf3c063, plc: 0xec8660 },
};
interface Ctl { stage: number; layers: Record<string, boolean>; onPick: (k: string) => void; sel: string | null }

function buildEmbryo({ THREE, scene, camera, renderer, el }: Ctx, ctl: { current: Ctl }): Api {
  camera.position.set(0, 0, 7);
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dl = new THREE.DirectionalLight(0xffffff, 0.9);
  dl.position.set(3, 5, 6);
  scene.add(dl);
  const world = new THREE.Group();
  scene.add(world);
  const M = (c: number, o = 1, em = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: o < 1 ? THREE.DoubleSide : THREE.FrontSide, emissive: 0x000000, emissiveIntensity: em });
  const sph = new THREE.SphereGeometry(1, 28, 20);
  const objs: Record<string, { g: any; s: number; on: () => boolean; mats: any[] }> = {};
  const mk = (key: string, on: () => boolean) => { const g = new THREE.Group(); g.userData.part = key; world.add(g); objs[key] = { g, s: 0, on, mats: [] }; return g; };
  const reg = (key: string, m: any) => { objs[key].mats.push(m); return m; };
  const st = () => ctl.current.stage, L = () => ctl.current.layers;

  // البويضة
  const egg = mk("egg", () => st() <= 1);
  const eggM = reg("egg", M(0xd69a2d, 0.55));
  const eggMesh = new THREE.Mesh(sph, eggM); egg.add(eggMesh);
  const zona = new THREE.Mesh(sph, reg("egg", M(0xd69a2d, 0.12))); zona.scale.setScalar(1.25); egg.add(zona);
  const nucM = reg("egg", M(0x0b5a4a));
  const nuc = new THREE.Mesh(sph, nucM); nuc.scale.setScalar(0.28); egg.add(nuc);
  const pb = new THREE.Mesh(sph, reg("egg", M(0xd69a2d))); pb.scale.setScalar(0.12); pb.position.set(0.9, 0.7, 0.3); egg.add(pb);

  // الحيوانات المنوية
  const sperm = mk("sperm", () => st() <= 1);
  const spM = reg("sperm", M(0x10221c));
  const sps = Array.from({ length: 16 }, (_, k) => {
    const g = new THREE.Group();
    const h = new THREE.Mesh(sph, spM); h.scale.set(0.12, 0.09, 0.09);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.55, 6), spM); tail.rotation.x = Math.PI / 2; tail.position.z = -0.3;
    g.add(h, tail); sperm.add(g);
    const a = (k / 16) * Math.PI * 2 + 0.3, b = ((k * 7) % 16) / 16 * Math.PI - Math.PI / 2;
    return { g, tail, dir: new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)), R: 3.6 + (k % 4) * 0.4, off: k * 0.173 };
  });

  // الكيسة الأريمية
  const blast = mk("blast", () => st() === 2 || st() === 3);
  const bM = reg("blast", M(0x1f8a70, 0.9)), icmM = reg("blast", M(0xd69a2d));
  for (let i = 0; i < 30; i++) {
    const y = 1 - (i / 29) * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    const c = new THREE.Mesh(sph, bM); c.scale.setScalar(0.17); c.position.set(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.95);
    blast.add(c);
  }
  [[-0.35, 0.3, 0], [-0.1, 0.5, 0.2], [-0.45, 0, 0.25], [-0.2, 0.1, -0.2]].forEach((p) => {
    const c = new THREE.Mesh(sph, icmM); c.scale.setScalar(0.2); c.position.set(p[0], p[1], p[2]); blast.add(c);
  });

  // بطانة الرحم
  const wall = mk("wall", () => st() >= 3);
  const wM = reg("wall", M(0xbc4f2c, 0.55));
  const slab = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.0, 3.5), wM); slab.position.y = -2.15; wall.add(slab);
  const lum = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.04, 3.5), reg("wall", M(0xd69a2d, 0.9))); lum.position.y = -1.63; wall.add(lum);

  // الأغشية
  const emb = mk("embryo", () => st() >= 4);
  const eM = reg("embryo", M(0xd69a2d));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 6, 12), eM); body.rotation.z = 0.7; emb.add(body);
  const head = new THREE.Mesh(sph, eM); head.scale.setScalar(0.24); head.position.set(-0.27, 0.27, 0); emb.add(head);
  const amn = mk("amnion", () => st() >= 4 && L().amnion);
  amn.add(new THREE.Mesh(sph, reg("amnion", M(0x1f8a70, 0.2))));
  const cho = mk("chorion", () => st() >= 4 && L().chorion);
  const cho1 = new THREE.Mesh(sph, reg("chorion", M(0xbc4f2c, 0.13))); cho1.scale.setScalar(1.4); cho.add(cho1);
  const vilM = reg("chorion", M(0xbc4f2c, 0.9));
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, r = 0.35 + (i % 3) * 0.12;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), vilM);
    c.position.set(Math.cos(a) * r, -1.32, Math.sin(a) * r); c.rotation.x = Math.PI; cho.add(c);
  }
  const yolk = mk("yolk", () => st() >= 4 && L().yolk);
  const yk = new THREE.Mesh(sph, reg("yolk", M(0xd69a2d, 0.95))); yk.scale.setScalar(0.18); yk.position.set(0.45, -0.38, 0.2); yolk.add(yk);
  const plc = mk("placenta", () => st() >= 5 && L().placenta);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.22, 28), reg("placenta", M(0xbc4f2c, 0.95))); pl.position.y = -1.5; plc.add(pl);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.15, 0), new THREE.Vector3(0.25, -0.6, 0.1), new THREE.Vector3(0, -1.0, 0), new THREE.Vector3(0, -1.4, 0)]);
  plc.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06, 8, false), reg("placenta", M(0xd69a2d))));
  mk; world.position.y = 0;

  // سحب وتدوير
  let drag = false, moved = 0, lx = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const down = (e: PointerEvent) => { drag = true; moved = 0; lx = e.clientX; };
  const move = (e: PointerEvent) => { if (!drag) return; moved += Math.abs(e.clientX - lx); world.rotation.y += (e.clientX - lx) * 0.01; lx = e.clientX; };
  const up = (e: PointerEvent) => {
    drag = false;
    if (moved < 6) {
      const r = renderer.domElement.getBoundingClientRect();
      v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(world.children.filter((c: any) => c.visible), true)[0];
      let o: any = hit?.object;
      while (o && !o.userData.part) o = o.parent;
      if (o) { ctl.current.sel = o.userData.part; ctl.current.onPick(o.userData.part); }
    }
  };
  el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up);
  el.style.cursor = "grab";
  let camY = 0, camZ = 7;

  return {
    theme(dark) {
      const p = dark ? PAL.dark : PAL.light;
      const set = (k: string, i: number, c: number) => objs[k].mats[i]?.color.setHex(c);
      set("egg", 0, p.egg); set("egg", 1, p.egg); set("egg", 2, p.nuc); set("egg", 3, p.egg);
      set("sperm", 0, p.sperm); set("blast", 0, p.blast); set("blast", 1, p.emb); set("wall", 0, p.wall); set("wall", 1, p.egg);
      set("embryo", 0, p.emb); set("amnion", 0, p.amn); set("chorion", 0, p.cho); set("chorion", 1, p.cho);
      set("yolk", 0, p.yolk); set("placenta", 0, p.plc); set("placenta", 1, p.emb);
    },
    update(t, dt) {
      const s = st(), k = Math.min(1, dt * 5);
      Object.entries(objs).forEach(([key, o]) => {
        o.s = lerp(o.s, o.on() ? 1 : 0, k);
        o.g.visible = o.s > 0.02;
        o.g.scale.setScalar(Math.max(0.001, o.s));
        const sel = ctl.current.sel === key || (key === "placenta" && ctl.current.sel === "cord");
        o.mats.forEach((m) => { m.emissive.setHex(sel ? 0xd69a2d : 0); m.emissiveIntensity = sel ? 0.3 + 0.15 * Math.sin(t * 4) : 0; });
      });
      sps.forEach((sp, i) => {
        const pr = s === 0 ? (t * 0.22 + sp.off) % 1 : 1;
        let R = lerp(sp.R, 1.45, pr);
        if (s === 1) R = i === 0 ? 0.8 : sp.R * 0.7;
        sp.g.position.copy(sp.dir).multiplyScalar(R);
        sp.g.lookAt(0, 0, 0);
        sp.tail.rotation.y = Math.sin(t * 14 + i) * 0.5;
        sp.g.scale.setScalar(s === 1 && i !== 0 ? 0.6 : 1);
      });
      nuc.scale.setScalar(lerp(nuc.scale.x, s >= 1 ? 0.4 : 0.26, k));
      blast.position.y = lerp(blast.position.y, s === 3 ? -1.15 : 0, k);
      blast.scale.multiplyScalar(s === 3 ? 0.8 : 1);
      world.position.y = 0;
      camZ = lerp(camZ, s === 2 ? 4.8 : s <= 1 ? 6.8 : 7.6, k * 0.6);
      camY = lerp(camY, s >= 3 ? -0.7 : 0, k * 0.6);
      camera.position.set(0, camY, camZ);
      camera.lookAt(0, camY, 0);
      // وضع الأغشية فوق البطانة
      amn.position.y = chY(s); cho.position.y = chY(s); yolk.position.y = chY(s); emb.position.y = chY(s);
      if (!drag && s >= 0) world.rotation.y = lerp(world.rotation.y, Math.round(world.rotation.y / (Math.PI * 2)) * Math.PI * 2, dt * 0.4);
    },
    dispose() { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); },
  };
  function chY(_s: number) { return -0.1; }
}

function EmbryoFallback() {
  return (
    <svg viewBox="0 0 280 260" style={{ height: "100%", maxHeight: 280 }} role="img" aria-label="رسم ثابت للأغشية الجنينية والمشيمة">
      <rect x="10" y="200" width="260" height="46" rx="10" fill="color-mix(in srgb, var(--te) 25%, transparent)" stroke="var(--te)" strokeWidth="2" />
      <circle cx="140" cy="110" r="86" fill="color-mix(in srgb, var(--te) 8%, transparent)" stroke="var(--te)" strokeWidth="2" />
      <circle cx="140" cy="110" r="64" fill="color-mix(in srgb, var(--em) 14%, transparent)" stroke="var(--em)" strokeWidth="2" />
      <ellipse cx="140" cy="106" rx="16" ry="30" fill="var(--am)" transform="rotate(30 140 106)" />
      <circle cx="176" cy="140" r="8" fill="var(--am)" />
      <rect x="100" y="190" width="80" height="14" rx="6" fill="var(--te)" />
      <path d="M140 130Q150 160 140 192" stroke="var(--am)" strokeWidth="5" fill="none" />
      <text x="140" y="24" textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink)" }}>كوريون ← أمنيون ← جنين</text>
    </svg>
  );
}

export function EmbryoLab() {
  const { theme } = useStore();
  const st = useStepper(6, 3600);
  const [layers, setLayers] = useState({ amnion: true, chorion: true, yolk: true, placenta: true });
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const ctl = useRef<Ctl>({ stage: 0, layers, onPick: () => {}, sel: null });
  ctl.current.stage = st.i;
  ctl.current.layers = layers;
  ctl.current.onPick = (k) => setInfo(PARTS[k === "cord" ? "placenta" : k]);
  const s = STAGES[st.i];
  const L: [keyof typeof layers, string][] = [["amnion", "الأمنيون"], ["chorion", "الكوريون"], ["yolk", "كيس المح"], ["placenta", "المشيمة والحبل"]];
  return (
    <SimFrame title="من الإخصاب إلى المشيمة: مشهد ثلاثي الأبعاد" fig="4-6" note="اسحب المشهد لتدويره وانقر على أي جزء. تظهر طبقات الأغشية عند مرحلة الأغشية الجنينية.">
      <div className="glass overflow-hidden" style={{ borderRadius: 18 }}>
        <ThreeStage build={(c) => buildEmbryo(c, ctl)} dark={theme === "dark"} fallback={<EmbryoFallback />} label="مشهد ثلاثي الأبعاد للإخصاب والانغراس والأغشية الجنينية والمشيمة" className="h-[360px] sm:h-[460px] w-full" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="fu font-extrabold flex items-center gap-1"><Icon n="layers" size={20} /> الطبقات:</span>
        {L.map(([k, n]) => (
          <button key={k} className="chip" aria-pressed={layers[k]} onClick={() => setLayers({ ...layers, [k]: !layers[k] })}>{n}</button>
        ))}
      </div>
      <div className="mt-4"><SimControls st={st} label="المرحلة" /></div>
      <div className="mt-3 flex flex-wrap gap-2">{STAGES.map((x, i) => <button key={i} className="chip" aria-pressed={st.i === i} onClick={() => st.go(i)}>{x.t}</button>)}</div>
      <Narr what={`${s.t}: ${s.what}`} why={s.why} p={s.p} proc={s.proc} />
      <InfoCard info={info} onClose={() => { setInfo(null); ctl.current.sel = null; }} />
    </SimFrame>
  );
}
