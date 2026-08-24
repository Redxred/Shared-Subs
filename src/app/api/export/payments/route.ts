import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { formatDate } from "@/lib/format";

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payments = await prisma.payment.findMany({
    include: { member: true, billingCycle: { include: { subscription: true } } },
    orderBy: [{ billingCycle: { cycleDate: "desc" } }],
  });

  const header = ["Subscription", "Member", "Cycle Date", "Amount", "Currency", "Paid", "Paid Date", "Method Note"];
  const rows = payments.map((p) =>
    [
      p.billingCycle.subscription.name,
      p.member.name,
      formatDate(p.billingCycle.cycleDate),
      p.amount.toFixed(2),
      p.billingCycle.subscription.currency,
      p.paid ? "Yes" : "No",
      p.paidDate ? formatDate(p.paidDate) : "",
      p.methodNote ?? "",
    ]
      .map((v) => csvEscape(String(v)))
      .join(",")
  );

  const csv = [header.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="payments-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
