import { useEffect, useState } from "react";
import { InfoCard, Narr, SimControls, SimFrame, normP, PLAB, useStepper } from "../components/ui";

export interface TCell {
  id: string; x: number; y: number; r: number; ry?: number;
  p?: string; label?: string; d?: string; from?: string; at?: { x: number; y: number };
  faded?: boolean; thick?: boolean; tail?: boolean; tone?: "em" | "te" | "am";
  inner?: { p: string; dx: number; dy: number }[];
}
export interface TStep { cells: TCell[]; what: string; why: string; p?: string; proc?: string }
export interface TCfg { w: number; h: number; steps: TStep[] }

const TONE = { em: "var(--em)", te: "var(--te)", am: "var(--am)" };

function Glyph({ p, r, color }: { p: string; r: number; color: string }) {
  const v = normP(p);
  return (
    <g>
      <circle r={r} fill={v === "n" ? "none" : color} stroke={color} strokeWidth="1.8" />
      {v === "3n" && <circle r={r + 3.2} fill="none" stroke={color} strokeWidth="1.3" />}
    </g>
  );
}

function CellNode({ c, start, onPick }: { c: TCell; start: { x: number; y: number }; onPick: (c: TCell) => void }) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setLive(true), 40);
    return () => clearTimeout(id);
  }, []);
  const pos = live ? { x: c.x, y: c.y } : start;
  const color = TONE[c.tone ?? "em"];
  const ry = c.ry ?? c.r;
  const ly = ry + 14 + (c.tail ? c.r * 2.4 : 0);
  return (
    <g
      className="sim-g"
      style={{ transform: `translate(${pos.x}px,${pos.y}px)`, opacity: live ? (c.faded ? 0.4 : 1) : 0, cursor: "pointer", outline: "none" }}
      role="button" tabIndex={0}
      aria-label={c.label ?? "خلية"}
      onClick={() => onPick(c)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(c); } }}
    >
      {c.tail && <path d={`M0 ${ry} q ${c.r * 0.9} ${c.r * 0.6} 0 ${c.r * 1.2} t 0 ${c.r * 1.2}`} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />}
      <ellipse rx={c.r} ry={ry} fill={`color-mix(in srgb, ${color} 12%, var(--bg))`} stroke={color} strokeWidth={c.thick ? 4.5 : 1.8} strokeDasharray={c.faded ? "4 3" : undefined} />
      {c.inner?.map((n, k) => (
        <g key={k} transform={`translate(${n.dx} ${n.dy})`}><Glyph p={n.p} r={4.6} color={color} /></g>
      ))}
      {!c.inner && c.p && <Glyph p={c.p} r={Math.min(8, c.r * 0.42)} color={color} />}
      {c.label && <text y={ly} textAnchor="middle" style={{ fontSize: 10.5, fontFamily: "Zain, sans-serif", fontWeight: 800, fill: "var(--ink)" }}>{c.label}</text>}
      {c.label && c.p && <text y={ly + 12} textAnchor="middle" style={{ fontSize: 10.5, fontFamily: "Vazirmatn, sans-serif", fontWeight: 700, fill: color }}>{PLAB[normP(c.p)]}</text>}
    </g>
  );
}

export function TreeView({ cfg, i, onPick }: { cfg: TCfg; i: number; onPick: (c: TCell) => void }) {
  const step = cfg.steps[Math.min(i, cfg.steps.length - 1)];
  const cells = step.cells;
  const find = (id?: string) => cells.find((c) => c.id === id);
  return (
    <svg viewBox={`0 0 ${cfg.w} ${cfg.h}`} role="img" aria-label="رسم متحرك للخلايا" style={{ width: "100%" }}>
      {cells.map((c) => {
        const par = find(c.from);
        return par ? <line key={"l" + c.id + i} className="fade-up" x1={par.x} y1={par.y + (par.ry ?? par.r)} x2={c.x} y2={c.y - (c.ry ?? c.r)} stroke="var(--ink2)" strokeWidth="1" strokeDasharray="3 3" /> : null;
      })}
      {cells.map((c) => {
        const par = find(c.from);
        const start = c.at ?? (par ? { x: par.x, y: par.y } : { x: c.x, y: c.y });
        return <CellNode key={c.id} c={c} start={start} onPick={onPick} />;
      })}
    </svg>
  );
}

const cellInfo = (c: TCell) => ({ t: c.label ?? "خلية", d: c.d ?? `العدد الصبغي لهذه الخلية: ${PLAB[normP(c.p ?? "2n")]}.` });

/* محاكاة بشجرة واحدة */
export function MiniSim({ title, fig, cfg, note, ms = 2600 }: { title: string; fig?: string; cfg: TCfg; note?: string; ms?: number }) {
  const st = useStepper(cfg.steps.length, ms);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const s = cfg.steps[st.i];
  return (
    <SimFrame title={title} fig={fig} note={note}>
      <div className="mx-auto" style={{ maxWidth: 460 }}><TreeView cfg={cfg} i={st.i} onPick={(c) => setInfo(cellInfo(c))} /></div>
      <SimControls st={st} />
      <Narr what={s.what} why={s.why} p={s.p} proc={s.proc} />
      <InfoCard info={info} onClose={() => setInfo(null)} />
    </SimFrame>
  );
}

/* محاكاة جنباً إلى جنب بخطوة مشتركة */
export function DualTree({ title, fig, left, right, note }: { title: string; fig?: string; left: { name: string; cfg: TCfg }; right: { name: string; cfg: TCfg }; note?: string }) {
  const n = Math.max(left.cfg.steps.length, right.cfg.steps.length);
  const st = useStepper(n, 3000);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const side = (s: { name: string; cfg: TCfg }) => {
    const step = s.cfg.steps[Math.min(st.i, s.cfg.steps.length - 1)];
    return (
      <div className="min-w-0">
        <h4 className="fu text-xl font-black text-center mb-2">{s.name}</h4>
        <div className="solid p-2" style={{ borderRadius: 14 }}><TreeView cfg={s.cfg} i={st.i} onPick={(c) => setInfo(cellInfo(c))} /></div>
        <Narr what={step.what} why={step.why} p={step.p} proc={step.proc} />
      </div>
    );
  };
  return (
    <SimFrame title={title} fig={fig} note={note}>
      <div className="grid gap-4 md:grid-cols-2">{side(left)}{side(right)}</div>
      <div className="mt-4"><SimControls st={st} /></div>
      <InfoCard info={info} onClose={() => setInfo(null)} />
    </SimFrame>
  );
}
