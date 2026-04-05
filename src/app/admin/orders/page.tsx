import { OrderStatus } from "@prisma/client";

import { formatMinorUnits } from "@/lib/format-money";
import { adminUpdateOrderStatusFormAction } from "@/server/actions/admin-actions";
import { listOrdersForAdmin } from "@/server/services/order.service";

export const metadata = {
  title: "Orders — Admin",
};

const statusOptions = Object.values(OrderStatus);

export default async function AdminOrdersPage() {
  const orders = await listOrdersForAdmin();

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">Orders</h1>
      <p className="mt-2 text-sm text-white/50">Update fulfillment status for customer orders.</p>

      {orders.length === 0 ? (
        <p className="mt-10 text-sm text-white/50">No orders yet.</p>
      ) : (
        <ul className="mt-10 space-y-6">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-white/10 bg-[#111] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-white/45">{new Date(order.createdAt).toLocaleString()}</p>
                  <p className="mt-1 text-sm text-white/70">
                    {order.user.email ?? order.user.name ?? order.userId}
                  </p>
                  <p className="mt-2 text-lg font-semibold tabular-nums text-[#D4AF37]">
                    {formatMinorUnits(order.totalCents, order.currency)}
                  </p>
                </div>
                <form
                  action={async (formData) => {
                    await adminUpdateOrderStatusFormAction(formData);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input type="hidden" name="orderId" value={order.id} />
                  <select
                    name="status"
                    defaultValue={order.status}
                    className="rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-full border border-[#D4AF37]/50 px-3 py-2 text-xs font-medium text-[#D4AF37]"
                  >
                    Save
                  </button>
                </form>
              </div>
              <ul className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm text-white/55">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity}× {item.titleSnapshot}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
