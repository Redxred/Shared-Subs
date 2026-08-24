import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

function daysFromNow(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

async function main() {
  await prisma.payment.deleteMany();
  await prisma.billingCycle.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.member.deleteMany();

  const [you, tanvir, mim, rafi, nusrat] = await Promise.all([
    prisma.member.create({ data: { name: "You (Admin)", email: "admin@example.com", phone: "" } }),
    prisma.member.create({ data: { name: "Tanvir Ahmed", email: "tanvir@example.com", phone: "+8801711000001" } }),
    prisma.member.create({ data: { name: "Mim Chowdhury", email: "mim@example.com", phone: "+8801711000002" } }),
    prisma.member.create({ data: { name: "Rafi Islam", email: "rafi@example.com", phone: "+8801711000003" } }),
    prisma.member.create({ data: { name: "Nusrat Jahan", email: "nusrat@example.com", phone: "+8801711000004" } }),
  ]);

  const spotify = await prisma.subscription.create({
    data: {
      name: "Spotify Family",
      provider: "Spotify",
      fullPrice: 1500,
      currency: "BDT",
      billingCycle: "MONTHLY",
      maxSeats: 6,
      nextBillingDate: daysFromNow(4),
      accountEmail: "family.music@example.com",
      status: "ACTIVE",
      notes: "Renews on the 3rd of every month.",
    },
  });

  const claude = await prisma.subscription.create({
    data: {
      name: "Claude Pro",
      provider: "Claude",
      fullPrice: 2400,
      currency: "BDT",
      billingCycle: "MONTHLY",
      maxSeats: 3,
      nextBillingDate: daysFromNow(1),
      accountEmail: "workspace@example.com",
      status: "ACTIVE",
      notes: "Split between the 3 of us for coding help.",
    },
  });

  const netflix = await prisma.subscription.create({
    data: {
      name: "Netflix Premium",
      provider: "Netflix",
      fullPrice: 1100,
      currency: "BDT",
      billingCycle: "MONTHLY",
      maxSeats: 4,
      nextBillingDate: daysFromNow(-2),
      accountEmail: "streaming@example.com",
      status: "ACTIVE",
    },
  });

  async function setupSeats(
    subscriptionId: string,
    entries: { memberId: string; share: number }[],
    cycleDate: Date,
    fullPrice: number,
    paidMemberIds: string[]
  ) {
    for (const e of entries) {
      await prisma.seat.create({ data: { subscriptionId, memberId: e.memberId, shareAmount: e.share } });
    }
    const cycle = await prisma.billingCycle.create({ data: { subscriptionId, cycleDate, totalAmount: fullPrice } });
    for (const e of entries) {
      const paid = paidMemberIds.includes(e.memberId);
      await prisma.payment.create({
        data: {
          billingCycleId: cycle.id,
          memberId: e.memberId,
          amount: e.share,
          paid,
          paidDate: paid ? new Date() : null,
        },
      });
    }
  }

  await setupSeats(
    spotify.id,
    [
      { memberId: you.id, share: 0 },
      { memberId: tanvir.id, share: 300 },
      { memberId: mim.id, share: 300 },
      { memberId: rafi.id, share: 300 },
      { memberId: nusrat.id, share: 300 },
    ],
    daysFromNow(-26),
    1500,
    [tanvir.id, mim.id]
  );

  await setupSeats(
    claude.id,
    [
      { memberId: you.id, share: 0 },
      { memberId: tanvir.id, share: 1200 },
      { memberId: rafi.id, share: 1200 },
    ],
    daysFromNow(-29),
    2400,
    [tanvir.id]
  );

  await setupSeats(
    netflix.id,
    [
      { memberId: you.id, share: 0 },
      { memberId: mim.id, share: 366 },
      { memberId: nusrat.id, share: 366 },
      { memberId: rafi.id, share: 366 },
    ],
    daysFromNow(-30),
    1100,
    []
  );

  await prisma.activityLog.create({
    data: { subscriptionId: spotify.id, action: "SUBSCRIPTION_CREATED", detail: "Seeded sample data" },
  });

  console.log("Seed complete:", { members: 5, subscriptions: 3 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
