"use client";

import React from "react";

/**
 * Code 39 barcode renderer (SVG) — genuinely scannable.
 *
 * Code 39 encodes 0-9, A-Z, space and - . $ / + %, framed by a `*` start/stop.
 * Each character is 9 elements (5 bars + 4 spaces) alternating bar/space, 3 of
 * them "wide"; characters are separated by one narrow space.
 */
const CODE39: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn",
  "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw",
  "8": "wnnwnnwnn", "9": "nnwwnnwnn", A: "wnnnnwnnw", B: "nnwnnwnnw",
  C: "wnwnnwnnn", D: "nnnnwwnnw", E: "wnnnwwnnn", F: "nnwnwwnnn",
  G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", J: "nnnnwwwnn",
  K: "wnnnnnnww", L: "nnwnnnnww", M: "wnwnnnnwn", N: "nnnnwnnww",
  O: "wnnnwnnwn", P: "nnwnwnnwn", Q: "nnnnnnwww", R: "wnnnnnwwn",
  S: "nnwnnnwwn", T: "nnnnwnwwn", U: "wwnnnnnnw", V: "nwwnnnnnw",
  W: "wwwnnnnnn", X: "nwnnwnnnw", Y: "wwnnwnnnn", Z: "nwwnwnnnn",
  "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", $: "nwnwnwnnn",
  "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn", "*": "nwnnwnwnn",
};

export function Barcode39({
  value,
  height = 56,
  narrow = 2,
  className,
}: {
  value: string;
  height?: number;
  narrow?: number;
  className?: string;
}) {
  const clean = (value || "")
    .toUpperCase()
    .split("")
    .filter((c) => CODE39[c] && c !== "*")
    .join("");
  const chars = `*${clean}*`.split("");
  const wide = narrow * 3;

  const bars: { x: number; w: number }[] = [];
  let x = 0;
  chars.forEach((ch, ci) => {
    const pattern = CODE39[ch];
    for (let i = 0; i < pattern.length; i++) {
      const w = pattern[i] === "w" ? wide : narrow;
      const isBar = i % 2 === 0; // elements start with a bar
      if (isBar) bars.push({ x, w });
      x += w;
    }
    // inter-character narrow gap (not after the last char)
    if (ci < chars.length - 1) x += narrow;
  });

  const totalWidth = x;

  return (
    <svg
      className={className}
      viewBox={`0 0 ${totalWidth} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Barcode ${clean}`}
    >
      <rect x={0} y={0} width={totalWidth} height={height} fill="#ffffff" />
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={height} fill="#0f172a" />
      ))}
    </svg>
  );
}
