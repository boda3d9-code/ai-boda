import { useRef, useState } from "react";
import { InfoCard, Narr, SimControls, SimFrame, TermTag, useStepper, Icon } from "../components/ui";
import { useStore } from "../lib/store";
import { Api, Ctx, lerp, ThreeStage } from "./three-util";

export const FLOWER_PARTS: Record<string, { t: string; d: string }> = {
  calyx: { t: "الكأس (السبلات)", d: "المحيط الخارجي الأخضر. يحمي أجزاء الزهرة الداخلية وهي برعم." },
  corolla: { t: "التويج (البتلات)", d: "المحيط الملون. يجذب الحشرات التي تساعد على نقل حبوب اللقاح." },
  androecium: { t: "الطلع (عضو التذكير)", d: "يتكوّن من الأسدية. السداة خيط ومتك، والمتك يحوي الأكياس اللقاحية التي تنتج حبوب اللقاح." },
  gynoecium: { t: "المتاع (عضو التأنيث)", d: "يتكوّن من كربلة أو أكثر: ميسم يستقبل اللقاح، وقلم، ومبيض يحوي البويضات." },
};

const PAL = {
  light: { calyx: 0x0b5a4a, corolla: 0xbc4f2c, fil: 0x55665d, anther: 0xd69a2d, ovary: 0x1f8a70, style: 0x10221c },
  dark: { calyx: 0x3cc7a0, corolla: 0xec8660, fil: 0x9aa79f, anther: 0xf3c063, ovary: 0x3cc7a0, style: 0xe7e4d6 },
};
interface Ctl { explode: number; step: number; sel: string | null; onPick: (p: string) => void }

function buildFlower({ THREE, scene, camera, renderer, el }: Ctx, ctl: { current: Ctl }): Api {
  camera.position.set(0, 1.3, 9.2);
  camera.lookAt(0, 1.2, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const dl = new THREE.DirectionalLight(0xffffff, 1);
  dl.position.set(3, 6, 6);
  scene.add(dl);
  const fl = new THREE.Group();
  fl.rotation.x = 0.18;
  scene.add(fl);
  const mats: Record<string, any[]> = { calyx: [], corolla: [], androecium: [], gynoecium: [] };
  const M = (c: number, part: string, o = 1) => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.02, emissive: 0x000000, transparent: o < 1, opacity: o });
    mats[part].push(m);
    return m;
  };
  const groups: Record<string, any> = {};
  const G = (part: string) => { const g = new THREE.Group(); g.userData.part = part; fl.add(g); groups[part] = g; return g; };
  const sph = new THREE.SphereGeometry(1, 20, 14);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 12);

  const calyx = G("calyx");
  const recept = new THREE.Mesh(sph, M(0x0b5a4a, "calyx"));
  recept.scale.set(0.34, 0.26, 0.34);
  recept.position.y = -0.05;
  calyx.add(recept);
  const sepalM = M(0x0b5a4a, "calyx");
  for (let k = 0; k < 5; k++) {
    const piv = new THREE.Group(); piv.rotation.y = (k * 2 * Math.PI) / 5;
    const tilt = new THREE.Group(); tilt.position.set(0.25, 0, 0); tilt.rotation.z = -0.95;
    const m = new THREE.Mesh(sph, sepalM); m.scale.set(0.3, 0.85, 0.07); m.position.y = 0.85;
    tilt.add(m); piv.add(tilt); calyx.add(piv);
  }
  const corolla = G("corolla");
  const petalM = M(0xbc4f2c, "corolla");
  for (let k = 0; k < 5; k++) {
    const piv = new THREE.Group(); piv.rotation.y = (k * 2 * Math.PI) / 5 + Math.PI / 5;
    const tilt = new THREE.Group(); tilt.position.set(0.28, 0.18, 0); tilt.rotation.z = -0.5;
    const m = new THREE.Mesh(sph, petalM); m.scale.set(0.6, 1.25, 0.08); m.position.y = 1.2;
    tilt.add(m); piv.add(tilt); corolla.add(piv);
  }
  const andro = G("androecium");
  const filM = M(0x55665d, "androecium"), antM = M(0xd69a2d, "androecium");
  for (let k = 0; k < 6; k++) {
    const piv = new THREE.Group(); piv.rotation.y = (k * Math.PI) / 3;
    const arm = new THREE.Group(); arm.position.set(0.5, 0.1, 0); arm.rotation.z = -0.18;
    const f = new THREE.Mesh(cyl, filM); f.scale.set(0.03, 1.5, 0.03); f.position.y = 0.75;
    const a = new THREE.Mesh(sph, antM); a.scale.set(0.1, 0.19, 0.1); a.position.y = 1.5;
    arm.add(f, a); piv.add(arm); andro.add(piv);
  }
  const gyn = G("gynoecium");
  const ov = new THREE.Mesh(sph, M(0x1f8a70, "gynoecium")); ov.scale.set(0.5, 0.62, 0.5); ov.position.y = 0.3;
  const sty = new THREE.Mesh(cyl, M(0x10221c, "gynoecium")); sty.scale.set(0.05, 1.4, 0.05); sty.position.y = 1.5;
  const stg = new THREE.Mesh(sph, M(0x10221c, "gynoecium")); stg.scale.set(0.17, 0.11, 0.17); stg.position.y = 2.25;
  gyn.add(ov, sty, stg);

  // رحلة حبة اللقاح
  const pollen = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: 0xd69a2d, emissive: 0xd69a2d, emissiveIntensity: 0.25 }));
  pollen.scale.setScalar(0.1);
  const tubeGeo = cyl.clone(); tubeGeo.translate(0, -0.5, 0);
  const tubeM = new THREE.MeshStandardMaterial({ color: 0xd69a2d, roughness: 0.5 });
  const tube = new THREE.Mesh(tubeGeo, tubeM); tube.scale.set(0.028, 0.001, 0.028); tube.position.set(0, 2.2, 0);
  const gam = [0, 1].map(() => { const g = new THREE.Mesh(sph, new THREE.MeshStandardMaterial({ color: 0xd69a2d, emissive: 0xd69a2d, emissiveIntensity: 0.4 })); g.scale.setScalar(0.05); g.visible = false; return g; });
  fl.add(pollen, tube, ...gam);
  const A = new THREE.Vector3(0.77, 1.62, 0), S = new THREE.Vector3(0, 2.36, 0);
  let pT = 0, tP = 0, gT = 0;
  const ex = [0, 0, 0, 0];

  // سحب للتدوير + نقر للاختيار
  let drag = false, moved = 0, lx = 0, ly = 0, vy = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const down = (e: PointerEvent) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; el.setPointerCapture?.(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    moved += Math.abs(dx) + Math.abs(dy);
    lx = e.clientX; ly = e.clientY;
    fl.rotation.y += dx * 0.012;
    fl.rotation.x = Math.max(-0.5, Math.min(0.9, fl.rotation.x + dy * 0.006));
    vy = dx * 0.012;
  };
  const up = (e: PointerEvent) => {
    drag = false;
    if (moved < 6) {
      const r = renderer.domElement.getBoundingClientRect();
      v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(fl.children, true)[0];
      let o: any = hit?.object;
      while (o && !o.userData.part) o = o.parent;
      if (o) { ctl.current.sel = o.userData.part; ctl.current.onPick(o.userData.part); }
    }
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", () => (drag = false));
  el.style.cursor = "grab";

  return {
    theme(dark) {
      const p = dark ? PAL.dark : PAL.light;
      mats.calyx.forEach((m) => m.color.setHex(p.calyx));
      mats.corolla.forEach((m) => m.color.setHex(p.corolla));
      filM.color.setHex(p.fil); antM.color.setHex(p.anther);
      mats.gynoecium[0].color.setHex(p.ovary); mats.gynoecium[1].color.setHex(p.style); mats.gynoecium[2].color.setHex(p.style);
      pollen.material.color.setHex(p.anther); (pollen.material as any).emissive.setHex(p.anther);
      tubeM.color.setHex(p.anther);
    },
    update(t, dt) {
      const k = Math.min(1, dt * 5);
      const e = ctl.current.explode;
      ex[0] = lerp(ex[0], -1.5 * e, k); ex[1] = lerp(ex[1], -0.6 * e, k); ex[2] = lerp(ex[2], 0.5 * e, k); ex[3] = lerp(ex[3], 1.5 * e, k);
      groups.calyx.position.y = ex[0]; groups.corolla.position.y = ex[1]; groups.androecium.position.y = ex[2]; groups.gynoecium.position.y = ex[3];
      if (!drag) { fl.rotation.y += vy; vy *= 0.92; }
      const s = ctl.current.step;
      pT = lerp(pT, s >= 1 ? 1 : 0, Math.min(1, dt * 1.6));
      tP = lerp(tP, s >= 2 ? 1 : 0, Math.min(1, dt * 1.2));
      gT = lerp(gT, s >= 3 ? 1 : 0, Math.min(1, dt * 1.3));
      pollen.position.lerpVectors(A, S, pT);
      pollen.position.y += Math.sin(Math.PI * pT) * 0.45;
      pollen.visible = s > 0 || pT > 0.01;
      tube.scale.y = Math.max(0.001, 1.75 * tP);
      gam.forEach((g, i) => {
        g.visible = s >= 2;
        const y = lerp(2.2, 0.45 - i * 0.05, Math.max(tP * 0.5, gT) * (s >= 3 ? 1 : tP));
        g.position.set(i * 0.05 - 0.025, y, 0);
      });
      ["calyx", "corolla", "androecium", "gynoecium"].forEach((p) => {
        const on = ctl.current.sel === p;
        const v = on ? 0.25 + 0.15 * Math.sin(t * 4) : 0;
        mats[p].forEach((m) => { m.emissive.setHex(on ? 0xd69a2d : 0x000000); m.emissiveIntensity = v; });
      });
    },
    dispose() {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    },
  };
}

function FlowerFallback() {
  return (
    <svg viewBox="0 0 260 300" style={{ height: "100%", maxHeight: 300 }} role="img" aria-label="رسم ثابت للزهرة">
      <rect x="124" y="150" width="12" height="130" fill="var(--em)" rx="6" />
      {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="130" cy="92" rx="22" ry="48" fill="color-mix(in srgb, var(--te) 55%, transparent)" stroke="var(--te)" strokeWidth="2" transform={`rotate(${r} 130 140)`} />)}
      <circle cx="130" cy="140" r="16" fill="var(--am)" />
      <rect x="127" y="96" width="6" height="44" fill="var(--ink)" />
      {[-30, 30].map((x) => <line key={x} x1="130" y1="140" x2={130 + x} y2="100" stroke="var(--ink2)" strokeWidth="3" />)}
    </svg>
  );
}

const JOURNEY = [
  { what: "حبوب اللقاح (ن) ناضجة داخل المتك.", why: "المتك ينتج حبوب اللقاح من الخلايا الأم بالانقسام الميوزي ثم الميتوزي.", p: "n", proc: "" },
  { what: "التلقيح: تنتقل حبة اللقاح وتستقر على الميسم.", why: "سطح الميسم لزج فيلتقط حبوب اللقاح. هذا تلقيح وليس إخصاباً.", p: "n", proc: "" },
  { what: "تنبت حبة اللقاح وتنمو أنبوبة لقاح عبر القلم نحو المبيض، وتنقسم النواة التناسلية إلى مشيجين مذكرين.", why: "النواة الأنبوبية توجّه نمو الأنبوبة، والنواة التناسلية تنقسم ميتوزياً.", p: "n", proc: "ميتوزي" },
  { what: "تدخل الأنبوبة من النقير وتفرغ المشيجين المذكرين في الكيس الجنيني.", why: "النقير ثقب صغير في البويضة هو المدخل.", p: "n", proc: "" },
  { what: "الإخصاب الأول: مشيج مذكر (ن) + البويضة (ن) ← زيجوت (2ن).", why: "ينمو الزيجوت إلى جنين.", p: "2n", proc: "إخصاب" },
  { what: "الاندماج الثلاثي: مشيج مذكر ثانٍ (ن) + النواة الثانوية (2ن) ← نواة الإندوسبيرم (3ن).", why: "الإندوسبيرم نسيج مغذٍّ للجنين، ويسمى هذا الحدث مع الإخصاب الأول الإخصاب المزدوج.", p: "3n", proc: "إخصاب" },
];

function OvuleSection({ s }: { s: number }) {
  const sy = s >= 4;
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="مقطع في البويضة والكيس الجنيني" style={{ width: "100%" }}>
      <ellipse cx="150" cy="175" rx="82" ry="112" fill="color-mix(in srgb, var(--em) 8%, var(--bg))" stroke="var(--em)" strokeWidth="3" />
      <ellipse cx="150" cy="180" rx="52" ry="82" fill="var(--bg)" stroke="var(--ink2)" strokeWidth="1.6" />
      <rect x="140" y="52" width="20" height="14" fill="var(--bg)" />
      <text x="206" y="62" style={{ fontSize: 11, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>النقير</text>
      <path d="M150 6V112" fill="none" stroke="var(--am)" strokeWidth="7" strokeLinecap="round" strokeDasharray="110" style={{ strokeDashoffset: s >= 3 ? 0 : 110, transition: "stroke-dashoffset 1.1s" }} />
      <text x="164" y="18" style={{ fontSize: 11, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>أنبوبة اللقاح</text>
      {[[128, 124], [172, 124]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="7" fill="none" stroke="var(--em)" strokeWidth="2" />)}
      <g className="sim-g" style={{ transform: "translate(150px,138px)" }}>
        <circle r={sy ? 11 : 9} fill={sy ? "var(--em)" : "none"} stroke="var(--te)" strokeWidth="3" style={{ transition: "all .6s" }} />
      </g>
      <text x="196" y="142" style={{ fontSize: 11, fontFamily: "Zain", fontWeight: 800, fill: "var(--te)" }}>{sy ? "زيجوت 2ن" : "بويضة ن"}</text>
      {s < 5 ? [[141, 190], [159, 190]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="8" fill="none" stroke="var(--em)" strokeWidth="2" />) : (
        <g><circle cx="150" cy="190" r="13" fill="var(--em)" stroke="var(--am)" strokeWidth="3" className="pop" /><circle cx="150" cy="190" r="19" fill="none" stroke="var(--am)" strokeWidth="2" className="pop" /></g>
      )}
      <text x="198" y="194" style={{ fontSize: 11, fontFamily: "Zain", fontWeight: 800, fill: "var(--em)" }}>{s >= 5 ? "إندوسبيرم 3ن" : "نواتان قطبيتان"}</text>
      {[[124, 246], [150, 254], [176, 246]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="6" fill="none" stroke="var(--ink2)" strokeWidth="1.8" />)}
      <text x="196" y="258" style={{ fontSize: 11, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>سمتيات</text>
      {[0, 1].map((i) => {
        const pos = s < 3 ? [150 + (i ? 7 : -7), -20] : s === 3 ? [150 + (i ? 9 : -9), 92 + i * 6] : s === 4 ? (i === 0 ? [150, 138] : [158, 100]) : (i === 0 ? [150, 138] : [150, 190]);
        return (
          <g key={i} className="sim-g" style={{ transform: `translate(${pos[0]}px,${pos[1]}px)`, opacity: s >= 3 && !(s >= 4 && i === 0) ? 1 : 0, transitionDuration: "1.1s" }}>
            <circle r="5.5" fill="var(--am)" stroke="var(--ink)" strokeWidth="1.2" />
          </g>
        );
      })}
    </svg>
  );
}

export function FlowerLab() {
  const { theme } = useStore();
  const [explode, setExplode] = useState(0);
  const st = useStepper(6, 3400);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const ctl = useRef<Ctl>({ explode: 0, step: 0, sel: null, onPick: () => {} });
  ctl.current.explode = st.i > 0 ? 0 : explode;
  ctl.current.step = st.i;
  ctl.current.onPick = (p) => setInfo(FLOWER_PARTS[p]);
  const j = JOURNEY[st.i];
  return (
    <SimFrame title="مختبر الزهرة التفاعلي" fig="3-8" note="اسحب الزهرة لتدويرها، وانقر على أي محيط لتظهر بطاقته. زر «رحلة حبة اللقاح» يشغّل التلقيح فالإخصاب المزدوج.">
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">
          <div className="glass overflow-hidden" style={{ borderRadius: 18 }}>
            <ThreeStage build={(c) => buildFlower(c, ctl)} dark={theme === "dark"} fallback={<FlowerFallback />} label="زهرة ثلاثية الأبعاد قابلة للتدوير والتفكيك" className="h-[360px] sm:h-[440px] w-full" />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label htmlFor="exp" className="fu font-extrabold whitespace-nowrap flex items-center gap-1"><Icon n="layers" size={20} /> فكّ الزهرة</label>
            <input id="exp" type="range" min={0} max={1} step={0.01} value={explode} disabled={st.i > 0} onChange={(e) => setExplode(+e.target.value)} aria-label="فك الزهرة إلى محيطاتها" />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(FLOWER_PARTS).map(([k, v]) => (
              <button key={k} className="chip" onClick={() => { ctl.current.sel = k; setInfo(v); }}>{v.t.split(" (")[0]}</button>
            ))}
          </div>
          <InfoCard info={info} onClose={() => { setInfo(null); ctl.current.sel = null; }} />
        </div>
        <div className="min-w-0">
          <div className="eyebrow mb-1">مقطع في البويضة والكيس الجنيني</div>
          <div className="solid p-2" style={{ borderRadius: 14 }}><OvuleSection s={st.i} /></div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-am" onClick={() => { st.go(0); setTimeout(() => st.play(), 30); }}><Icon n="flower" size={20} /> رحلة حبة اللقاح</button>
          </div>
        </div>
      </div>
      <div className="mt-4"><SimControls st={st} label="مرحلة الرحلة" /></div>
      <Narr what={j.what} why={j.why} p={j.p} proc={j.proc} />
      {st.i >= 4 && <p className="mt-3"><TermTag /> الإخصاب المزدوج = إخصاب البويضة ← زيجوت 2ن + اندماج ثلاثي ← إندوسبيرم 3ن.</p>}
    </SimFrame>
  );
}
