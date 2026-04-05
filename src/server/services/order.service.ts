import { OrderStatus } from "@prisma/client";

import { prisma } from "@/lib/db";

export class CheckoutError extends Error {
  readonly code: "empty_cart" | "out_of_stock";

  constructor(message: string, code: CheckoutError["code"]) {
    super(message);
    this.code = code;
    this.name = "CheckoutError";
  }
}

/**
 * Atomically decrements inventory (fails if any line would go negative) and creates a paid order.
 * Second concurrent checkout loses via `updateMany` count !== 1.
 */
export async function checkoutUserCart(userId: string) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findFirst({
      where: { userId },
      include: {
        items: { include: { product: true } },
      },
    });

    if (!cart?.items.length) {
      throw new CheckoutError("Cart is empty.", "empty_cart");
    }

    for (const line of cart.items) {
      const updated = await tx.inventory.updateMany({
        where: {
          productId: line.productId,
          quantity: { gte: line.quantity },
        },
        data: {
          quantity: { decrement: line.quantity },
          version: { increment: 1 },
        },
      });
      if (updated.count !== 1) {
        throw new CheckoutError(`Insufficient stock for ${line.product.title}.`, "out_of_stock");
      }
    }

    const totalCents = cart.items.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
    const currency = cart.items[0]?.product.currency ?? "PHP";

    const order = await tx.order.create({
      data: {
        userId,
        status: OrderStatus.PAID,
        totalCents,
        currency,
        items: {
          create: cart.items.map((line) => ({
            productId: line.productId,
            quantity: line.quantity,
            unitPriceCents: line.product.priceCents,
            titleSnapshot: line.product.title,
          })),
        },
      },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
}

export async function listOrdersForAdmin() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { email: true, name: true } },
      items: { include: { product: { select: { slug: true } } } },
    },
  });
}

export async function listOrdersForUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { select: { slug: true } } } },
    },
  });
}

export async function adminAnalyticsSummary() {
  const [paidAgg, topLines] = await Promise.all([
    prisma.order.aggregate({
      where: { status: OrderStatus.PAID },
      _sum: { totalCents: true },
      _count: true,
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
    }),
  ]);

  const ranked = [...topLines].sort((a, b) => (b._sum.quantity ?? 0) - (a._sum.quantity ?? 0));
  const top = ranked[0];

  let topTitle: string | null = null;
  if (top) {
    const p = await prisma.product.findUnique({
      where: { id: top.productId },
      select: { title: true },
    });
    topTitle = p?.title ?? null;
  }

  return {
    totalRevenueCents: paidAgg._sum.totalCents ?? 0,
    orderCount: paidAgg._count,
    topSellingTitle: topTitle,
    topSellingQty: top?._sum.quantity ?? 0,
  };
}

/** One row per calendar day for Recharts; numeric keys `p_${productId}` = units sold that day */
export type AdminProductSalesChartRow = Record<string, string | number>;

export type AdminProductSalesChartSeries = {
  id: string;
  title: string;
  dataKey: string;
};

export type AdminProductSalesChartPayload = {
  rows: AdminProductSalesChartRow[];
  series: AdminProductSalesChartSeries[];
  /** YYYY-MM-DD bounds actually used (UTC) */
  range: { from: string; to: string };
  emptyCatalog: boolean;
};

function utcDayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Daily units sold per published product over the last 90 days (UTC), PAID orders only.
 * Days with no orders show 0 so lines stay comparable.
 */
export async function adminProductSalesDailyLast90Days(): Promise<AdminProductSalesChartPayload> {
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);
  const start = new Date(end);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 89);

  const products = await prisma.product.findMany({
    where: { published: true },
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  if (products.length === 0) {
    return { rows: [], series: [], range: { from: utcDayKey(start), to: utcDayKey(end) }, emptyCatalog: true };
  }

  const lines = await prisma.orderItem.findMany({
    where: {
      order: {
        status: OrderStatus.PAID,
        createdAt: { gte: start, lte: end },
      },
    },
    select: {
      quantity: true,
      productId: true,
      order: { select: { createdAt: true } },
    },
  });

  const dayKeys: string[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    dayKeys.push(utcDayKey(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const byDay = new Map<string, Map<string, number>>();
  for (const day of dayKeys) {
    const m = new Map<string, number>();
    for (const p of products) {
      m.set(p.id, 0);
    }
    byDay.set(day, m);
  }

  for (const line of lines) {
    const day = utcDayKey(line.order.createdAt);
    const m = byDay.get(day);
    if (!m) continue;
    const pid = line.productId;
    if (!m.has(pid)) continue;
    m.set(pid, (m.get(pid) ?? 0) + line.quantity);
  }

  const series: AdminProductSalesChartSeries[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    dataKey: `p_${p.id}`,
  }));

  const rows: AdminProductSalesChartRow[] = dayKeys.map((day) => {
    const m = byDay.get(day)!;
    const row: AdminProductSalesChartRow = { date: day };
    for (const p of products) {
      row[`p_${p.id}`] = m.get(p.id) ?? 0;
    }
    return row;
  });

  return {
    rows,
    series,
    range: { from: dayKeys[0]!, to: dayKeys[dayKeys.length - 1]! },
    emptyCatalog: false,
  };
}
