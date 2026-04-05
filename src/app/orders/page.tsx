import Link from "next/link";
import { redirect } from "next/navigation";

import { formatMinorUnits } from "@/lib/format-money";
import { listOrdersForUser } from "@/server/services/order.service";
import { createClient } from "@/utils/supabase/server";

export const metadata = {
  title: "My Orders — Lumen Vault",
};

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: { placed?: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=%2Forders");
  }

  const orders = await listOrdersForUser(user.id);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12 md:py-16">
      <nav className="text-sm text-white/45">
        <Link href="/" className="transition hover:text-[#D4AF37]">
          Home
        </Link>
        <span className="mx-2 text-white/25">/</span>
        <span className="text-white">My Orders</span>
      </nav>

      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-white md:text-4xl">My orders</h1>

      {searchParams.placed ? (
        <p className="mt-4 rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-3 text-sm text-[#D4AF37]">
          Order placed. Reference <span className="font-mono text-xs">{searchParams.placed}</span>
        </p>
      ) : null}

      {orders.length === 0 ? (
        <p className="mt-10 text-sm text-white/50">No orders yet.</p>
      ) : (
        <ul className="mt-10 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-white/10 bg-[#111] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-white/45">{new Date(order.createdAt).toLocaleString()}</p>
                <p className="text-sm font-medium text-white/70">{order.status.replace(/_/g, " ")}</p>
              </div>
              <p className="mt-2 text-lg font-semibold tabular-nums text-[#D4AF37]">
                {formatMinorUnits(order.totalCents, order.currency)}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-white/55">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity}× {item.titleSnapshot}
                    {item.product ? (
                      <Link href={`/products/${item.product.slug}`} className="ml-2 text-[#D4AF37] hover:underline">
                        View
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
