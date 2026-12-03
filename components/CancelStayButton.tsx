"use client";

import { useFormStatus } from "react-dom";
import { cancelStay } from "@/app/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="h-10 rounded-full border border-border-input px-4 text-sm font-bold hover:bg-surface disabled:opacity-60">
      {pending ? "Cancelling…" : "Cancel stay"}
    </button>
  );
}

export default function CancelStayButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={cancelStay}
      className="self-start"
      onSubmit={(e) => {
        if (!window.confirm(`Cancel your stay at "${title}"?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Submit />
    </form>
  );
}
