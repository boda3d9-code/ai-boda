import { Api, Ctx, lerp, ss, ThreeStage } from "./three-util";

const PAL = {
  light: { mem: 0x1f8a70, nuc: 0x0b5a4a, chr: 0x10221c, nucleolus: 0xbc4f2c, mito: 0xbc4f2c, ves: 0xd69a2d },
  dark: { mem: 0x3cc7a0, nuc: 0x3cc7a0, chr: 0xe7e4d6, nucleolus: 0xec8660, mito: 0xec8660, ves: 0xf3c063 },
};

function buildHero({ THREE, scene, camera, el }: Ctx): Api {
  camera.position.set(0, 0, 8.6);
  const amb = new THREE.AmbientLight(0xffffff, 0.85);
  const key = new THREE.DirectionalLight(0xffffff, 1.0);
  key.position.set(4, 5, 6);
  scene.add(amb, key);
  const root = new THREE.Group();
  scene.add(root);

  const std = (c: number, o = 1, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.05, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
  const memGeo = new THREE.SphereGeometry(1.9, 40, 28);
  const memMat = std(0x1f8a70, 0.16, 0.2);
  memMat.side = THREE.DoubleSide;
  const memA = new THREE.Mesh(memGeo, memMat);
  const memB = new THREE.Mesh(memGeo, memMat);
  root.add(memA, memB);

  const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 24), std(0x0b5a4a, 0.45, 0.3));
  const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), std(0xbc4f2c));
  nucleolus.position.set(0.35, -0.3, 0.45);
  nuc.add(nucleolus);
  root.add(nuc);

  const chMat = std(0x10221c, 1, 0.4);
  const capGeo = new THREE.CapsuleGeometry(0.075, 0.5, 4, 8);
  const scatter = [[-0.35, 0.3, 0.1], [0.3, 0.4, -0.2], [-0.25, -0.35, -0.1], [0.38, -0.2, 0.25]];
  const chrom = scatter.map((p, i) => {
    const a = new THREE.Mesh(capGeo, chMat), b = new THREE.Mesh(capGeo, chMat);
    root.add(a, b);
    return { a, b, p, y: (i - 1.5) * 0.5 };
  });

  const mitoMat = std(0xbc4f2c, 0.9, 0.4), vesMat = std(0xd69a2d, 0.95, 0.3);
  const orgs: { m: any; base: number[]; side: number }[] = [];
  const mitoGeo = new THREE.CapsuleGeometry(0.1, 0.32, 4, 8), vesGeo = new THREE.SphereGeometry(0.12, 12, 10);
  [[1.35, 0.7, 0.3], [-1.3, -0.8, 0.4], [0.9, -1.1, -0.5], [-1.15, 0.9, -0.5], [0.1, 1.45, 0.4], [-0.2, -1.4, 0.2]].forEach((p, i) => {
    const m = new THREE.Mesh(mitoGeo, mitoMat);
    m.rotation.z = i;
    root.add(m);
    orgs.push({ m, base: p, side: i % 2 ? 1 : -1 });
  });
  [[1.2, -0.2, 0.8], [-1.0, 0.1, 0.9], [0.5, 1.0, -0.9], [-0.6, -1.0, -0.9]].forEach((p, i) => {
    const m = new THREE.Mesh(vesGeo, vesMat);
    root.add(m);
    orgs.push({ m, base: p, side: i % 2 ? 1 : -1 });
  });

  let mx = 0, my = 0, tx = 0, ty = 0, sp = 0;
  const onMove = (e: PointerEvent) => { tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; };
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30));
    ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("deviceorientation", onTilt, { passive: true });
  const hero = el.closest("[data-hero]") as HTMLElement | null;
  const prog = () => {
    if (!hero) return 0;
    const r = hero.getBoundingClientRect();
    return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight)));
  };

  return {
    dispose() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    },
    theme(dark) {
      const p = dark ? PAL.dark : PAL.light;
      memMat.color.setHex(p.mem); (nuc.material as any).color.setHex(p.nuc); chMat.color.setHex(p.chr);
      (nucleolus.material as any).color.setHex(p.nucleolus); mitoMat.color.setHex(p.mito); vesMat.color.setHex(p.ves);
      memMat.opacity = dark ? 0.2 : 0.16;
    },
    update(t, dt) {
      sp += (prog() - sp) * Math.min(1, dt * 4);
      mx += (tx - mx) * Math.min(1, dt * 3);
      my += (ty - my) * Math.min(1, dt * 3);
      root.rotation.y = mx * 0.45 + Math.sin(t * 0.35) * 0.12;
      root.rotation.x = my * 0.25;
      const align = ss(0.06, 0.28, sp), sep = ss(0.32, 0.8, sp), split = ss(0.42, 1, sp);
      const d = 1.3 * split;
      memA.position.x = -d; memB.position.x = d;
      const sc = 1 - 0.2 * split;
      memA.scale.set(sc * (1 + 0.18 * ss(0.2, 0.5, sp)), sc, sc);
      memB.scale.copy(memA.scale);
      memMat.opacity = (memMat.opacity > 0.19 ? 0.2 : 0.16) + 0.0;
      const ns = 1 - ss(0.06, 0.3, sp);
      nuc.scale.setScalar(Math.max(0.001, ns));
      nuc.visible = ns > 0.01;
      nuc.rotation.y = t * 0.15;
      chrom.forEach((c, i) => {
        const bx = lerp(c.p[0], 0, align), by = lerp(c.p[1], c.y, align), bz = lerp(c.p[2], 0, align);
        const wob = Math.sin(t * 1.2 + i) * 0.015 * (1 - align);
        const off = d * 0.85 * sep;
        const yy = lerp(by, by * 0.55, sep);
        c.a.position.set(bx - off + wob, yy, bz);
        c.b.position.set(bx + off + wob, yy, bz);
        const r = lerp(0.32, 0, sep) * lerp(1, 0.2, 0);
        c.a.rotation.z = r + lerp(c.p[0] * 2, 0, align);
        c.b.rotation.z = -r + lerp(c.p[0] * 2, 0, align);
      });
      orgs.forEach((o, i) => {
        o.m.position.set(o.base[0] * (1 - 0.18 * split) + o.side * d * 0.9, o.base[1] + Math.sin(t * 0.6 + i) * 0.05, o.base[2]);
      });
    },
  };
}

export function HeroFallback() {
  return (
    <svg viewBox="0 0 320 320" style={{ width: "min(100%, 360px)", height: "auto" }} aria-hidden="true">
      <circle cx="160" cy="160" r="130" fill="color-mix(in srgb, var(--em) 10%, transparent)" stroke="var(--em)" strokeWidth="2.5" />
      <circle cx="160" cy="160" r="52" fill="color-mix(in srgb, var(--em) 25%, transparent)" stroke="var(--em)" strokeWidth="2" />
      {[[-20, -10, 20], [18, 8, -22], [-6, 22, 70]].map(([x, y, r], k) => (
        <g key={k} transform={`translate(${160 + x} ${160 + y})`}>
          <rect x="-4" y="-22" width="8" height="44" rx="4" fill="var(--ink)" transform={`rotate(${r + 14})`} />
          <rect x="-4" y="-22" width="8" height="44" rx="4" fill="var(--ink)" transform={`rotate(${r - 14})`} />
        </g>
      ))}
      <circle cx="80" cy="120" r="12" fill="var(--te)" /><circle cx="240" cy="210" r="14" fill="var(--am)" /><circle cx="110" cy="230" r="10" fill="var(--te)" />
    </svg>
  );
}

export function HeroCell({ dark }: { dark: boolean }) {
  return <ThreeStage build={buildHero} dark={dark} fallback={<HeroFallback />} label="خلية حية ثلاثية الأبعاد تدور ببطء وتنقسم عند التمرير" className="w-full h-full" />;
}
