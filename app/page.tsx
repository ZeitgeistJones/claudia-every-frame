// The front door. Every edition is on the wall at once — nothing scrolls.
// Each song's name is set in that film's voice. Matched/Raw flips every print.

import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Cinzel,
  Fraunces,
  Fredoka,
  IBM_Plex_Mono,
  Italiana,
  Josefin_Sans,
  Lora,
  Oswald,
  Outfit,
} from "next/font/google";
import { readFileSync } from "node:fs";
import path from "node:path";
import { GalleryWall, type GalleryCard } from "@/components/gallery-wall";
import editionsFile from "@/public/editions.json";
import {
  editionBase,
  editionHasRaw,
  tintPercents,
  type Edition,
  type MosaicReport,
} from "@/lib/mosaic";

const display = Fraunces({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"] });
const aeroFace = Josefin_Sans({ subsets: ["latin"], weight: ["300"] });
const cakeFace = Fredoka({ subsets: ["latin"], weight: ["500"] });
const whitepillFace = Italiana({ subsets: ["latin"], weight: "400" });
const scrollFace = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"] });
const downforceFace = Oswald({ subsets: ["latin"], weight: ["500"] });
const airplaneFace = Outfit({ subsets: ["latin"], weight: ["300"] });
const blissFace = Lora({ subsets: ["latin"], weight: ["500"], style: ["italic"] });
const clodysseyFace = Cinzel({ subsets: ["latin"], weight: ["500"] });

type Voice = {
  fontClass: string;
  label: string;
  name: string;
  edge: string;
  glow: string;
  soft: string;
  flaps?: string[];
  words?: { text: string; color: string }[];
};

function tone(edge: string, glow: string, soft: string): Pick<Voice, "edge" | "glow" | "soft"> {
  return { edge, glow, soft };
}

const voices: Record<string, Voice> = {
  fable: {
    fontClass: display.className,
    label: "Fable",
    name: "text-[17px] italic text-[#E8A090] sm:text-[22px]",
    ...tone("#a86850", "#E8A090", "rgba(217,119,87,0.55)"),
  },
  aero: {
    fontClass: aeroFace.className,
    label: "AERO",
    name: "text-[13px] font-light tracking-[0.34em] text-[#d7e6ee] sm:text-[15px]",
    ...tone("#6a8490", "#d7e6ee", "rgba(186,214,224,0.5)"),
  },
  "the-cake-is-not-a-lie": {
    fontClass: cakeFace.className,
    label: "the cake is not a lie",
    name: "text-[12px] tracking-tight text-[#f3b4c6] sm:text-[15px]",
    ...tone("#a86a7c", "#f3b4c6", "rgba(243,180,198,0.5)"),
  },
  whitepill: {
    fontClass: whitepillFace.className,
    label: "Whitepill",
    name: "text-[15px] tracking-[0.14em] text-[#f7f4ef] sm:text-[20px]",
    ...tone("#cfc8be", "#f7f4ef", "rgba(247,244,239,0.4)"),
  },
  "dont-let-me-scroll": {
    fontClass: scrollFace.className,
    label: "don't let me scroll",
    name: "text-[10px] tracking-tight sm:text-[12px]",
    words: [
      { text: "don't", color: "#3ee0d6" },
      { text: "let", color: "#6aa4ff" },
      { text: "me", color: "#ff4f9a" },
      { text: "scroll", color: "#b794f6" },
    ],
    ...tone("#3d4f66", "#7eb6ff", "rgba(126,182,255,0.4)"),
  },
  downforce: {
    fontClass: downforceFace.className,
    label: "DOWNFORCE",
    name: "text-[15px] tracking-[0.08em] text-[#f4f6f8] sm:text-[20px]",
    ...tone("#9aa3ab", "#f4f6f8", "rgba(244,246,248,0.4)"),
  },
  "airplane-mode": {
    fontClass: airplaneFace.className,
    label: "Airplane mode",
    name: "text-[12px] font-light tracking-[0.08em] sm:text-[15px]",
    words: [
      { text: "Airplane", color: "#f7f5f2" },
      { text: "mode", color: "#ff9a45" },
    ],
    ...tone("#e08a4a", "#ff9a45", "rgba(255,154,69,0.45)"),
  },
  bliss: {
    fontClass: blissFace.className,
    label: "bliss",
    name: "text-[16px] italic text-[#a9d4f2] sm:text-[22px]",
    ...tone("#6a90aa", "#a9d4f2", "rgba(169,212,242,0.5)"),
  },
  clodyssey: {
    fontClass: clodysseyFace.className,
    label: "CLODYSSEY",
    name: "text-[11px] tracking-[0.18em] text-[#d5deea] sm:text-[13px]",
    ...tone("#7e8ea0", "#d5deea", "rgba(190,210,230,0.5)"),
  },
  "escape-velocity": {
    fontClass: display.className,
    label: "Escape velocity",
    name: "",
    flaps: ["ESCAPE", "VELOCITY"],
    ...tone("#5c6a78", "#9aabba", "rgba(154,171,186,0.4)"),
  },
};

const fallbackVoice: Voice = {
  fontClass: display.className,
  label: "",
  name: "text-[15px] italic text-[#f3e6d4] sm:text-[18px]",
  ...tone("#7a5344", "#E8A090", "rgba(217,119,87,0.45)"),
};

export const metadata: Metadata = {
  title: "Mosaic gallery — Claudia, Every Frame",
  description: "Every Claudia mosaic, hung together.",
};

type EditionsJson = {
  current: string | null;
  editions: Edition[];
};

type Tint = { light: number; color: number; overlay: number };

const data = editionsFile as EditionsJson;

function tintFor(edition: Edition, current: string | null): Tint | null {
  const base = editionBase(edition, current, "matched").replace(/^\//, "");
  try {
    const raw = JSON.parse(
      readFileSync(path.join(process.cwd(), "public", base, "report.json"), "utf8"),
    ) as MosaicReport;
    return tintPercents(raw.params);
  } catch (err) {
    console.error("[gallery] tint missing", edition.id, err);
    return null;
  }
}

function wallShape(count: number, targetAspect: number): { cols: number; rows: number } {
  if (count < 1) return { cols: 1, rows: 1 };
  let best = { cols: 1, rows: count, score: Number.POSITIVE_INFINITY };
  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    const waste = cols * rows - count;
    const aspect = cols / rows;
    const score = Math.abs(Math.log(aspect / targetAspect)) + waste * 0.08;
    if (score < best.score) best = { cols, rows, score };
  }
  return { cols: best.cols, rows: best.rows };
}

export default function GalleryPage() {
  const editions = data.editions;
  const current = data.current;
  const wide = wallShape(editions.length, 2.3);
  const narrow = wallShape(editions.length, 0.5);
  const tints = editions.map((edition) => tintFor(edition, current));
  const first = tints.find((tint) => tint);
  const sharedMatchedTint =
    first &&
    tints.every(
      (tint) =>
        tint &&
        tint.light === first.light &&
        tint.color === first.color &&
        tint.overlay === first.overlay,
    )
      ? first
      : null;

  const cards: GalleryCard[] = editions.map((edition, index) => {
    const voice = voices[edition.id] ?? { ...fallbackVoice, label: edition.label };
    return {
      id: edition.id,
      label: voice.label || edition.label,
      live: edition.id === current,
      matchedSrc: `${editionBase(edition, current, "matched")}/claudia-mosaic-x.jpg`,
      rawSrc: editionHasRaw(edition)
        ? `${editionBase(edition, current, "raw")}/claudia-mosaic-x.jpg`
        : null,
      voice: {
        fontClass: voice.fontClass,
        name: voice.name,
        edge: voice.edge,
        glow: voice.glow,
        soft: voice.soft,
        flaps: voice.flaps,
        words: voice.words,
      },
      matchedTint: sharedMatchedTint ? null : tints[index],
    };
  });

  return (
    <main className={`${display.className} fixed inset-0 flex flex-col overflow-hidden bg-[#070605] text-[#f4efe6]`}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 62% 48% at 50% 44%, rgba(217,119,87,0.13), transparent 70%), radial-gradient(ellipse 90% 70% at 50% 110%, rgba(0,0,0,0.5), transparent 46%), radial-gradient(ellipse 80% 40% at 50% -10%, rgba(0,0,0,0.45), transparent 50%)",
        }}
      />
      <Suspense fallback={null}>
        <GalleryWall
          cards={cards}
          currentId={current}
          sharedMatchedTint={sharedMatchedTint}
          narrow={narrow}
          wide={wide}
        />
      </Suspense>
    </main>
  );
}
