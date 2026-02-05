import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function isValidMonth(month: string) {
  return /^\d{4}-\d{2}$/.test(month);
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const month = url.searchParams.get("month") ?? "";

    if (!isValidMonth(month)) {
      return NextResponse.json({ error: "Invalid month format. Use YYYY-MM." }, { status: 400 });
    }

    const [yearStr, monthStr] = month.split("-");
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || monthIndex < 0 || monthIndex > 11) {
      return NextResponse.json({ error: "Invalid month value." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const start = new Date(Date.UTC(year, monthIndex, 1, 0, 0, 0));
    const end = new Date(Date.UTC(year, monthIndex + 1, 1, 0, 0, 0));

    const { data: transactions, error } = await supabase
      .from("transactions")
      .select("amount,created_at,type")
      .eq("user_id", user.id)
      .eq("type", "usage")
      .lt("amount", 0)
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString());

    if (error) {
      return NextResponse.json({ error: "Failed to fetch usage data" }, { status: 500 });
    }

    const usageByDate = new Map<string, number>();
    for (const tx of transactions ?? []) {
      const dateKey = String(tx.created_at).slice(0, 10);
      const used = Math.abs(Number(tx.amount) || 0);
      usageByDate.set(dateKey, (usageByDate.get(dateKey) ?? 0) + used);
    }

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const date = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
      return {
        date,
        day,
        usage: usageByDate.get(date) ?? 0,
      };
    });

    const totalUsage = days.reduce((sum, d) => sum + d.usage, 0);
    return NextResponse.json({ month, days, totalUsage });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

