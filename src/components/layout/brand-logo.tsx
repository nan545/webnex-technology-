export function BrandLogo({
  className = "w-40",
  inverse = false,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center gap-2 ${className} ${inverse ? "text-white" : "text-navy-950"}`}>
      <svg className="h-10 w-7 shrink-0" fill="currentColor" viewBox="0 0 251 343">
        <path d="M1 85 Q1 80 5 84 L43 121 Q49 127 54 122 L175 2 Q180 -2 180 5 V84 Q180 99 169 110 L5 273 Q1 277 1 271 Z" />
        <path d="M84 232 L246 70 Q251 65 251 72 V257 Q251 264 246 259 L204 220 Q199 215 193 221 L75 341 Q70 346 70 339 V262 Q70 246 84 232 Z" />
      </svg>
      <span className="min-w-0 leading-none">
        <span className="block text-[15px] font-bold tracking-[0.08em]">NANAKAY</span>
        <span className={`mt-1 block text-[7px] font-semibold tracking-[0.14em] ${inverse ? "text-blue-200" : "text-muted"}`}>
          GLOBAL TECHNOLOGIES
        </span>
      </span>
    </span>
  );
}
