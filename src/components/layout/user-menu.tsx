"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { createClient } from "@/utils/supabase/client";

type Props = {
  label: string;
  isAdmin?: boolean;
};

export function UserMenu({ label, isAdmin }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function logOut() {
    setOpen(false);
    const supabase = createClient();
    await supabase.auth.signOut();
    // Full navigation so Supabase cookie clears propagate to Server Components (header auth state).
    window.location.assign("/");
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/5 px-3 py-1.5 text-sm font-medium text-[#D4AF37] transition hover:bg-[#D4AF37]/15"
      >
        {label}
      </button>
      {/* Grid row animation: smooth “drag down” expand/collapse */}
      <div
        className="absolute right-0 top-full z-[60] mt-2 grid justify-end transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        aria-hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={
              open
                ? "pointer-events-auto opacity-100 translate-y-0"
                : "pointer-events-none opacity-0 -translate-y-1"
            }
            style={{ transition: "opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1)" }}
          >
            <div
              role="menu"
              className="min-w-[13rem] origin-top rounded-xl border border-white/10 bg-[#111] py-2 shadow-[0_16px_48px_rgba(0,0,0,0.55)]"
            >
              <Link
                href="/orders"
                role="menuitem"
                className="block px-4 py-2.5 text-sm text-white/85 transition hover:bg-white/[0.06] hover:text-[#D4AF37]"
                onClick={() => setOpen(false)}
              >
                My Orders
              </Link>
              {isAdmin ? (
                <Link
                  href="/admin"
                  role="menuitem"
                  className="block px-4 py-2.5 text-sm text-white/85 transition hover:bg-white/[0.06] hover:text-[#D4AF37]"
                  onClick={() => setOpen(false)}
                >
                  Admin
                </Link>
              ) : null}
              <div className="my-1 border-t border-white/10" />
              <button
                type="button"
                role="menuitem"
                onClick={logOut}
                className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-300/90 transition hover:bg-red-500/10"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
