"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { cn } from "@/lib/utils";
import { addToCartAction } from "@/server/actions/cart-actions";

type Props = {
  productId: string;
  disabled?: boolean;
  className?: string;
};

export function AddToCartButton({ productId, disabled, className }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const returnTo =
    pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        const r = await addToCartAction(productId, returnTo || "/");
        if (!r.ok) {
          if (r.error === "out_of_stock") {
            setError("No more stock available for this piece.");
          } else {
            setError("Could not add to cart.");
          }
        } else {
          router.refresh();
        }
      } catch {
        /* redirect() from server action */
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || pending}
        className={cn(
          "inline-flex h-12 w-[200px] shrink-0 items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e] disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
      >
        {pending ? "Adding…" : "Add to cart"}
      </button>
      {error ? <p className="text-sm text-red-300/90">{error}</p> : null}
    </div>
  );
}
