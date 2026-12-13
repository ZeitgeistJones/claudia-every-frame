"use client";

// Mosaic gallery wall — prints hung in a lamp-lit room. Matched/Raw flips every frame.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { wallCardGridColumn } from "@/lib/gallery-wall-layout";
import type { MosaicViewMode } from "@/lib/mosaic";

export type GalleryCard = {
  id: string;
  label: string;
  live: boolean;
  matchedSrc: string;
  rawSrc: string | null;
  voice: {
    fontClass: string;
    name: string;
    edge: string;
    glow: string;
    soft: string;
    flaps?: string[];
    words?: { text: string; color: string }[];
  };
  matchedTint: { light: number; color: number; overlay: number } | null;
};

export function GalleryWall({
  cards,
  currentId,
  sharedMatchedTint,
  narrow,
  wide,
}: {
  cards: GalleryCard[];
  currentId: string | null;
  sharedMatchedTint: { light: number; color: number; overlay: number } | null;
  narrow: { cols: number; rows: number };
  wide: { cols: number; rows: number };
}) {
  const anyRaw = cards.some((c) => c.rawSrc);
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<MosaicViewMode>(() =>
    searchParams.get("mode") === "raw" ? "raw" : "matched",
  );
  const effective: MosaicViewMode = mode === "raw" && anyRaw ? "raw" : "matched";

  const enterHref = useMemo(() => {
    if (!currentId) return "/";
    return effective === "raw" ? `/view/${currentId}?mode=raw` : `/view/${currentId}`;
  }, [currentId, effective]);

  return (
    <>
      <div className="gallery-room" aria-hidden="true">
        <div className="gallery-plaster" />
        <div className="gallery-wash" />
        <div className="gallery-rail" />
        <div className="gallery-floor" />
        <div className="gallery-grain" />
      </div>

      <header className="relative z-10 flex shrink-0 items-end justify-between gap-3 px-5 pt-3 pb-1 sm:px-10 sm:pt-5">
        <div>
          <h1 className="text-[26px] leading-none font-medium italic tracking-tight text-[#f3e6d4] sm:text-[32px]">
            Mosaic gallery
          </h1>
          <p className="mt-1 font-sans text-[11px] tracking-[0.16em] text-[#e8d4bc]/55 uppercase">
            Every photograph of her, once
          </p>
        </div>
        <div className="mb-0.5 flex flex-wrap items-center justify-end gap-2">
          {anyRaw && (
            <div
              role="group"
              aria-label="Mosaic view"
              className="flex items-center rounded-full border border-[#e8d4bc]/18 bg-[#120c09]/55 p-0.5 font-sans text-[11px] tracking-wide backdrop-blur-sm"
            >
              <button
                type="button"
                onClick={() => setMode("matched")}
                className={
                  effective === "matched"
                    ? "rounded-full bg-[#e8d4bc]/18 px-2.5 py-1 font-medium text-[#f6efe4]"
                    : "rounded-full px-2.5 py-1 text-[#e8d4bc]/55 hover:text-[#f6efe4]"
                }
              >
                Matched
              </button>
              <button
                type="button"
                onClick={() => setMode("raw")}
                className={
                  effective === "raw"
                    ? "rounded-full bg-[#e8d4bc]/18 px-2.5 py-1 font-medium text-[#f6efe4]"
                    : "rounded-full px-2.5 py-1 text-[#e8d4bc]/55 hover:text-[#f6efe4]"
                }
              >
                Raw
              </button>
            </div>
          )}
          <Link
            href={enterHref}
            className="font-sans text-[11px] tracking-[0.2em] text-[#e8d4bc]/50 uppercase transition-colors duration-300 hover:text-[#E8A090]"
          >
            Enter
          </Link>
        </div>
      </header>

      <style>{`
        .gallery-room {
          pointer-events: none;
          position: absolute;
          inset: 0;
          overflow: hidden;
        }
        .gallery-plaster {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 90% 70% at 50% 28%, #3a2a22 0%, #241812 42%, #140e0b 100%);
        }
        .gallery-wash {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 55% 42% at 50% 40%, rgba(232, 168, 112, 0.16), transparent 70%),
            radial-gradient(ellipse 80% 36% at 50% 100%, rgba(8, 5, 4, 0.72), transparent 55%);
        }
        .gallery-rail {
          position: absolute;
          left: 0;
          right: 0;
          top: 4.4rem;
          height: 3px;
          background: linear-gradient(180deg, #8a6a4e, #4a3428 55%, #2a1c16);
          box-shadow: 0 1px 0 rgba(255, 220, 180, 0.12);
        }
        .gallery-floor {
          position: absolute;
          left: -8%;
          right: -8%;
          bottom: -6%;
          height: 22%;
          background:
            linear-gradient(180deg, rgba(20, 12, 9, 0) 0%, #1a110d 18%, #0e0908 100%);
          transform: perspective(420px) rotateX(18deg);
          transform-origin: bottom center;
          box-shadow: inset 0 18px 40px rgba(0, 0, 0, 0.35);
        }
        .gallery-grain {
          position: absolute;
          inset: 0;
          opacity: 0.22;
          mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>");
        }
        .gallery-wall {
          --wall-cols: ${narrow.cols};
          --wall-rows: ${narrow.rows};
          --wall-gap: 1rem;
          flex: 1;
          min-height: 0;
          height: 100%;
          display: grid;
          grid-template-columns: repeat(var(--wall-cols), minmax(0, 1fr));
          grid-template-rows: repeat(var(--wall-rows), minmax(0, 1fr));
          align-items: center;
          justify-items: center;
        }
        .gallery-card {
          height: 100%;
          width: 100%;
          min-height: 0;
          justify-content: center;
        }
        .gallery-frame {
          position: relative;
          display: flex;
          max-height: calc(100% - 2.4rem);
          max-width: 100%;
        }
        .gallery-lamp {
          position: absolute;
          left: 18%;
          right: 18%;
          top: -7px;
          height: 5px;
          border-radius: 1px;
          background: linear-gradient(180deg, #d9b48a, #8a6240);
          box-shadow: 0 10px 18px 4px rgba(232, 176, 110, 0.18);
          z-index: 1;
        }
        .gallery-lamp::after {
          content: "";
          position: absolute;
          left: -6%;
          right: -6%;
          top: 5px;
          height: 70px;
          background: linear-gradient(180deg, rgba(255, 214, 160, 0.22), transparent 78%);
          pointer-events: none;
        }
        .flaps { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 6px; }
        .flap-row { display: flex; gap: 2px; }
        .flap {
          position: relative;
          display: grid;
          place-items: center;
          width: clamp(11px, 1.15vw, 16px);
          height: clamp(15px, 1.55vw, 22px);
          border-radius: 1px;
          background: linear-gradient(#f7f4ee 0 50%, #e6e1d6 50% 100%);
          color: #161411;
          font-family: var(--font-sans), "Helvetica Neue", Helvetica, Arial, sans-serif;
          font-weight: 700;
          font-size: clamp(8px, 0.9vw, 11px);
          line-height: 1;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 0 rgba(0,0,0,0.45);
        }
        .flap::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: calc(50% - 0.5px);
          height: 1px;
          background: rgba(22, 20, 17, 0.28);
        }
        .gallery-print {
          max-height: calc(100% - 2.4rem);
          width: auto;
          max-width: 100%;
          height: auto;
          border: 1px solid rgba(20, 12, 8, 0.9);
          outline: 3px solid #1c1410;
          box-shadow:
            0 0 0 4px var(--edge),
            0 14px 28px -12px rgba(0,0,0,0.75),
            0 0 40px -18px var(--soft);
          transition: box-shadow 0.5s ease, opacity 0.25s ease;
        }
        .gallery-frame .gallery-print {
          max-height: none;
        }
        .group:hover .gallery-print,
        .gallery-print[data-live="true"] {
          box-shadow:
            0 0 0 4px var(--glow),
            0 16px 32px -10px rgba(0,0,0,0.8),
            0 0 34px -6px var(--soft);
        }
        @media (min-width: 900px) {
          .gallery-rail { top: 4.75rem; }
          .gallery-wall {
            --wall-cols: ${wide.cols};
            --wall-rows: ${wide.rows};
            --wall-gap: 1.6rem;
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-content: center;
            align-items: flex-end;
            gap: 1rem var(--wall-gap);
            grid-template-columns: none;
            grid-template-rows: none;
          }
          .gallery-card {
            flex: 0 1 calc((100% - (var(--wall-cols) - 1) * var(--wall-gap)) / var(--wall-cols));
            max-width: calc((100% - (var(--wall-cols) - 1) * var(--wall-gap)) / var(--wall-cols));
            max-height: calc((100% - (var(--wall-rows) - 1) * 1rem) / var(--wall-rows));
            min-width: 0;
            height: auto;
            justify-content: flex-end;
          }
        }
      `}</style>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center">
        <section className="gallery-wall min-h-0 w-full px-6 sm:px-12">
          {cards.map((card, index) => {
            const src =
              effective === "raw" && card.rawSrc ? card.rawSrc : card.matchedSrc;
            const href =
              effective === "raw" && card.rawSrc
                ? `/view/${card.id}?mode=raw`
                : `/view/${card.id}`;
            const tint =
              effective === "matched" && !sharedMatchedTint ? card.matchedTint : null;
            const voice = card.voice;
            const narrowColumn = wallCardGridColumn(index, cards.length, narrow.cols);
            return (
              <Link
                key={card.id}
                href={href}
                style={narrowColumn ? { gridColumn: narrowColumn } : undefined}
                className="gallery-card group flex min-h-0 min-w-0 flex-col items-center"
              >
                <span className="gallery-frame">
                  <span className="gallery-lamp" />
                  <img
                    src={src}
                    alt=""
                    data-live={card.live ? "true" : undefined}
                    style={{
                      ["--edge" as string]: voice.edge,
                      ["--glow" as string]: voice.glow,
                      ["--soft" as string]: voice.soft,
                    }}
                    className="gallery-print object-contain"
                  />
                </span>
                {voice.flaps ? (
                  <span className="flaps" aria-label={card.label}>
                    {voice.flaps.map((word) => (
                      <span className="flap-row" key={word}>
                        {[...word].map((letter, letterIndex) => (
                          <span className="flap" aria-hidden="true" key={`${word}-${letterIndex}`}>
                            {letter}
                          </span>
                        ))}
                      </span>
                    ))}
                  </span>
                ) : voice.words ? (
                  <p
                    className={`${voice.fontClass} mt-2 max-w-full shrink-0 text-center leading-none whitespace-nowrap ${voice.name}`}
                  >
                    {voice.words.map((word, wordIndex) => (
                      <span key={word.text} style={{ color: word.color }}>
                        {wordIndex > 0 ? " " : ""}
                        {word.text}
                      </span>
                    ))}
                  </p>
                ) : (
                  <p
                    style={{ color: voice.glow }}
                    className={`${voice.fontClass} mt-2 max-w-full shrink-0 text-center leading-none whitespace-nowrap ${voice.name}`}
                  >
                    {card.label}
                  </p>
                )}
                {tint ? (
                  <p className="mt-0.5 max-w-full shrink-0 text-center font-sans text-[8px] text-[#e8d4bc]/40">
                    {tint.light}% light · {tint.color}% color · {tint.overlay}% overlay
                  </p>
                ) : null}
              </Link>
            );
          })}
        </section>

        <div className="relative z-10 shrink-0 px-6 pt-2 pb-3 text-center sm:pt-3">
          <p className="font-sans text-[11px] leading-relaxed text-[#e8d4bc]/38">
            {effective === "raw"
              ? "Raw view · tiles are the original photographs · no color match or overlay · different layout from Matched."
              : sharedMatchedTint
                ? `Each photograph leans toward the portrait behind it — ${sharedMatchedTint.light}% of its light, ${sharedMatchedTint.color}% of its color, ${sharedMatchedTint.overlay}% of the portrait laid on top.`
                : "Each photograph leans toward the portrait behind it."}
          </p>
          <p className="mt-1 font-sans text-[11px] tracking-wide text-[#e8d4bc]/48">
            Claudia by anabology · photographs from{" "}
            <a
              href="https://claudia.gallery/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#e8d4bc]/25 underline-offset-2 transition-colors hover:text-[#E8A090]"
            >
              claudia.gallery
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
