"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { BarChart3 } from "lucide-react";
import { motion } from "framer-motion";

type UsageDay = { date: string; day: number; usage: number };
type UsageResponse = { month: string; days: UsageDay[]; totalUsage: number };

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function niceCeil(n: number) {
  if (n <= 0) return 1;
  const exp = Math.floor(Math.log10(n));
  const base = Math.pow(10, exp);
  const f = n / base;
  const niceF = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return niceF * base;
}

function toMonthKey(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

function formatMonthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-");
  return `${y}-${Number(m)}月`;
}

function buildLast12Months(endInclusive: Date) {
  const months: string[] = [];
  const end = new Date(endInclusive.getFullYear(), endInclusive.getMonth(), 1);
  for (let i = 0; i < 12; i++) {
    const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
    months.push(toMonthKey(d));
  }
  return months;
}

function isValidMonthKey(month: string) {
  return /^\d{4}-\d{2}$/.test(month);
}

function monthKeyToDate(monthKey: string) {
  const [y, m] = monthKey.split("-");
  return new Date(Number(y), Number(m) - 1, 1);
}

export function DishUsageChart({ initialMonth }: { initialMonth?: string }) {
  const baseMonthKey = isValidMonthKey(initialMonth || "") ? (initialMonth as string) : toMonthKey(new Date());
  const monthOptions = useMemo(() => buildLast12Months(monthKeyToDate(baseMonthKey)), [baseMonthKey]);
  const [month, setMonth] = useState<string>(monthOptions[0] ?? baseMonthKey);
  const [data, setData] = useState<UsageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMonth(monthOptions[0] ?? baseMonthKey);
  }, [baseMonthKey, monthOptions]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    fetch(`/api/usage/dish-points?month=${encodeURIComponent(month)}`, { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) {
          const msg = await r.json().catch(() => ({}));
          throw new Error(msg?.error || "Failed to load usage");
        }
        return r.json() as Promise<UsageResponse>;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
      })
      .catch((e: any) => {
        if (cancelled) return;
        setData(null);
        setErrorMsg(e?.message || "加载失败");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [month]);

  const days = data?.days ?? [];
  const maxUsage = days.reduce((m, d) => (d.usage > m ? d.usage : m), 0);
  const maxBarHeightPx = 160;
  const yMax = niceCeil(maxUsage || 1);
  const ticks = useMemo(() => Array.from({ length: 5 }, (_, i) => (yMax * i) / 4), [yMax]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-primary/10 p-2 text-primary">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">本月使用量</CardTitle>
            <p className="text-xs text-muted-foreground">
              {loading
                ? "正在统计中…"
                : errorMsg
                  ? errorMsg
                  : data
                    ? data.totalUsage > 0
                      ? `本月共使用 ${data.totalUsage} 点`
                      : "这个月还没用到积分"
                    : "暂无数据"}
            </p>
          </div>
        </div>

        <div className="w-[132px]">
          <NativeSelect value={month} onChange={(e) => setMonth(e.target.value)}>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </NativeSelect>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="rounded-lg border bg-background/40 px-3 py-3">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{month ? `${month}-01` : ""}</span>
            <span>{month ? `${month}-${pad2(days.length || 1)}` : ""}</span>
          </div>

          <div className="relative">
            <div className="relative pl-10">
              <div className="absolute left-0 top-0 bottom-5 w-10">
                <div className="relative h-[160px]">
                  {ticks
                    .slice()
                    .reverse()
                    .map((t) => {
                      const pct = yMax > 0 ? (t / yMax) * 100 : 0;
                      return (
                        <div
                          key={t}
                          className="absolute left-0 w-full -translate-y-1/2 text-[10px] text-muted-foreground/70 tabular-nums"
                          style={{ top: `${100 - pct}%` }}
                        >
                          {t}
                        </div>
                      );
                    })}
                </div>
                <div className="pt-1 text-[10px] text-muted-foreground/60">点</div>
              </div>

              <div className="relative h-[180px]">
                <div className="absolute left-0 right-0 top-0 bottom-5 pointer-events-none">
                  {ticks.map((t) => {
                    const pct = yMax > 0 ? (t / yMax) * 100 : 0;
                    return (
                      <div
                        key={t}
                        className="absolute left-0 right-0 border-t border-border/50 dark:border-border/30"
                        style={{ top: `${100 - pct}%` }}
                      />
                    );
                  })}
                </div>

                <div className="relative flex h-full items-end gap-[3px] pb-5">
                  {days.map((d, index) => {
                    const barPx =
                      yMax > 0
                        ? d.usage > 0
                          ? Math.max(2, Math.round((d.usage / yMax) * maxBarHeightPx))
                          : 1
                        : 1;
                    const label = `${d.date} · 消耗 ${d.usage} 点`;
                    
                    return (
                      <div
                        key={d.date}
                        className="group relative flex-1 h-full flex flex-col justify-end"
                        style={{ ["--bar-h" as any]: `${barPx}px` }}
                      >
                        <motion.div
                          initial={{ height: 0, opacity: 0.5 }}
                          animate={{ height: barPx, opacity: 1 }}
                          transition={{ 
                            duration: 0.5, 
                            delay: index * 0.03,
                            ease: "easeOut"
                          }}
                          className="mx-auto w-full rounded-t-[3px] bg-primary/60 shadow-sm transition-colors hover:bg-primary hover:shadow-md"
                          aria-label={label}
                        />

                        <div
                          className="pointer-events-none absolute left-1/2 z-10 w-max -translate-x-1/2 rounded-md border bg-background/95 px-2 py-1 text-[11px] text-foreground shadow-lg opacity-0 blur-[1px] transition-all duration-150 group-hover:opacity-100 group-hover:blur-0 translate-y-2 group-hover:translate-y-0"
                          style={{ bottom: `${barPx + 10}px` }}
                        >
                          <div className="font-medium tabular-nums">{d.date}</div>
                          <div className="text-muted-foreground">消耗 {d.usage} 点</div>
                        </div>

                        {d.day % 5 === 0 && (
                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 select-none text-[10px] text-muted-foreground/70">
                            {d.day}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
