"use client";

import Image from "next/image";
import { useState } from "react";
import { DepthCard } from "@/components/ui/depth-card";

export function IndustryGallery({
  images,
  title,
}: {
  images: Array<{ src: string; alt: string }>;
  title: string;
}) {
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  const activeImage = images[active] ?? images[0];
  if (!activeImage) return null;

  return (
    <section className="py-16 sm:py-20" aria-label={`${title} image gallery`}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.45fr)]">
        <DepthCard className="relative aspect-[16/9] overflow-hidden bg-slate-100">
          <Image
            alt={activeImage.alt}
            className="object-cover"
            fill
            priority={active === 0}
            sizes="(max-width: 1024px) 100vw, 70vw"
            src={activeImage.src}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/25 via-transparent to-transparent" />
        </DepthCard>
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          {images.map((image, index) => (
            <button
              aria-label={`Show ${image.alt}`}
              className={`relative aspect-[16/9] overflow-hidden border-2 bg-slate-100 transition-all ${
                active === index ? "border-blue-700 shadow-lg" : "border-transparent opacity-75 hover:opacity-100"
              }`}
              key={`${image.src}-${index}`}
              onClick={() => setActive(index)}
              type="button"
            >
              <Image alt="" className="object-cover" fill sizes="(max-width: 1024px) 33vw, 260px" src={image.src} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
