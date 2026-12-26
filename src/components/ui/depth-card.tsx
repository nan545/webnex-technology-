"use client";

import type { PointerEvent, ReactNode } from "react";

export function DepthCard({
  children,
  className = "",
  intensity = 5,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  function resetTilt(target: HTMLDivElement) {
    target.style.setProperty("--depth-rx", "0deg");
    target.style.setProperty("--depth-ry", "0deg");
  }

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    target.style.setProperty("--depth-rx", `${(-y * intensity).toFixed(2)}deg`);
    target.style.setProperty("--depth-ry", `${(x * intensity).toFixed(2)}deg`);
  }

  return (
    <div
      className={`depth-card ${className}`}
      onPointerLeave={(event) => resetTilt(event.currentTarget)}
      onPointerMove={tilt}
    >
      {children}
    </div>
  );
}
