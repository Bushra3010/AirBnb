import Link from "next/link";

// Sarai's own mark: an open archway (a sarai is a traveller's inn).
export default function Logo() {
  return (
    <Link href="/" aria-label="Sarai home" className="flex items-center gap-1.5 text-accent">
      <svg viewBox="0 0 32 32" aria-hidden className="size-8">
        <path d="M6 29V15a10 10 0 0 1 20 0v14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M12 29v-9a4 4 0 0 1 8 0v9" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span className="text-[22px] font-bold tracking-tight max-lg:hidden">sarai</span>
    </Link>
  );
}
