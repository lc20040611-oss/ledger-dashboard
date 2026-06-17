type ExpenseCategoryDatum = {
  category: string;
  amountInCents: number;
  ratio: number;
  color: string;
};

type DailyTrendDatum = {
  date: string;
  label: string;
  incomeInCents: number;
  expenseInCents: number;
};

type ExpensePieChartProps = {
  data: ExpenseCategoryDatum[];
  totalExpenseInCents: number;
  formatCurrency: (amountInCents: number) => string;
};

type TrendLineChartProps = {
  data: DailyTrendDatum[];
  formatCurrency: (amountInCents: number) => string;
};

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;

  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle);
  const end = polarToCartesian(centerX, centerY, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    `M ${centerX} ${centerY}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function buildLinePath(points: Array<{ x: number; y: number }>) {
  return points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(" ");
}

export function ExpensePieChart({
  data,
  totalExpenseInCents,
  formatCurrency,
}: ExpensePieChartProps) {
  if (data.length === 0 || totalExpenseInCents <= 0) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-500">
        本月还没有支出数据，饼图会在产生支出后自动显示。
      </div>
    );
  }

  const segments = data.map((item, index) => {
    const startAngle =
      data
        .slice(0, index)
        .reduce((sum, current) => sum + current.ratio, 0) * 360;
    const endAngle = startAngle + item.ratio * 360;

    return {
      ...item,
      startAngle,
      endAngle,
    };
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center">
      <div className="mx-auto flex w-full max-w-[240px] flex-col items-center">
        <svg viewBox="0 0 220 220" className="h-[220px] w-[220px] drop-shadow-sm">
          <circle cx="110" cy="110" r="76" fill="#f8fafc" />
          {segments.map((item) => {
            if (item.ratio >= 0.9999) {
              return (
                <circle
                  key={item.category}
                  cx="110"
                  cy="110"
                  r="96"
                  fill={item.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              );
            }

            return (
              <path
                key={item.category}
                d={describeArc(110, 110, 96, item.startAngle, item.endAngle)}
                fill={item.color}
                stroke="#ffffff"
                strokeWidth="2"
              />
            );
          })}
          <circle cx="110" cy="110" r="54" fill="white" />
          <text
            x="110"
            y="102"
            textAnchor="middle"
            className="fill-slate-400 text-[10px] uppercase tracking-[0.24em]"
          >
            支出总额
          </text>
          <text
            x="110"
            y="126"
            textAnchor="middle"
            className="fill-slate-950 text-[14px] font-semibold"
          >
            {formatCurrency(totalExpenseInCents)}
          </text>
        </svg>
      </div>

      <div className="grid gap-3">
        {data.map((item) => (
          <div
            key={item.category}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <div>
                <p className="text-sm font-medium text-slate-900">{item.category}</p>
                <p className="text-xs text-slate-500">
                  {(item.ratio * 100).toFixed(1)}%
                </p>
              </div>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {formatCurrency(item.amountInCents)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendLineChart({
  data,
  formatCurrency,
}: TrendLineChartProps) {
  const width = 720;
  const height = 280;
  const padding = { top: 24, right: 20, bottom: 34, left: 20 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(
    1,
    ...data.flatMap((item) => [item.incomeInCents, item.expenseInCents]),
  );
  const yTicks = 4;

  const pointsFor = (key: "incomeInCents" | "expenseInCents") =>
    data.map((item, index) => {
      const x =
        padding.left +
        (data.length === 1 ? chartWidth / 2 : (chartWidth / (data.length - 1)) * index);
      const y =
        padding.top + chartHeight - (item[key] / maxValue) * chartHeight;

      return { x, y };
    });

  const incomePoints = pointsFor("incomeInCents");
  const expensePoints = pointsFor("expenseInCents");
  const incomePath = buildLinePath(incomePoints);
  const expensePath = buildLinePath(expensePoints);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span>收入</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <span>支出</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[680px] w-full"
          role="img"
          aria-label="按日期统计的收入和支出趋势图"
        >
          {Array.from({ length: yTicks + 1 }).map((_, index) => {
            const ratio = index / yTicks;
            const y = padding.top + chartHeight * ratio;
            const tickValue = Math.round(maxValue * (1 - ratio));

            return (
              <g key={index}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 6"
                />
                <text
                  x={width - padding.right}
                  y={y - 6}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px]"
                >
                  {formatCurrency(tickValue)}
                </text>
              </g>
            );
          })}

          <path
            d={incomePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={expensePath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {incomePoints.map((point, index) => (
            <circle
              key={`income-${data[index]?.date ?? index}`}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}

          {expensePoints.map((point, index) => (
            <circle
              key={`expense-${data[index]?.date ?? index}`}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}

          {data.map((item, index) => {
            const x =
              padding.left +
              (data.length === 1
                ? chartWidth / 2
                : (chartWidth / (data.length - 1)) * index);

            return (
              <text
                key={item.date}
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[11px]"
              >
                {item.label}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data.slice(-4).map((item) => (
          <div
            key={item.date}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              {item.label}
            </p>
            <div className="mt-3 flex items-center justify-between gap-4 text-sm">
              <span className="text-slate-500">收入</span>
              <span className="font-medium text-emerald-700">
                {formatCurrency(item.incomeInCents)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between gap-4 text-sm">
              <span className="text-slate-500">支出</span>
              <span className="font-medium text-amber-700">
                {formatCurrency(item.expenseInCents)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
