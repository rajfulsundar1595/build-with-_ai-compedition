import { ShieldCheck } from "lucide-react";
type Signal = {
  planningArea: string;
  serviceCategory: string;
  requestCount: number;
  averageConfidence: number;
};

const cells = [
  { x: 5, y: 11, w: 34, h: 27, color: "#dceae6" },
  { x: 42, y: 7, w: 50, h: 33, color: "#c4dcd5" },
  { x: 8, y: 44, w: 43, h: 39, color: "#cde2dc" },
  { x: 55, y: 47, w: 34, h: 36, color: "#e6eade" },
];

export function PlanningAreaMap({ signals, activeArea, onAreaSelect }: { signals: Signal[]; activeArea: string | null; onAreaSelect: (area: string | null) => void }) {
  const visibleSignals = activeArea ? signals.filter((signal) => signal.planningArea === activeArea) : signals;
  const uniqueAreas = Array.from(new Set(signals.map((signal) => signal.planningArea)));
  const max = Math.max(...signals.map((signal) => signal.requestCount), 1);

  return (
    <section className="overflow-hidden rounded-[26px] border border-[#d9e4de] bg-[#f8fbf8]">
      <div className="flex flex-col gap-3 border-b border-[#d9e4de] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#52766d]">Privacy-safe planning map</p>
          <h3 className="mt-1 font-display text-lg font-semibold text-[#163c38]">Demand appears only after safe aggregation</h3>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-[#e8f1ed] px-3 py-1.5 text-xs font-medium text-[#315d52]"><ShieldCheck className="h-3.5 w-3.5" /> Minimum 5 signals per view</div>
      </div>
      <div className="relative min-h-[320px] overflow-hidden bg-[#eef4f0] p-5">
        <svg viewBox="0 0 100 92" className="absolute inset-0 h-full w-full" aria-label="Schematic aggregate planning area map" role="img">
          <path d="M-4 39 C16 22, 38 62, 107 24" fill="none" stroke="#c8dad2" strokeWidth="1.7" strokeDasharray="2 2" />
          <path d="M-7 73 C20 49, 58 85, 105 57" fill="none" stroke="#d5e2dd" strokeWidth="1" />
          {cells.map((cell, index) => <rect key={index} x={cell.x} y={cell.y} width={cell.w} height={cell.h} rx="5" fill={cell.color} stroke="#ffffff" strokeWidth="1.3" />)}
          {uniqueAreas.slice(0, 4).map((area, index) => {
            const cell = cells[index];
            const count = signals.filter((signal) => signal.planningArea === area).reduce((sum, signal) => sum + signal.requestCount, 0);
            const intensity = 0.35 + (count / max) * 0.55;
            return <g key={area} className="cursor-pointer" onClick={() => onAreaSelect(activeArea === area ? null : area)}>
              <rect x={cell.x} y={cell.y} width={cell.w} height={cell.h} rx="5" fill="#12645c" opacity={intensity} />
              <text x={cell.x + cell.w / 2} y={cell.y + cell.h / 2 - 1} textAnchor="middle" fill="white" fontSize="4" fontWeight="700">{count} signals</text>
              <text x={cell.x + cell.w / 2} y={cell.y + cell.h / 2 + 6} textAnchor="middle" fill="white" fontSize="2.7">{area.slice(0, 17)}</text>
            </g>;
          })}
        </svg>
        {signals.length === 0 && <div className="absolute inset-0 grid place-items-center p-8 text-center"><div className="max-w-sm rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm"><p className="font-display text-lg font-semibold text-[#1c453e]">No public hotspot yet</p><p className="mt-2 text-sm leading-6 text-[#58716a]">JanSutra suppresses small groups and sensitive reports. Safe planning areas will appear once at least five non-sensitive requests share an area and service category.</p></div></div>}
      </div>
      {visibleSignals.length > 0 && <div className="grid gap-2 border-t border-[#d9e4de] p-4 sm:grid-cols-2">{visibleSignals.map((signal) => <button key={`${signal.planningArea}-${signal.serviceCategory}`} onClick={() => onAreaSelect(signal.planningArea)} className="rounded-xl bg-white p-3 text-left transition hover:bg-[#f4f8f5]"><p className="text-sm font-semibold text-[#244940]">{signal.planningArea}</p><p className="mt-1 text-xs text-[#6a8179]">{signal.serviceCategory} · {signal.requestCount} protected signals</p></button>)}</div>}
    </section>
  );
}
