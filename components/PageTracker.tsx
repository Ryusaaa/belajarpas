"use client";
import { useEffect } from "react";
import { captureUtm, track } from "@/lib/track";

export default function PageTracker({ event }: { event?: string }) {
  useEffect(() => {
    captureUtm();
    if (event) track(event);
  }, [event]);
  return null;
}
