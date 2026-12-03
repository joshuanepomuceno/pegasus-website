"use client";

import type { MouseEvent } from "react";

export function ConfirmDeleteButton() {
  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (!window.confirm("Delete this inquiry permanently? This cannot be undone.")) event.preventDefault();
  }
  return (
    <button
      type="submit"
      onClick={onClick}
      className="mt-3 rounded-lg border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-white"
    >
      Delete inquiry
    </button>
  );
}
