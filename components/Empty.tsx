import Link from "next/link";

export default function Empty({ icon, title, body, cta = "Browse homes", href = "/" }: { icon: React.ReactNode; title: string; body: string; cta?: string; href?: string }) {
  return (
    <div className="mx-auto mt-16 flex max-w-md flex-col items-center px-6 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-surface text-muted">{icon}</div>
      <h2 className="mt-4 text-[22px] font-semibold">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      <Link href={href} className="mt-6 rounded-lg bg-text px-6 py-3 text-sm font-semibold text-bg hover:bg-black">
        {cta}
      </Link>
    </div>
  );
}
