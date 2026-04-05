import { productRepository } from "@/server/repositories/product.repository";

/**
 * Catalog use-cases: compose repositories, Redis cache, and validation.
 * Cart optimistic updates and debounced search will call into hooks + API routes that use this layer.
 */
export const productService = {
  getBySlug(slug: string) {
    return productRepository.findPublishedBySlug(slug);
  },

  search(q: string, page: { limit: number; offset: number }) {
    return productRepository.searchPublished({
      q,
      take: page.limit,
      skip: page.offset,
    });
  },
};
