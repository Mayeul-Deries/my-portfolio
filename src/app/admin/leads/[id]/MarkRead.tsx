"use client";

import { useEffect } from "react";
import { markRead } from "../actions";

// Marking during the page render would also fire on prefetch, so it runs once the page is on screen.
export function MarkRead({ id }: { id: string }) {
  useEffect(() => {
    markRead(id).catch(console.error);
  }, [id]);
  return null;
}
