"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  REGISTRATION_TREND,
  REVENUE_TREND,
  ACCOMMODATION_OCCUPANCY,
  MEAL_STATS,
} from "@/lib/demo";

const NAVY = "#1a3459";
const BRAND = "#25baec";
const GREEN = "#118641";
const ORANGE = "#f48526";

const axis = {
  tick: { fill: "#6683ac", fontSize: 12, fontWeight: 600 },
  axisLine: false as const,
  tickLine: false as const,
};

function TipCard({
  active,
  payload,
  label,
  fmt,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color?: string }[];
  label?: string;
  fmt?: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-navy-100 bg-white px-3 py-2 shadow-lift">
      {label && <p className="mb-1 text-xs font-bold text-navy-900">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-xs font-medium text-navy-600">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-bold text-navy-900">{fmt ? fmt(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function RegistrationChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={REGISTRATION_TREND} margin={{ left: -18, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BRAND} stopOpacity={0.35} />
            <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="4 4" stroke="#e6ecf5" vertical={false} />
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} width={44} />
        <Tooltip content={<TipCard />} />
        <Area
          type="monotone"
          dataKey="couples"
          name="Couples"
          stroke={BRAND}
          strokeWidth={3}
          fill="url(#regFill)"
          dot={false}
          activeDot={{ r: 5, fill: BRAND }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RevenueChart() {
  const fmt = (n: number) => `$${(n / 1000).toFixed(0)}k`;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={REVENUE_TREND} margin={{ left: -12, right: 8, top: 8 }} barGap={4}>
        <CartesianGrid strokeDasharray="4 4" stroke="#e6ecf5" vertical={false} />
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} width={44} tickFormatter={fmt} />
        <Tooltip content={<TipCard fmt={(n) => `$${n.toLocaleString()}`} />} cursor={{ fill: "#f0f4fa" }} />
        <Bar dataKey="target" name="Target" fill="#dbe4f0" radius={[6, 6, 0, 0]} />
        <Bar dataKey="collected" name="Collected" fill={GREEN} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function OccupancyChart() {
  const colors = [GREEN, ORANGE, "#dbe4f0"];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={ACCOMMODATION_OCCUPANCY}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={3}
          stroke="none"
        >
          {ACCOMMODATION_OCCUPANCY.map((_, i) => (
            <Cell key={i} fill={colors[i]} />
          ))}
        </Pie>
        <Tooltip content={<TipCard fmt={(n) => `${n} rooms`} />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MealChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={MEAL_STATS} layout="vertical" margin={{ left: 8, right: 16 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="plan" {...axis} width={92} />
        <Tooltip content={<TipCard fmt={(n) => `${n} couples`} />} cursor={{ fill: "#f0f4fa" }} />
        <Bar dataKey="value" name="Couples" radius={[0, 6, 6, 0]} barSize={20}>
          {MEAL_STATS.map((_, i) => (
            <Cell key={i} fill={[NAVY, BRAND, GREEN, ORANGE][i % 4]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
