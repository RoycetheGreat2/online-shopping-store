import { ProductSalesChart } from "@/components/admin/product-sales-chart";
import { formatMinorUnits } from "@/lib/format-money";
import { adminAnalyticsSummary, adminProductSalesDailyLast90Days } from "@/server/services/order.service";

export const metadata = {
  title: "Admin — Lumen Vault",
};

export default async function AdminDashboardPage() {
  const [summary, salesChart] = await Promise.all([adminAnalyticsSummary(), adminProductSalesDailyLast90Days()]);
  const revenue = formatMinorUnits(summary.totalRevenueCents, "PHP");

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">Dashboard</h1>
      <p className="mt-2 text-sm text-white/50">Paid orders only in revenue totals.</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45">Total revenue</p>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-[#D4AF37]">{revenue}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45">Paid orders</p>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-white">{summary.orderCount}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111] p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45">Top selling (units)</p>
          <p className="mt-3 text-lg font-medium leading-snug text-white">
            {summary.topSellingTitle ?? "—"}
          </p>
          <p className="mt-1 text-sm tabular-nums text-white/50">{summary.topSellingQty} sold</p>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-semibold tracking-tight text-white">Units sold by product (daily)</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/50">
          Each line is one published product. The vertical axis is units sold per calendar day (not revenue), so you can
          compare velocity across SKUs on the same scale.
        </p>
        <div className="mt-6">
          <ProductSalesChart payload={salesChart} />
        </div>
      </section>
    </div>
  );
}
