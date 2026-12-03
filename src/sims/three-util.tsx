import { ReactNode, useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface Ctx { THREE: typeof THREE; scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; el: HTMLElement }
export interface Api { update(t: number, dt: number): void; theme?(dark: boolean): void; dispose?(): void }

export const hex = (dark: boolean, l: number, d: number) => (dark ? d : l);

function weakDevice() {
  if (typeof window === "undefined") return false;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const cores = (navigator as any).hardwareConcurrency ?? 4;
  return !!reduce || cores <= 2;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ThreeStage({ build, dark, fallback, className = "", style, label }: {
  build: (c: Ctx) => Api; dark: boolean; fallback: ReactNode; className?: string; style?: React.CSSProperties; label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const darkRef = useRef(dark);
  darkRef.current = dark;
  const [weak] = useState(weakDevice);
  const [forced, setForced] = useState(false);
  const [broken, setBroken] = useState(false);
  const use3d = (!weak || forced) && !broken;

  useEffect(() => {
    if (!use3d) return;
    const el = ref.current;
    if (!el) return;
    if (!hasWebGL()) { setBroken(true); return; }
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setBroken(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const cv = renderer.domElement;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;display:block";
    el.appendChild(cv);
    let a: Api;
    try {
      a = build({ THREE, scene, camera, renderer, el });
      a.theme?.(darkRef.current);
    } catch {
      renderer.dispose();
      cv.remove();
      setBroken(true);
      return;
    }
    api.current = a;
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    let raf = 0, last = performance.now(), inView = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      try {
        a.update(now / 1000, dt);
        renderer.render(scene, camera);
      } catch {
        cancelAnimationFrame(raf);
        raf = 0;
        inView = false;
        setBroken(true);
      }
    };
    const sync = () => {
      const run = inView && !document.hidden;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.01 });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      a.dispose?.();
      scene.traverse((o: any) => {
        o.geometry?.dispose?.();
        const m = o.material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m?.dispose?.();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      cv.remove();
      api.current = null;
    };
  }, [use3d]);

  useEffect(() => { api.current?.theme?.(dark); }, [dark]);

  return (
    <div className={`relative ${className}`} style={style} role="img" aria-label={label}>
      {use3d ? <div ref={ref} className="absolute inset-0" /> : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-3">
          <div className="w-full h-full min-h-0 flex-1 flex items-center justify-center">{fallback}</div>
          {weak && !broken && <button className="btn" onClick={() => setForced(true)}>تشغيل المشهد ثلاثي الأبعاد</button>}
        </div>
      )}
    </div>
  );
}

export const ss = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
