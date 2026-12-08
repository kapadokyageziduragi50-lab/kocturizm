"use client";

import { useEffect, useRef } from "react";

/** Bot tuzağı: insanlara görünmeyen alan + form açılış zamanı. */
export function useAntiSpam() {
  const started = useRef<number | null>(null);
  useEffect(() => { started.current = Date.now(); }, []);
  return { elapsed: () => (started.current === null ? 0 : Date.now() - started.current) };
}

export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Web siteniz<input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
    </div>
  );
}
