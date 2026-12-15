import type {
  BarChartVisual,
  LineChartVisual,
  MapItem,
  MapVisual,
  PieChartVisual,
  ProcessVisual,
  TableVisual,
  Task1VisualSpec,
} from '@/lib/types';

const PALETTE = [
  '#2547eb', // brand blue
  '#d97706', // amber / gold
  '#059669', // emerald
  '#dc2626', // rose / red
  '#7c3aed', // violet
  '#0284c7', // sky
];

const MAP_TONE: Record<MapItem['tone'], { fill: string; stroke: string; text: string }> = {
  water: { fill: '#dbeafe', stroke: '#3b82f6', text: '#1e40af' },
  green: { fill: '#dcfce7', stroke: '#16a34a', text: '#166534' },
  sand: { fill: '#fef3c7', stroke: '#d97706', text: '#92400e' },
  building: { fill: '#e0e7ff', stroke: '#4f46e5', text: '#312e81' },
  sport: { fill: '#fce7f3', stroke: '#db2777', text: '#9d174d' },
  parking: { fill: '#e2e8f0', stroke: '#64748b', text: '#334155' },
  farm: { fill: '#ecfccb', stroke: '#65a30d', text: '#3f6212' },
};

export function Task1Visual({ visual }: { visual: Task1VisualSpec }) {
  return (
    <figure className="my-4 overflow-hidden rounded-2xl border border-ink-200/80 bg-white p-4 shadow-soft sm:p-5 dark:border-white/10 dark:bg-ink-900/70">
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-100 pb-2.5 dark:border-white/10">
        <span className="font-display text-[15px] font-semibold text-ink-900 dark:text-white">
          {visual.title}
        </span>
        {'unit' in visual && visual.unit ? (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
            Đơn vị: {visual.unit}
          </span>
        ) : null}
        {visual.kind === 'table' && visual.subtitle ? (
          <span className="text-[11px] text-ink-500 dark:text-ink-400">{visual.subtitle}</span>
        ) : null}
      </figcaption>

      {visual.kind === 'line' ? <LineChart visual={visual} /> : null}
      {visual.kind === 'bar' ? <BarChart visual={visual} /> : null}
      {visual.kind === 'pie' ? <PieCharts visual={visual} /> : null}
      {visual.kind === 'table' ? <DataTable visual={visual} /> : null}
      {visual.kind === 'process' ? <ProcessDiagram visual={visual} /> : null}
      {visual.kind === 'map' ? <MapComparison visual={visual} /> : null}
    </figure>
  );
}

// ------------------------------------------------------------------ Line ----

function LineChart({ visual }: { visual: LineChartVisual }) {
  const width = 640;
  const height = 270;
  const pad = { top: 20, right: 28, bottom: 38, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const ticks: number[] = [];
  for (let v = 0; v <= visual.yMax; v += visual.yStep) ticks.push(v);

  const xAt = (i: number) =>
    visual.labels.length === 1
      ? pad.left + plotW / 2
      : pad.left + (i / (visual.labels.length - 1)) * plotW;
  const yAt = (val: number) => pad.top + plotH - (val / visual.yMax) * plotH;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {visual.series.map((s, idx) => (
          <span key={s.name} className="inline-flex items-center gap-1.5 font-medium text-ink-700 dark:text-ink-200">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
            />
            {s.name}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full text-ink-600 dark:text-ink-300"
        role="img"
        aria-label={visual.title}
      >
        {ticks.map((t) => {
          const y = yAt(t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity={t === 0 ? 0.35 : 0.14}
                strokeDasharray={t === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="currentColor"
                opacity={0.75}
              >
                {t.toLocaleString('en-US')}
              </text>
            </g>
          );
        })}

        {visual.labels.map((label, i) => (
          <text
            key={label}
            x={xAt(i)}
            y={height - 12}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="600"
            fill="currentColor"
            opacity={0.85}
          >
            {label}
          </text>
        ))}

        {visual.series.map((s, sIdx) => {
          const color = PALETTE[sIdx % PALETTE.length];
          const points = s.values.map((v, i) => ({ x: xAt(i), y: yAt(v), v }));
          const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

          return (
            <g key={s.name}>
              <path
                d={pathD}
                fill="none"
                stroke={color}
                strokeWidth="2.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {points.map((p, i) => (
                <g key={`${s.name}-${i}`}>
                  <circle cx={p.x} cy={p.y} r="4.2" fill={color} stroke="#ffffff" strokeWidth="1.5" />
                  <text
                    x={p.x}
                    y={p.y - 9}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill={color}
                  >
                    {p.v.toLocaleString('en-US')}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ------------------------------------------------------------------- Bar ----

function BarChart({ visual }: { visual: BarChartVisual }) {
  const width = 660;
  const height = 275;
  const pad = { top: 22, right: 20, bottom: 44, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const ticks: number[] = [];
  for (let v = 0; v <= visual.yMax; v += visual.yStep) ticks.push(v);

  const groupW = plotW / visual.categories.length;
  const seriesCount = visual.series.length;
  const innerPad = groupW * 0.16;
  const barGap = 4;
  const barW = Math.min(34, (groupW - innerPad * 2 - barGap * (seriesCount - 1)) / seriesCount);
  const clusterW = barW * seriesCount + barGap * (seriesCount - 1);

  const yAt = (val: number) => pad.top + plotH - (val / visual.yMax) * plotH;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {visual.series.map((s, idx) => (
          <span key={s.name} className="inline-flex items-center gap-1.5 font-medium text-ink-700 dark:text-ink-200">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
            />
            {s.name}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full text-ink-600 dark:text-ink-300"
        role="img"
        aria-label={visual.title}
      >
        {ticks.map((t) => {
          const y = yAt(t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity={t === 0 ? 0.35 : 0.14}
                strokeDasharray={t === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="currentColor"
                opacity={0.75}
              >
                {t}
              </text>
            </g>
          );
        })}

        {visual.categories.map((cat, cIdx) => {
          const groupCenter = pad.left + groupW * cIdx + groupW / 2;
          const startX = groupCenter - clusterW / 2;
          const words = cat.split(' ');
          const twoLines = cat.length > 14 && words.length >= 2;
          const mid = Math.ceil(words.length / 2);

          return (
            <g key={cat}>
              {visual.series.map((s, sIdx) => {
                const val = s.values[cIdx];
                const x = startX + sIdx * (barW + barGap);
                const y = yAt(val);
                const barH = Math.max(1, pad.top + plotH - y);
                const color = PALETTE[sIdx % PALETTE.length];

                return (
                  <g key={`${cat}-${s.name}`}>
                    <rect x={x} y={y} width={barW} height={barH} rx="3" fill={color} fillOpacity={0.9} />
                    <text
                      x={x + barW / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="currentColor"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {twoLines ? (
                <text
                  x={groupCenter}
                  y={height - 20}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="currentColor"
                  opacity={0.85}
                >
                  <tspan x={groupCenter} dy="0">
                    {words.slice(0, mid).join(' ')}
                  </tspan>
                  <tspan x={groupCenter} dy="13">
                    {words.slice(mid).join(' ')}
                  </tspan>
                </text>
              ) : (
                <text
                  x={groupCenter}
                  y={height - 14}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="currentColor"
                  opacity={0.85}
                >
                  {cat}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {visual.note ? (
        <p className="mt-2 text-[11.5px] italic text-ink-500 dark:text-ink-400">{visual.note}</p>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------- Pie ----

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function pieArcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function PieCharts({ visual }: { visual: PieChartVisual }) {
  const legendNames = visual.charts[0]?.slices.map((s) => s.name) ?? [];
  const colorByName = new Map(legendNames.map((n, i) => [n, PALETTE[i % PALETTE.length]]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {legendNames.map((name) => (
          <span key={name} className="inline-flex items-center gap-1.5 font-medium text-ink-700 dark:text-ink-200">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: colorByName.get(name) }}
            />
            {name}
          </span>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {visual.charts.map((chart) => {
          const total = chart.slices.reduce((sum, s) => sum + s.value, 0) || 100;
          let angle = 0;

          return (
            <div
              key={chart.label}
              className="flex flex-col items-center rounded-xl border border-ink-100 bg-ink-50/50 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]"
            >
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-700 dark:text-ink-200">
                {chart.label}
              </p>
              <svg viewBox="0 0 210 210" className="h-44 w-44" role="img" aria-label={chart.label}>
                {chart.slices.map((slice) => {
                  const sweep = (slice.value / total) * 360;
                  const start = angle;
                  const end = angle + sweep;
                  const mid = start + sweep / 2;
                  angle = end;
                  const labelPos = polarToCartesian(105, 105, 62, mid);
                  const fill = colorByName.get(slice.name) ?? PALETTE[0];

                  return (
                    <g key={slice.name}>
                      <path
                        d={pieArcPath(105, 105, 92, start, end - 0.35)}
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      {slice.value >= 7 ? (
                        <text
                          x={labelPos.x}
                          y={labelPos.y + 4}
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="700"
                          fill="#ffffff"
                        >
                          {slice.value}%
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
              <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-ink-600 dark:text-ink-300">
                {chart.slices.map((slice) => (
                  <span key={slice.name}>
                    {slice.name}: <strong>{slice.value}%</strong>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {visual.companionTable ? (
        <div className="overflow-x-auto rounded-xl border border-ink-200/80 dark:border-white/10">
          {visual.companionTable.title ? (
            <p className="border-b border-ink-200/70 bg-ink-50/90 px-3.5 py-2 text-xs font-semibold text-ink-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-ink-200">
              {visual.companionTable.title}
            </p>
          ) : null}
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-ink-50/70 dark:bg-white/[0.04]">
                {visual.companionTable.headers.map((header) => (
                  <th
                    key={header}
                    className="border-b border-ink-200/70 px-3.5 py-2 font-semibold text-ink-700 dark:border-white/10 dark:text-ink-200"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.companionTable.rows.map((row, idx) => (
                <tr key={idx} className="odd:bg-white even:bg-ink-50/40 dark:odd:bg-transparent dark:even:bg-white/[0.02]">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`border-b border-ink-100 px-3.5 py-2 tabular-nums text-ink-800 last:border-b-0 dark:border-white/[0.06] dark:text-ink-100 ${
                        cIdx === 0 ? 'font-medium' : ''
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

// ----------------------------------------------------------------- Table ----

function DataTable({ visual }: { visual: TableVisual }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-ink-200/80 dark:border-white/10">
      <table className="w-full min-w-[460px] border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="bg-ink-50 dark:bg-white/[0.06]">
            {visual.headers.map((header, idx) => (
              <th
                key={header}
                className={`border-b border-ink-200/80 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-ink-600 dark:border-white/10 dark:text-ink-200 ${
                  idx > 0 ? 'text-right' : ''
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="odd:bg-white even:bg-ink-50/50 dark:odd:bg-transparent dark:even:bg-white/[0.03]"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`border-b border-ink-100 px-3.5 py-2.5 tabular-nums text-ink-800 dark:border-white/[0.06] dark:text-ink-100 ${
                    cIdx === 0 ? 'font-semibold text-ink-900 dark:text-white' : 'text-right'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --------------------------------------------------------------- Process ----

function ProcessDiagram({ visual }: { visual: ProcessVisual }) {
  const isCycle = visual.mode === 'cyclical';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200">
          {isCycle ? 'Quy trình tuần hoàn (Cyclical)' : 'Quy trình tuyến tính (Linear)'}
        </span>
        <span className="text-ink-500 dark:text-ink-400">{visual.steps.length} giai đoạn</span>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {visual.steps.map((step, idx) => {
          const isLast = idx === visual.steps.length - 1;
          return (
            <li
              key={`${step.label}-${idx}`}
              className="relative flex flex-col rounded-xl border border-ink-200/80 bg-ink-50/60 p-3 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white dark:bg-brand-500">
                  {idx + 1}
                </span>
                {!isLast ? (
                  <span className="text-xs font-bold text-brand-500 dark:text-brand-300" aria-hidden>
                    →
                  </span>
                ) : isCycle ? (
                  <span
                    className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200"
                    title="Quay lại bước 1"
                  >
                    ↻ Bước 1
                  </span>
                ) : (
                  <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-700 dark:bg-gold-400/20 dark:text-gold-200">
                    Kết thúc
                  </span>
                )}
              </div>
              <p className="mt-2 text-[13px] font-semibold leading-snug text-ink-900 dark:text-white">
                {step.label}
              </p>
              {step.detail ? (
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-600 dark:text-ink-300">
                  {step.detail}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {isCycle ? (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-emerald-400/70 bg-emerald-50/60 px-3.5 py-2 text-xs text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          <span className="font-bold" aria-hidden>
            ↻
          </span>
          <span>
            {visual.cycleLabel ??
              'Chu trình khép kín: sau giai đoạn cuối, vòng lặp quay lại bước 1.'}
          </span>
        </div>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------- Map ----

function MapComparison({ visual }: { visual: MapVisual }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-4 md:grid-cols-2">
        {visual.panels.map((panel) => (
          <div
            key={panel.label}
            className="rounded-xl border border-ink-200/80 bg-ink-50/50 p-3 dark:border-white/10 dark:bg-white/[0.02]"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-800 dark:text-ink-100">
                {panel.label}
              </p>
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-600 shadow-sm dark:bg-white/10 dark:text-ink-200">
                ↑ N
              </span>
            </div>

            <svg
              viewBox="0 0 320 210"
              className="h-auto w-full rounded-lg border border-ink-200/70 bg-[#fafaf7] dark:border-white/10 dark:bg-ink-950/70"
              role="img"
              aria-label={`${visual.title} — ${panel.label}`}
            >
              {panel.items.map((item, idx) => {
                const style = MAP_TONE[item.tone];
                const lines = item.label.split('\n');
                const centerX = item.x + item.w / 2;
                const centerY = item.y + item.h / 2 - (lines.length - 1) * 6;

                return (
                  <g key={`${item.label}-${idx}`}>
                    <rect
                      x={item.x}
                      y={item.y}
                      width={item.w}
                      height={item.h}
                      rx="6"
                      fill={style.fill}
                      stroke={style.stroke}
                      strokeWidth={item.changed ? '2' : '1.4'}
                      strokeDasharray={item.changed ? '4 2' : undefined}
                    />
                    <text
                      x={centerX}
                      y={centerY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={style.text}
                    >
                      {lines.map((line, lIdx) => (
                        <tspan key={lIdx} x={centerX} dy={lIdx === 0 ? 0 : 12}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              })}

              {(panel.paths ?? []).map((p, idx) => (
                <g key={idx}>
                  <path
                    d={p.d}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth={p.dashed ? '2.5' : '4'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={p.dashed ? '6 4' : undefined}
                  />
                  {p.label ? (
                    <text
                      x={p.labelX ?? 160}
                      y={p.labelY ?? 195}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#475569"
                    >
                      {p.label}
                    </text>
                  ) : null}
                </g>
              ))}
            </svg>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-ink-500 dark:text-ink-400">
        Ghi chú: khung viền nét đứt biểu thị hạng mục mới xây hoặc thay thế so với mốc ban đầu.
      </p>
    </div>
  );
}
