import Link from "next/link";
import { CheckCircle2, Plus } from "lucide-react";
import { VisibilityButton } from "@/components/admin/RowActions";
import { getAdminListings, requireAdmin } from "@/lib/admin";
import { money } from "@/lib/format";

export const metadata = { title: "Places · Sarai admin" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ saved?: string; removed?: string; q?: string }> }) {
  await requireAdmin();
  const [sp, all] = await Promise.all([searchParams, getAdminListings()]);
  const q = sp.q?.trim().toLowerCase() ?? "";
  const listings = q ? all.filter((l) => `${l.title} ${l.city} ${l.area} ${l.type}`.toLowerCase().includes(q)) : all;
  const hidden = all.filter((l) => !l.published).length;

  return (
    <div className="shell max-w-[1280px] py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">Admin</p>
          <h1 className="text-[26px] font-semibold leading-tight">Places</h1>
          <p className="mt-1 text-sm text-muted">
            {all.length} in total · {all.length - hidden} on the site · {hidden} hidden
          </p>
        </div>
        <Link href="/admin/new" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3">
          <Plus aria-hidden className="size-4" strokeWidth={2.5} />
          Add a place
        </Link>
      </div>

      {(sp.saved || sp.removed) && (
        <p role="status" className="mt-6 flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm font-semibold">
          <CheckCircle2 aria-hidden className="size-5 text-success" />
          {sp.removed ? "Place removed." : "Saved. "}
          {sp.saved && (
            <Link href={`/rooms/${sp.saved}`} className="underline">
              View it on the site
            </Link>
          )}
        </p>
      )}

      <form className="mt-6">
        <input
          name="q"
          type="search"
          defaultValue={sp.q}
          placeholder="Find by title, city or area"
          aria-label="Find a place"
          className="h-11 w-full max-w-sm rounded-full border border-border-input px-4 text-sm"
        />
      </form>

      {listings.length === 0 ? (
        <p className="mt-10 text-muted">{q ? "No places match that." : "No places yet. Add the first one."}</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {listings.map((l) => (
            <li key={l.id} className="flex items-center gap-4 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.photos[0]} alt="" className="size-16 shrink-0 rounded-lg bg-surface object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/${l.id}`} className="block truncate font-semibold hover:underline">
                  {l.title}
                </Link>
                <p className="truncate text-sm text-muted">
                  {l.type} in {l.area}, {l.city} · {money(l.pricePerNight)} night · {l.photos.length} photos
                </p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold max-sm:hidden ${l.published ? "bg-success/10 text-success" : "bg-surface text-muted"}`}>
                {l.published ? "On the site" : "Hidden"}
              </span>
              <VisibilityButton id={l.id} published={l.published} />
              <Link href={`/admin/${l.id}`} className="rounded-lg border border-border-input px-4 py-2 text-sm font-semibold hover:border-text">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
