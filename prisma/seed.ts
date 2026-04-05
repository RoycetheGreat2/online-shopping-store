import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** PHP minor units (centavos): pesos × 100 */
const php = (pesos: number) => Math.round(pesos * 100);

const FLAGSHIP = [
  {
    slug: "lumen-parabola-pendant",
    title: "Parabola Pendant — Large",
    sku: "LUMEN-PARA-001",
    description:
      "Faceted geometric shade in brushed gold with a warm interior bounce, slim black suspension, and museum-grade CRI 97 module. 0.1–100% dimming—specified for voids, stairwells, and gallery foyers where one sculptural source anchors the room.",
    pricePesos: 64_900,
    stock: 12,
    specLumens: 4_200,
    specPowerWatts: 38,
    specHalogenEqWatts: 185,
    image: "/images/lumen/parabola-pendant.png",
    imageAlt:
      "Geometric brushed gold parabola pendant with faceted shade, black cord, and warm downlight on a neutral studio background",
  },
  {
    slug: "lumen-linear-cove-2m",
    title: "Linear Cove System — 2.0m",
    sku: "LUMEN-COVE-002",
    description:
      "Extruded white housing with a recessed LED channel—engineered for cove and perimeter washes. Tunable white 2700–5000K; quiet, continuous luminance without visible point sources.",
    pricePesos: 52_400,
    stock: 18,
    specLumens: 1_800,
    specPowerWatts: 24,
    specHalogenEqWatts: 120,
    image: "/images/lumen/linear-cove.png",
    imageAlt:
      "Edgeless linear cove LED profile in matte white architecture: recessed channel with visible LED tape and metallic trim, studio product detail",
  },
  {
    slug: "lumen-brass-reading-sconce",
    title: "Brass Reading Sconce",
    sku: "LUMEN-SCON-003",
    description:
      "Dual-arm matte black sconce with polished brass swivel joints, conical shades with white interiors, and an integrated dimmer on the backplate—precise, tactile, gallery-grade.",
    pricePesos: 31_200,
    stock: 28,
    specLumens: 650,
    specPowerWatts: 8,
    specHalogenEqWatts: 45,
    image: "/images/lumen/brass-sconce.png",
    imageAlt:
      "Modern dual-arm wall sconce in matte black with brass hardware, conical shades, fabric-wrapped cord, and wall dimmer",
  },
] as const;

async function main() {
  await prisma.product.deleteMany({
    where: { OR: [{ sku: { startsWith: "DEMO-" } }, { sku: { startsWith: "LUMEN-" } }] },
  });

  const category = await prisma.category.upsert({
    where: { slug: "architectural-lighting" },
    update: {
      name: "Architectural Lighting",
      description: "Lumen Vault — limited studio editions.",
    },
    create: {
      slug: "architectural-lighting",
      name: "Architectural Lighting",
      description: "Lumen Vault — limited studio editions.",
    },
  });

  for (const row of FLAGSHIP) {
    await prisma.product.create({
      data: {
        slug: row.slug,
        title: row.title,
        description: row.description,
        priceCents: php(row.pricePesos),
        currency: "PHP",
        sku: row.sku,
        published: true,
        specLumens: row.specLumens,
        specPowerWatts: row.specPowerWatts,
        specHalogenEqWatts: row.specHalogenEqWatts,
        inventory: { create: { quantity: row.stock } },
        images: {
          create: [{ url: row.image, alt: row.imageAlt, sortOrder: 0 }],
        },
        productCategories: {
          create: [{ categoryId: category.id }],
        },
      },
    });
  }

  console.log(`Lumen Vault: seeded ${FLAGSHIP.length} flagship products (PHP · /public/images/lumen).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
