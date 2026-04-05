"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { formatMinorUnits } from "@/lib/format-money";

export type ConfiguratorProduct = {
  slug: string;
  title: string;
  priceMinor: number;
  currency: string;
  specLumens: number;
  specPowerWatts: number;
  specHalogenEqWatts: number;
};

const PRESETS: { id: string; label: string; lux: number; hint: string }[] = [
  { id: "living", label: "Living / lounge", lux: 150, hint: "Soft ambient baseline" },
  { id: "kitchen", label: "Kitchen workplane", lux: 400, hint: "Task-forward" },
  { id: "gallery", label: "Gallery / retail", lux: 300, hint: "Even field, accent-ready" },
  { id: "office", label: "Private office", lux: 500, hint: "Reading & detail" },
];

function utilizationFactor(ceilingM: number): number {
  const h = Math.min(Math.max(ceilingM, 2.2), 4.5);
  return Math.min(0.88, 0.5 + 0.11 * (h / 2.7));
}

function requiredLumens(areaM2: number, targetLux: number, ceilingM: number): number {
  const uf = utilizationFactor(ceilingM);
  return (targetLux * areaM2) / uf;
}

export function LuxLightingConfigurator({ products }: { products: ConfiguratorProduct[] }) {
  const [lengthM, setLengthM] = useState(5.5);
  const [widthM, setWidthM] = useState(4.2);
  const [ceilingM, setCeilingM] = useState(2.9);
  const [presetId, setPresetId] = useState(PRESETS[0]?.id ?? "living");
  const [customLux, setCustomLux] = useState<number | "">("");
  const [hoursPerYear, setHoursPerYear] = useState(2200);
  const [tariffPhpPerKwh, setTariffPhpPerKwh] = useState(12);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;
  const targetLux = typeof customLux === "number" && customLux > 0 ? customLux : preset.lux;

  const result = useMemo(() => {
    const area = Math.max(0.01, lengthM * widthM);
    const uf = utilizationFactor(ceilingM);
    const lumensNeeded = requiredLumens(area, targetLux, ceilingM);

    const ranked = products.map((p) => {
      const n = Math.max(1, Math.ceil(lumensNeeded / Math.max(1, p.specLumens)));
      const delivered = n * p.specLumens;
      const delta = Math.abs(delivered - lumensNeeded) / lumensNeeded;
      const score = delta + n * 0.04;
      const ledKwhYear = (p.specPowerWatts * hoursPerYear * n) / 1000;
      const halKwhYear = (p.specHalogenEqWatts * hoursPerYear * n) / 1000;
      const savingsKwh = Math.max(0, halKwhYear - ledKwhYear);
      const savingsPhp = savingsKwh * tariffPhpPerKwh;
      return {
        product: p,
        fixtures: n,
        delivered,
        score,
        ledKwhYear,
        halKwhYear,
        savingsKwh,
        savingsPhp,
      };
    });

    ranked.sort((a, b) => a.score - b.score);
    const best = ranked[0];

    return { area, uf, lumensNeeded, ranked, best };
  }, [ceilingM, hoursPerYear, lengthM, products, targetLux, tariffPhpPerKwh, widthM]);

  return (
    <section
      id="configurator"
      className="w-full scroll-mt-24 rounded-2xl border border-[#D4AF37]/25 bg-[#111111] p-6 shadow-[0_0_0_1px_rgba(212,175,55,0.06)] md:p-10"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">Studio tool</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">Lux lighting configurator</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
            Physics-first estimate: target illuminance × floor area, adjusted by a ceiling-height utilization factor.
            Fixture output (lm, W, halogen-eq) is loaded from your Supabase database via Prisma—counts scale against
            those published specs.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-white/70">
              Room length (m)
              <input
                type="number"
                min={1}
                step={0.1}
                value={lengthM}
                onChange={(e) => setLengthM(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
              />
            </label>
            <label className="block text-sm text-white/70">
              Room width (m)
              <input
                type="number"
                min={1}
                step={0.1}
                value={widthM}
                onChange={(e) => setWidthM(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
              />
            </label>
          </div>
          <label className="block text-sm text-white/70">
            Ceiling height (m)
            <input
              type="number"
              min={2}
              step={0.05}
              value={ceilingM}
              onChange={(e) => setCeilingM(Number(e.target.value))}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
            />
          </label>

          <div>
            <p className="text-sm text-white/70">Preset illuminance</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id);
                    setCustomLux("");
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    presetId === p.id && customLux === ""
                      ? "border-[#D4AF37] bg-[#D4AF37]/10 text-[#D4AF37]"
                      : "border-white/10 bg-[#0A0A0A] text-white/70 hover:border-white/20"
                  }`}
                >
                  {p.label} · {p.lux} lx
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-white/40">{preset.hint}</p>
          </div>

          <label className="block text-sm text-white/70">
            Custom target lux (optional)
            <input
              type="number"
              min={50}
              max={2000}
              placeholder={`default: ${preset.lux}`}
              value={customLux === "" ? "" : customLux}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") setCustomLux("");
                else setCustomLux(Number(v));
              }}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-white/70">
              Annual hours on
              <input
                type="number"
                min={500}
                step={100}
                value={hoursPerYear}
                onChange={(e) => setHoursPerYear(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
              />
            </label>
            <label className="block text-sm text-white/70">
              Tariff (₱ / kWh)
              <input
                type="number"
                min={1}
                step={0.5}
                value={tariffPhpPerKwh}
                onChange={(e) => setTariffPhpPerKwh(Number(e.target.value))}
                className="mt-2 w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 text-white outline-none ring-[#D4AF37]/40 focus:ring-2"
              />
            </label>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]/90">Calculated field</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-white/45">Floor area</dt>
                <dd className="font-medium tabular-nums text-white">{result.area.toFixed(2)} m²</dd>
              </div>
              <div>
                <dt className="text-white/45">Utilization factor (model)</dt>
                <dd className="font-medium tabular-nums text-white">{result.uf.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-white/45">Target illuminance</dt>
                <dd className="font-medium tabular-nums text-white">{targetLux} lux</dd>
              </div>
              <div>
                <dt className="text-white/45">Estimated flux required</dt>
                <dd className="font-medium tabular-nums text-[#D4AF37]">{Math.round(result.lumensNeeded).toLocaleString()} lm</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-white/35">
              Model is indicative—real projects need reflectances, maintenance factor, and luminaire files (IES). Use this
              as a portfolio-grade conversation starter, not a photometric sign-off.
            </p>
          </div>

          {result.best ? (
            <div className="rounded-xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#D4AF37]/10 to-transparent p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">Suggested starting point</p>
              <p className="mt-2 text-lg font-semibold text-white">{result.best.product.title}</p>
              <p className="mt-1 text-sm text-white/55">
                ~{result.best.fixtures} fixture{result.best.fixtures > 1 ? "s" : ""} →{" "}
                {Math.round(result.best.delivered).toLocaleString()} lm delivered · from{" "}
                {formatMinorUnits(result.best.product.priceMinor * result.best.fixtures, result.best.product.currency)}
              </p>
              <p className="mt-3 text-sm text-white/60">
                vs halogen equivalent: save ~{result.best.savingsKwh.toFixed(0)} kWh/yr (
                {formatMinorUnits(Math.round(result.best.savingsPhp * 100), "PHP")} / yr at your tariff).
              </p>
              <Link
                href={`/products/${result.best.product.slug}`}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-full border border-[#D4AF37] px-5 text-sm font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/10"
              >
                View specification
              </Link>
            </div>
          ) : null}

          <div className="overflow-hidden rounded-xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-white/45">
                <tr>
                  <th className="px-4 py-3 font-medium">Fixture</th>
                  <th className="px-4 py-3 font-medium">Count</th>
                  <th className="px-4 py-3 font-medium">LED kWh/yr</th>
                  <th className="px-4 py-3 font-medium">Halogen-eq kWh/yr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {result.ranked.map((row) => (
                  <tr key={row.product.slug} className="text-white/80">
                    <td className="px-4 py-3 font-medium text-white">{row.product.title}</td>
                    <td className="px-4 py-3 tabular-nums">{row.fixtures}</td>
                    <td className="px-4 py-3 tabular-nums">{row.ledKwhYear.toFixed(0)}</td>
                    <td className="px-4 py-3 tabular-nums">{row.halKwhYear.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
