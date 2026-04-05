"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { placeOrderAction } from "@/server/actions/cart-actions";

export function PlaceOrderButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            const r = await placeOrderAction();
            if (!r.ok) {
              if (r.error === "out_of_stock") {
                setMessage(
                  "That item just sold out—another order used the remaining stock. Refresh the page and adjust your cart.",
                );
              } else if (r.error === "empty_cart") {
                setMessage("Your cart is empty.");
              } else {
                setMessage("Please sign in to place an order.");
              }
              return;
            }
            router.refresh();
            router.push(`/orders?placed=${r.orderId}`);
          });
        }}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#D4AF37] px-8 text-sm font-semibold text-[#0A0A0A] transition hover:bg-[#e0bd4e] disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Placing order…" : "Complete order (studio demo)"}
      </button>
      {message ? <p className="mt-3 text-sm text-amber-200/90">{message}</p> : null}
    </div>
  );
}
