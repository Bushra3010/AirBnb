"use client";

import { useState, useTransition } from "react";
import { deleteListing, setPublished } from "@/app/admin/actions";

const btn = "rounded-lg px-3 py-2 text-sm font-semibold underline hover:bg-surface disabled:opacity-50";

export function VisibilityButton({ id, published }: { id: string; published: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => setPublished(id, !published))} className={btn}>
      {pending ? "…" : published ? "Hide" : "Show"}
    </button>
  );
}

export function DeleteButton({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Remove “${title}” for good? Its photos are deleted too. This can't be undone.`)) return;
          setError("");
          start(async () => {
            const result = await deleteListing(id);
            if (result?.error) setError(result.error);
          });
        }}
        className="rounded-lg border border-danger px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger/5 disabled:opacity-50"
      >
        {pending ? "Removing…" : "Remove this place"}
      </button>
      {error && (
        <p role="alert" className="max-w-xs text-right text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
