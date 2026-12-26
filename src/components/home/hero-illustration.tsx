import Image from "next/image";
import { Compass, PenTool, Wrench } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

export function HeroIllustration() {
  return (
    <div
      className="hero-composition relative mx-auto hidden aspect-[5/4] w-full max-w-[560px] lg:block"
    >
      <div className="absolute inset-3 overflow-hidden border border-slate-200 bg-slate-100 shadow-[0_32px_80px_rgba(11,31,58,0.18)]">
        <Image
          alt="Technology professionals collaborating around a digital workspace"
          className="object-cover object-[58%_center]"
          fill
          priority
          sizes="(max-width: 1024px) 0px, 560px"
          src="/images/hero-team.webp"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-navy-950/18 via-transparent to-white/8" />
      </div>
      <div className="absolute left-[-10px] top-8 z-20 w-[212px] border border-white/80 bg-white/95 px-4 py-3 shadow-[0_16px_40px_rgba(11,31,58,0.14)] backdrop-blur-sm">
        <BrandLogo className="w-[174px]" />
      </div>

      <Pillar
        className="right-[-10px] top-[28%]"
        description="Find the right direction"
        icon={Compass}
        title="Strategy"
      />
      <Pillar
        className="bottom-8 left-[-12px]"
        description="Build for what matters"
        icon={Wrench}
        title="Engineering"
      />
      <Pillar
        className="bottom-[-4px] right-[-8px]"
        description="Design around people"
        icon={PenTool}
        title="Experience"
      />
    </div>
  );
}

function Pillar({
  className,
  description,
  icon: Icon,
  title,
}: {
  className: string;
  description: string;
  icon: typeof Compass;
  title: string;
}) {
  return (
    <div
      className={`absolute z-10 flex min-w-[205px] items-center gap-3 border border-white/90 bg-white/96 px-4 py-3 shadow-[0_16px_36px_rgba(11,31,58,0.14)] backdrop-blur-sm ${className}`}
    >
      <span className="grid size-9 shrink-0 place-items-center bg-blue-50 text-blue-700">
        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      </span>
      <span>
        <span className="block text-xs font-semibold tracking-wide text-navy-950">
          {title}
        </span>
        <span className="mt-1 block text-[10px] leading-4 text-muted">
          {description}
        </span>
      </span>
    </div>
  );
}
