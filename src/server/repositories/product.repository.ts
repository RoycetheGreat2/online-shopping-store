import { prisma } from "@/lib/db";

/**
 * Data access for products. Keep SQL/Prisma here; business rules live in services.
 */
export const productRepository = {
  async findPublishedBySlug(slug: string) {
    return prisma.product.findFirst({
      where: { slug, published: true },
      include: { inventory: true, images: { orderBy: { sortOrder: "asc" } } },
    });
  },

  async searchPublished(params: { q: string; take: number; skip: number }) {
    const q = params.q.trim();
    if (!q) {
      return prisma.product.findMany({
        where: { published: true },
        take: params.take,
        skip: params.skip,
        orderBy: { createdAt: "desc" },
        include: { inventory: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
      });
    }
    return prisma.product.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
        ],
      },
      take: params.take,
      skip: params.skip,
      orderBy: { createdAt: "desc" },
      include: { inventory: true, images: { take: 1, orderBy: { sortOrder: "asc" } } },
    });
  },
};
