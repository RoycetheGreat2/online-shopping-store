import { prisma } from "@/lib/db";
import { adminCreateProductAction, adminUpdateStockFormAction } from "@/server/actions/admin-actions";

export const metadata = {
  title: "Inventory — Admin",
};

export default async function AdminInventoryPage() {
  const products = await prisma.product.findMany({
    orderBy: { title: "asc" },
    include: { inventory: true },
  });

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-white">Inventory</h1>
      <p className="mt-2 text-sm text-white/50">Update on-hand quantities. Changes apply immediately to the storefront.</p>

      <section className="mt-10 rounded-2xl border border-white/10 bg-[#111] p-6">
        <h2 className="text-lg font-semibold text-white">Add product</h2>
        <form
          className="mt-6 grid gap-4 sm:grid-cols-2"
          action={async (formData) => {
            await adminCreateProductAction(formData);
          }}
        >
          <label className="block text-sm text-white/70 sm:col-span-2">
            Slug
            <input name="slug" required className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70 sm:col-span-2">
            Title
            <input name="title" required className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70">
            SKU
            <input name="sku" required className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70">
            Price (PHP)
            <input
              name="pricePesos"
              type="number"
              step="0.01"
              required
              className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block text-sm text-white/70">
            Initial stock
            <input name="stock" type="number" required className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70 sm:col-span-2">
            Description (optional)
            <textarea name="description" rows={2} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70 sm:col-span-2">
            Image URL (optional)
            <input name="imageUrl" className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <label className="block text-sm text-white/70 sm:col-span-2">
            Image alt (optional)
            <input name="imageAlt" className="mt-1 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-sm text-white" />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-full bg-[#D4AF37] px-6 py-2 text-sm font-semibold text-[#0A0A0A]">
              Create product
            </button>
          </div>
        </form>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold text-white">Stock levels</h2>
        <ul className="mt-4 space-y-3">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-end gap-4 rounded-xl border border-white/10 bg-[#111] p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-white">{p.title}</p>
                <p className="text-xs text-white/45">
                  {p.slug} · {p.sku}
                </p>
              </div>
              <form
                action={async (formData) => {
                  await adminUpdateStockFormAction(formData);
                }}
                className="flex items-center gap-2"
              >
                <input type="hidden" name="productId" value={p.id} />
                <label className="text-xs text-white/50">
                  Qty
                  <input
                    name="quantity"
                    type="number"
                    min={0}
                    defaultValue={p.inventory?.quantity ?? 0}
                    className="ml-2 w-20 rounded border border-white/10 bg-[#0A0A0A] px-2 py-1 text-sm text-white"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full border border-[#D4AF37]/50 px-3 py-1 text-xs font-medium text-[#D4AF37]"
                >
                  Update
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
