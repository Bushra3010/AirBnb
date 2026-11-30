import Link from "next/link";

export default function Empty({ icon, title, body, cta = "Browse homes", href = "/" }: { icon: React.ReactNode; title: string; body: string; cta?: string; href?: string }) {
  return (
    <div className="mx-auto mt-16 flex max-w-md flex-col items-center text-center">
      <div className="grid size-14 place-items-center rounded-full bg-surface text-muted">{icon}</div>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      <Link href={href} className="mt-6 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-on-accent hover:bg-accent-hover">
        {cta}
      </Link>
    </div>
  );
}
