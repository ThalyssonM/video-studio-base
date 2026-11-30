import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DOC_LOOK } from "../config";
import { Captions } from "../overlay/Captions";
import { FilmLook } from "../overlay/FilmLook";
import { HypothesisTag, LocationLabel, TitleCard } from "../overlay/Labels";
import { Shot } from "../overlay/Shot";
import { SHOTS } from "./shots";
import { allPhrases, phraseStart, segEnd, segStart, TOTAL_FRAMES } from "./timing";

/**
 * "O mistério do Mary Celeste" — documentário curto em 3D low-poly.
 * Cada plano é um canvas 3D próprio; a lista de planos (shots.ts) é ancorada
 * nos tempos reais da narração (timing.json).
 */
export const MaryCeleste: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => {
        const next = SHOTS[i + 1];
        const end = next ? next.start + (next.fadeIn ?? 0) : TOTAL_FRAMES;
        const from = s.start;
        const duration = Math.max(1, end - from);
        const C = s.component;
        return (
          <Sequence key={s.id} name={s.id} from={from} durationInFrames={duration} premountFor={0}>
            <Shot duration={duration} grade={s.grade} fadeIn={s.fadeIn} dipOut={s.dipOut} dipIn={s.dipIn}>
              <C from={from} duration={duration} />
            </Shot>
          </Sequence>
        );
      })}
      <FilmLook />
      <LocationLabel from={segStart("s2-partida") + 4} to={phraseStart("s2-partida", 1) - 4} place="NOVA YORK" date="NOVEMBRO DE 1872" />
      <LocationLabel from={segStart("s3-encontro") + 4} to={phraseStart("s3-encontro", 1) - 6} place="OCEANO ATLÂNTICO" date="PERTO DOS AÇORES · DEZ. 1872" />
      <HypothesisTag from={segStart("s6-hipotese") + 4} to={segEnd("s6-hipotese") - 6} />
      <LocationLabel from={segStart("s7-final") + 6} to={phraseStart("s7-final", 1) - 8} place="HAITI" date="1885" />
      <TitleCard from={phraseStart("s1-gancho", 3) - 6} to={segEnd("s1-gancho") + 2} kicker="O MISTÉRIO DO" title="MARY CELESTE" />
      <TitleCard from={phraseStart("s7-final", 1) + 20} to={TOTAL_FRAMES} kicker="O NAVIO FANTASMA" title="MARY CELESTE" sub="1872 · LPV" />
      <Captions phrases={allPhrases()} />
      <Audio src={staticFile("productions/mary-celeste/mix.wav")} />
      {/* fade-out final */}
      <Sequence from={TOTAL_FRAMES - DOC_LOOK.crossfadeFrames} layout="none">
        <FinalFade />
      </Sequence>
    </AbsoluteFill>
  );
};

const FinalFade: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, f / DOC_LOOK.crossfadeFrames) }} />;
};
