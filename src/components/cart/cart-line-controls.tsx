"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { removeCartItemAction, setCartItemQuantityAction } from "@/server/actions/cart-actions";

type Props = {
  cartItemId: string;
  quantity: number;
  maxQuantity: number;
};

export function CartLineControls({ cartItemId, quantity, maxQuantity }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-full border border-white/15 bg-[#0A0A0A]">
        <button
          type="button"
          disabled={pending || quantity <= 1}
          onClick={() =>
            startTransition(async () => {
              await setCartItemQuantityAction(cartItemId, quantity - 1);
              router.refresh();
            })
          }
          className="px-3 py-1.5 text-sm text-white/80 transition hover:text-[#D4AF37] disabled:opacity-30"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="min-w-[2rem] text-center text-sm tabular-nums text-white">{quantity}</span>
        <button
          type="button"
          disabled={pending || quantity >= maxQuantity}
          onClick={() =>
            startTransition(async () => {
              await setCartItemQuantityAction(cartItemId, quantity + 1);
              router.refresh();
            })
          }
          className="px-3 py-1.5 text-sm text-white/80 transition hover:text-[#D4AF37] disabled:opacity-30"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await removeCartItemAction(cartItemId);
            router.refresh();
          })
        }
        className="text-xs font-medium text-white/45 underline decoration-white/20 underline-offset-4 transition hover:text-red-300/90 hover:decoration-red-300/50"
      >
        Remove
      </button>
    </div>
  );
}
