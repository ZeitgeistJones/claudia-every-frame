"use client";

// Mosaic gallery wall — one Matched/Raw switch flips every print at once.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { WhiteLieLights } from "@/components/white-lie-lights";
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
    stack?: boolean;
    lights?: boolean;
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
      <header className="relative z-10 flex shrink-0 items-end justify-between gap-3 px-5 pt-4 pb-1 sm:px-8 sm:pt-6">
        <div>
          <h1 className="text-[28px] leading-none font-medium italic tracking-tight text-[#f6f0e6] sm:text-[34px]">
            <span className="mr-1.5 font-sans text-[0.62em] not-italic text-[#D97757]">✳</span>
            Mosaic gallery
          </h1>
          <p className="mt-1 font-sans text-[11px] tracking-wide text-[#f4efe6]/48">
            Every photograph of her, once.
          </p>
        </div>
        <div className="mb-1 flex flex-wrap items-center justify-end gap-2">
          {anyRaw && (
            <div
              role="group"
              aria-label="Mosaic view"
              className="flex items-center rounded-full border border-white/12 bg-black/40 p-0.5 font-sans text-[11px] tracking-wide backdrop-blur"
            >
              <button
                type="button"
                onClick={() => setMode("matched")}
                className={
                  effective === "matched"
                    ? "rounded-full bg-white/15 px-2.5 py-1 font-medium text-white"
                    : "rounded-full px-2.5 py-1 text-white/55 hover:text-white/85"
                }
              >
                Matched
              </button>
              <button
                type="button"
                onClick={() => setMode("raw")}
                className={
                  effective === "raw"
                    ? "rounded-full bg-white/15 px-2.5 py-1 font-medium text-white"
                    : "rounded-full px-2.5 py-1 text-white/55 hover:text-white/85"
                }
              >
                Raw
              </button>
            </div>
          )}
          <Link
            href={enterHref}
            className="font-sans text-[11px] tracking-[0.18em] text-[#f4efe6]/45 uppercase transition-colors duration-300 hover:text-[#E8A090]"
          >
            Enter
          </Link>
        </div>
      </header>

      <style>{`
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
          max-height: calc(100% - 3.4rem);
          width: auto;
          max-width: 100%;
          height: auto;
          box-shadow: 0 0 0 1px #140c09, 0 0 0 2px var(--edge), 0 18px 36px -14px rgba(0,0,0,0.85);
          transition: box-shadow 0.5s ease, opacity 0.25s ease;
        }
        .group:hover .gallery-print,
        .gallery-print[data-live="true"] {
          box-shadow: 0 0 0 1px #140c09, 0 0 0 2px var(--glow), 0 0 22px -4px var(--soft), 0 18px 36px -14px rgba(0,0,0,0.9);
        }
        @media (min-width: 900px) {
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

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 62% 48% at 50% 44%, rgba(217,119,87,0.13), transparent 70%), radial-gradient(ellipse 90% 70% at 50% 110%, rgba(0,0,0,0.5), transparent 46%), radial-gradient(ellipse 80% 40% at 50% -10%, rgba(0,0,0,0.45), transparent 50%)",
        }}
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-center">
        <section className="gallery-wall min-h-0 w-full px-5 sm:px-10">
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
                {voice.lights ? (
                  <>
                    <span className="sr-only">{card.label}</span>
                    <WhiteLieLights />
                  </>
                ) : voice.flaps ? (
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
                    className={`${voice.fontClass} mt-2 max-w-full shrink-0 text-center leading-[0.95] ${voice.stack ? "whitespace-pre" : "whitespace-nowrap"} ${voice.name}`}
                  >
                    {card.label}
                  </p>
                )}
                {tint ? (
                  <p className="mt-0.5 max-w-full shrink-0 text-center font-sans text-[8px] text-[#f4efe6]/40">
                    {tint.light}% light · {tint.color}% color · {tint.overlay}% overlay
                  </p>
                ) : null}
              </Link>
            );
          })}
        </section>

        <div className="shrink-0 px-6 pt-3 pb-3 text-center sm:pt-4">
          <p className="font-sans text-[11px] leading-relaxed text-[#f4efe6]/36">
            {effective === "raw"
              ? "Raw view · tiles are the original photographs · no color match or overlay · different layout from Matched."
              : sharedMatchedTint
                ? `Each photograph leans toward the portrait behind it — ${sharedMatchedTint.light}% of its light, ${sharedMatchedTint.color}% of its color, ${sharedMatchedTint.overlay}% of the portrait laid on top.`
                : "Each photograph leans toward the portrait behind it."}
          </p>
          <p className="mt-1 font-sans text-[11px] tracking-wide text-[#f4efe6]/45">
            Claudia by anabology · photographs from{" "}
            <a
              href="https://claudia.gallery/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#f4efe6]/25 underline-offset-2 transition-colors hover:text-[#E8A090]"
            >
              claudia.gallery
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
