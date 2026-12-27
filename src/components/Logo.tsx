import Link from "next/link";

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r="12" fill="#139b45" />
      <path
        transform="translate(4.6 4.6) scale(0.62)"
        fill="#faf1e4"
        stroke="#faf1e4"
        strokeWidth="1.1"
        strokeLinejoin="round"
        d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"
      />
    </svg>
  );
}

export function Logo({ dark = false, size = 32 }: { dark?: boolean; size?: number }) {
  return (
    <Link href="/" aria-label="FreesConverts - Inicio" className="inline-flex items-center gap-2 no-underline">
      <LogoMark size={size} />
      <span className="text-[22px] leading-none tracking-tight">
        <span className={dark ? "font-light text-[#4ade80]" : "font-light text-[#139b45]"}>Frees</span>
        <span className={dark ? "font-bold text-white" : "font-bold text-[#1f2d4a]"}>Converts</span>
      </span>
    </Link>
  );
}
