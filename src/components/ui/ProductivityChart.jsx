import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  ChevronDown,
  Activity,
  Target,
  Clock3,
} from "lucide-react";

const chartData = {
  "7 Days": [
    { day: "Mon", completed: 18, created: 12 },
    { day: "Tue", completed: 25, created: 17 },
    { day: "Wed", completed: 21, created: 19 },
    { day: "Thu", completed: 32, created: 22 },
    { day: "Fri", completed: 28, created: 16 },
    { day: "Sat", completed: 38, created: 25 },
    { day: "Sun", completed: 35, created: 20 },
  ],
  "30 Days": [
    { day: "Week 1", completed: 25, created: 18 },
    { day: "Week 2", completed: 35, created: 24 },
    { day: "Week 3", completed: 29, created: 20 },
    { day: "Week 4", completed: 45, created: 28 },
  ],
  "90 Days": [
    { day: "Oct", completed: 28, created: 19 },
    { day: "Nov", completed: 36, created: 25 },
    { day: "Dec", completed: 48, created: 31 },
  ],
};

const periods = ["7 Days", "30 Days", "90 Days"];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[#393957] bg-[#22243D] px-4 py-3 shadow-xl">
      <p className="mb-2 text-[11px] font-semibold text-[#B8BED3]">{label}</p>

      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 py-1">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-[11px] text-[#C4C8DE]">{item.name}</span>
          <span className="ml-auto pl-4 text-[11px] font-bold text-white">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ProductivityChart() {
  const [period, setPeriod] = useState("7 Days");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const data = useMemo(() => chartData[period], [period]);

  const totalCompleted = useMemo(
    () => data.reduce((sum, item) => sum + item.completed, 0),
    [data],
  );

  const totalCreated = useMemo(
    () => data.reduce((sum, item) => sum + item.created, 0),
    [data],
  );

  const completionRate = Math.round(
    (totalCompleted / (totalCompleted + totalCreated)) * 100,
  );

  const stats = [
    {
      label: "Tasks Completed",
      value: totalCompleted,
      change: "+12.8%",
      positive: true,
      icon: Target,
      iconColor: "text-[#A78BFA]",
      iconBg: "bg-[#7547FF]/15",
    },
    {
      label: "Tasks Created",
      value: totalCreated,
      change: "+8.4%",
      positive: true,
      icon: Activity,
      iconColor: "text-[#38BDF8]",
      iconBg: "bg-[#38BDF8]/15",
    },
    {
      label: "Completion Rate",
      value: `${completionRate}%`,
      change: "+5.2%",
      positive: true,
      icon: Clock3,
      iconColor: "text-[#34D399]",
      iconBg: "bg-[#34D399]/15",
    },
  ];

  return (
    <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-base font-bold text-white">
              Productivity Overview
            </h3>
            <span className="rounded-md bg-[#34D399]/10 px-2 py-1 text-[9px] font-bold text-[#34D399]">
              LIVE
            </span>
          </div>

          <p className="mt-1 text-[11px] text-[#9296B5]">
            Track your team's productivity and task progress.
          </p>
        </div>

        {/* Period Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex h-9 items-center gap-2 rounded-xl border border-[#393957] bg-[#252640] px-3 text-[11px] font-semibold text-[#D5D7E8] transition hover:border-[#805AFF] hover:bg-[#2D2D4B]"
          >
            {period}
            <ChevronDown
              size={14}
              className={`transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-11 z-30 min-w-[120px] rounded-xl border border-[#393957] bg-[#252640] p-1.5 shadow-2xl">
              {periods.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setPeriod(item);
                    setDropdownOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-[11px] font-semibold transition ${
                    period === item
                      ? "bg-[#7547FF]/20 text-[#BCA7FF]"
                      : "text-[#C4C8DE] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-[#292A45] bg-[#20213A] p-3.5 transition hover:border-[#49416E]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-medium text-[#A0A4BF]">
                  {stat.label}
                </span>

                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.iconBg}`}
                >
                  <Icon size={16} className={stat.iconColor} />
                </div>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-2">
                <span className="font-heading text-2xl font-extrabold text-white">
                  {stat.value}
                </span>

                <span className="flex items-center gap-1 rounded-md bg-[#34D399]/10 px-1.5 py-1 text-[9px] font-bold text-[#34D399]">
                  <TrendingUp size={11} />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart Legend */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold text-[#D5D7E8]">
          Task Activity
        </p>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />
            <span className="text-[10px] text-[#A0A4BF]">Completed</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
            <span className="text-[10px] text-[#A0A4BF]">Created</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[240px] w-full sm:h-[270px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 5, left: -22, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="completedGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>

              <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#30314D"
              strokeDasharray="4 5"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9296B5", fontSize: 10 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9296B5", fontSize: 10 }}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "#555078", strokeDasharray: "4 4" }}
            />

            <Area
              type="monotone"
              dataKey="created"
              name="Created"
              stroke="#38BDF8"
              strokeWidth={2}
              fill="url(#createdGradient)"
              activeDot={{ r: 5, strokeWidth: 0 }}
            />

            <Area
              type="monotone"
              dataKey="completed"
              name="Completed"
              stroke="#8B5CF6"
              strokeWidth={2.5}
              fill="url(#completedGradient)"
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#292A45] pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7547FF]/15">
            <TrendingUp size={14} className="text-[#A78BFA]" />
          </div>
          <span className="text-[10px] text-[#A0A4BF]">
            Productivity is improving
          </span>
        </div>

        <span className="text-[10px] font-semibold text-[#BCA7FF]">
          {completionRate}% completion rate
        </span>
      </div>
    </div>
  );
}

export default ProductivityChart;
