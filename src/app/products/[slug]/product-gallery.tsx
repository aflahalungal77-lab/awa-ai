"use client";

import { useState } from "react";

export default function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="grid gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
      {images.length > 1 && (
        <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">
          {images.map((url, index) => (
            <button key={url} type="button" onClick={() => setActive(index)} aria-label={`Show product photo ${index + 1}`} aria-pressed={active === index}
              className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 transition ${active === index ? "border-[#159447] shadow-sm" : "border-[#e7eeeb] hover:border-[#a9c9b8]"}`}>
              <img src={url} alt="" className="h-full w-full rounded-lg object-contain" />
            </button>
          ))}
        </div>
      )}
      <div className="order-1 flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#f8fbf8] to-[#edf5ef] p-5 sm:min-h-[520px] sm:order-2 sm:p-10">
        {current ? <img src={current} alt={name} className="max-h-[480px] w-full object-contain mix-blend-multiply" /> : <div className="grid aspect-square w-full max-w-sm place-items-center rounded-2xl bg-white text-8xl font-black text-[#b5d6c0]">P</div>}
      </div>
    </div>
  );
}
