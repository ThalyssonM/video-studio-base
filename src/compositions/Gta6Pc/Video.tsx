import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./fonts";
import { Backdrop, DateBadge, Finish, Presenter, SpokenHeadline } from "./global";
import { SourceLine } from "./kit";
import { SceneAbertura } from "./scenes0";
import { SceneExpectativa, SceneGancho, SceneVazamento2022 } from "./scenes1";
import { SceneCorrida, SceneEngenharia, SceneVazamento2026 } from "./scenes2";
import { SceneDmca, SceneResultados } from "./scenes3";
import { SceneContinuacao, SceneFinal } from "./scenes4";
import { FIM_DA_FALA, TOTAL_FRAMES, at, cena, sec } from "./timing";

loadFonts();

/** Fontes exibidas na faixa abaixo do palco, por trecho da narração. */
const FONTES: { de: number; ate: number; texto: string }[] = [
  { de: at("g4"), ate: sec(cena("gancho").fim), texto: "avisos DMCA da Take-Two · github.com/github/dmca" },
  { de: at("e2"), ate: sec(cena("expectativa").fim), texto: "comunicados da Rockstar Games" },
  { de: at("h2", "invasão"), ate: sec(cena("vazamento2022").fim), texto: "Rockstar Games (set. 2022) · imprensa britânica" },
  { de: at("v2"), ate: at("v3"), texto: "aviso DMCA da Take-Two de 24/11/2026" },
  { de: at("v5"), ate: sec(cena("vazamento2026").fim), texto: "reportagens sobre o vazamento · sem confirmação oficial" },
  { de: at("c2"), ate: at("c3"), texto: "aviso DMCA de 24/11/2026 (repositório Leonida)" },
  { de: at("c3"), ate: sec(cena("corrida").fim), texto: "aviso DMCA de 01/12/2026 (VIctory e forks)" },
  { de: at("t2"), ate: sec(cena("engenharia").fim), texto: "descrições citadas nos avisos DMCA de dez. 2026" },
  { de: at("r3"), ate: at("r4"), texto: "aviso DMCA da Take-Two de 01/12/2026 (VIctory)" },
  { de: at("r4"), ate: at("r5"), texto: "aviso DMCA de 01/12/2026 (VIctory-macOS)" },
  { de: at("r5"), ate: at("r6"), texto: "relatos da comunidade · sem verificação independente" },
  { de: at("r6"), ate: sec(cena("resultados").fim), texto: "aviso DMCA de 03/12/2026 (Xbox2Windows)" },
  { de: at("d2"), ate: at("d6"), texto: "github.com/github/dmca · avisos de 24/11 a 03/12/2026" },
  { de: at("d6"), ate: sec(cena("dmca").fim), texto: "página do repositório verificada em 04/12/2026" },
  { de: at("n2"), ate: sec(cena("continuacao").fim), texto: "avisos DMCA de 03/12/2026 (mandy e kelvaroq)" },
  { de: at("f3"), ate: at("f4"), texto: "GamesBeat, 13/10/2026 · sem confirmação da Rockstar" },
];

const Sources: React.FC<{ frame: number }> = ({ frame }) => {
  const s = FONTES.find((x) => frame >= x.de && frame < x.ate);
  if (!s) return null;
  const o = Math.min(
    interpolate(frame, [s.de, s.de + 8], [0, 1], { extrapolateRight: "clamp" }),
    interpolate(frame, [s.ate - 8, s.ate], [1, 0], { extrapolateLeft: "clamp" }),
  );
  return <SourceLine text={s.texto} opacity={o} />;
};

export const Gta6PcVideo: React.FC = () => {
  const frame = useCurrentFrame();
  // escurece só depois da última palavra (o vídeo acaba junto com o arquivo de áudio)
  const fadeStart = Math.min(TOTAL_FRAMES - 3, Math.max(sec(FIM_DA_FALA) + 1, TOTAL_FRAMES - 8));
  const fadeOut = interpolate(frame, [fadeStart, TOTAL_FRAMES - 1], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <Backdrop frame={frame} />
      <SceneAbertura frame={frame} />
      <SceneGancho frame={frame} />
      <SceneExpectativa frame={frame} />
      <SceneVazamento2022 frame={frame} />
      <SceneVazamento2026 frame={frame} />
      <SceneCorrida frame={frame} />
      <SceneEngenharia frame={frame} />
      <SceneResultados frame={frame} />
      <SceneDmca frame={frame} />
      <SceneContinuacao frame={frame} />
      <SceneFinal frame={frame} />
      <Sources frame={frame} />
      <SpokenHeadline frame={frame} />
      <DateBadge frame={frame} />
      <Presenter frame={frame} />
      <Finish frame={frame} />
      <Audio src={staticFile("productions/lpv-gta6-pc/mixagem.wav")} />
    </AbsoluteFill>
  );
};
