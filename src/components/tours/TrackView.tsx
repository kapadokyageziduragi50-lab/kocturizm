"use client";

import { useEffect } from "react";
import { recent } from "@/lib/local-list";

export function TrackView({ slug }: { slug: string }) {
  useEffect(() => { recent.touch(slug); }, [slug]);
  return null;
}
