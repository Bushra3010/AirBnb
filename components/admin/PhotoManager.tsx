"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "listing-photos";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const iconBtn = "grid size-8 place-items-center rounded-full bg-bg/95 shadow-card hover:bg-bg disabled:opacity-40";

// Photos for one listing. The first photo is the cover. The list goes to
// the server as JSON in a hidden field; uploads go straight to storage.
export default function PhotoManager({ initial }: { initial: string[] }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(0);
  const [problem, setProblem] = useState("");
  const [link, setLink] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setProblem("");
    const supabase = createClient();
    const list = [...files];
    setBusy(list.length);
    for (const file of list) {
      const ext = TYPES[file.type];
      if (!ext) setProblem(`${file.name} isn't a JPG, PNG or WebP image.`);
      else if (file.size > MAX_BYTES) setProblem(`${file.name} is over 5 MB. Use a smaller image.`);
      else {
        const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (error) setProblem(`Couldn't upload ${file.name}: ${error.message}`);
        else setPhotos((p) => [...p, supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl]);
      }
      setBusy((n) => n - 1);
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  function addLink() {
    const url = link.trim();
    if (!/^https:\/\/\S+$/.test(url)) return setProblem("Paste a full image link that starts with https://");
    if (photos.includes(url)) return setProblem("That photo is already added.");
    setProblem("");
    setPhotos((p) => [...p, url]);
    setLink("");
  }

  const move = (i: number, to: number) =>
    setPhotos((p) => {
      const next = [...p];
      const [item] = next.splice(i, 1);
      next.splice(to, 0, item);
      return next;
    });

  return (
    <div>
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />
      {photos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-input p-8 text-center text-sm text-muted">No photos yet. Add at least one; the first is the cover.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((src, i) => (
            <li key={src} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-bg/95 px-2.5 py-1 text-xs font-semibold shadow-card">Cover</span>}
              <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
                {i > 0 && (
                  <button type="button" onClick={() => move(i, 0)} aria-label={`Make photo ${i + 1} the cover`} title="Make cover" className={iconBtn}>
                    <Star aria-hidden className="size-4" />
                  </button>
                )}
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} className={iconBtn}>
                  <ArrowLeft aria-hidden className="size-4" />
                </button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === photos.length - 1} aria-label={`Move photo ${i + 1} later`} className={iconBtn}>
                  <ArrowRight aria-hidden className="size-4" />
                </button>
                <button type="button" onClick={() => setPhotos((p) => p.filter((x) => x !== src))} aria-label={`Remove photo ${i + 1}`} className={`${iconBtn} text-danger`}>
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-text px-4 py-2.5 text-sm font-semibold hover:bg-surface ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <ImagePlus aria-hidden className="size-4" />
          {busy ? `Uploading ${busy}…` : "Upload photos"}
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
            placeholder="…or paste an image link"
            aria-label="Image link"
            className="h-11 min-w-0 flex-1 rounded-lg border border-border-input px-3 text-sm"
          />
          <button type="button" onClick={addLink} className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-surface px-4 text-sm font-semibold hover:bg-hover">
            <Link2 aria-hidden className="size-4" />
            Add
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">JPG, PNG or WebP, up to 5 MB each. Up to 20 photos.</p>
      {problem && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
