"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CART_KEY = "praymart-cart-v1";
const CART_EVENT = "praymart-cart-updated";

function readCartCount() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return 0;
    const cart = JSON.parse(raw) as Record<string, { quantity?: number }>;
    return Object.values(cart).reduce((total, item) => total + Math.max(0, Number(item.quantity) || 0), 0);
  } catch {
    return 0;
  }
}

export default function CartNav() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(readCartCount());
    update();
    window.addEventListener(CART_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(CART_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return (
    <Link href="/products#cart" aria-label={count ? `Shopping cart, ${count} items` : "Shopping cart"} className="group relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#dceeed] bg-white text-[#173532] shadow-sm transition hover:-translate-y-0.5 hover:border-[#8ce4d8] hover:bg-[#effdfa]">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 8H6" />
        <circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" />
      </svg>
      {count > 0 && <span aria-live="polite" className="absolute -right-1 -top-1 grid min-h-[19px] min-w-[19px] place-items-center rounded-full border-2 border-white bg-[#20bd79] px-1 text-[9px] font-black leading-none text-white shadow-[0_2px_7px_rgba(32,189,121,.35)]">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
