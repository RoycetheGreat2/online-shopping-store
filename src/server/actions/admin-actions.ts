"use server";

import { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/db";
import { isAdminUser } from "@/server/services/auth-context.service";

async function requireAdmin() {
  if (!(await isAdminUser())) {
    throw new Error("forbidden");
  }
}

export async function adminUpdateStockAction(productId: string, quantity: number) {
  await requireAdmin();
  if (quantity < 0 || !Number.isInteger(quantity)) {
    return { ok: false as const, error: "invalid_quantity" };
  }
  await prisma.inventory.upsert({
    where: { productId },
    create: { productId, quantity },
    update: { quantity },
  });
  revalidatePath("/admin/inventory");
  revalidatePath("/");
  revalidatePath("/collection");
  return { ok: true as const };
}

export async function adminUpdateStockFormAction(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  const quantity = Number(formData.get("quantity"));
  return adminUpdateStockAction(productId, quantity);
}

export async function adminCreateProductAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();
  const pricePesos = Number(formData.get("pricePesos"));
  const stock = Number(formData.get("stock"));
  const description = String(formData.get("description") ?? "").trim() || null;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || null;

  if (!slug || !title || !sku || !Number.isFinite(pricePesos) || !Number.isFinite(stock)) {
    return { ok: false as const, error: "invalid_fields" };
  }

  const priceCents = Math.round(pricePesos * 100);

  await prisma.product.create({
    data: {
      slug,
      title,
      sku,
      description,
      priceCents,
      currency: "PHP",
      published: true,
      inventory: { create: { quantity: Math.max(0, Math.floor(stock)) } },
      images: imageUrl
        ? {
            create: [{ url: imageUrl, alt: imageAlt ?? title, sortOrder: 0 }],
          }
        : undefined,
    },
  });

  revalidatePath("/admin/inventory");
  revalidatePath("/");
  revalidatePath("/collection");
  return { ok: true as const };
}

export async function adminUpdateOrderStatusAction(orderId: string, status: string) {
  await requireAdmin();
  const values = Object.values(OrderStatus) as string[];
  if (!values.includes(status)) {
    return { ok: false as const, error: "bad_status" };
  }
  await prisma.order.update({
    where: { id: orderId },
    data: { status: status as OrderStatus },
  });
  revalidatePath("/admin/orders");
  return { ok: true as const };
}

export async function adminUpdateOrderStatusFormAction(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  return adminUpdateOrderStatusAction(orderId, status);
}
