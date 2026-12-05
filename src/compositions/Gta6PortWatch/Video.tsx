import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "../Gta6Pc/fonts";
import { SourceLine } from "../Gta6Pc/kit";
import { Backdrop, DateBadge, Finish, Presenter, SpokenHeadline } from "./global";
import { SceneAbertura, SceneDesafio, SceneGancho, SceneOrigem, SceneRanking } from "./scenesA";
import { SceneCaminhos, SceneDiferenca, SceneFinal, SceneRemocoes, SceneSignificado } from "./scenesB";
import { FIM_DA_FALA, TOTAL_FRAMES, at, cena, sec } from "./timing";

loadFonts();

/** Fontes exibidas abaixo do palco. Dados só da narração (ranking comunitário PortWatch VI). */
const FONTES: { de: number; ate: number; texto: string }[] = [
  { de: at("b1", "ranking"), ate: sec(cena("gancho").fim), texto: "ranking comunitário PortWatch VI · testes e relatos" },
  { de: at("r2"), ate: sec(cena("ranking").fim), texto: "PortWatch VI · pontuações de testes da comunidade" },
  { de: at("s2"), ate: sec(cena("significado").fim), texto: "critérios descritos pelo PortWatch VI" },
  { de: at("d3"), ate: at("d5"), texto: "PortWatch VI · seção de projetos derrubados" },
  { de: at("p2"), ate: sec(cena("diferenca").fim), texto: "escala de pontuação do PortWatch VI" },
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

export const Gta6PortWatchVideo: React.FC = () => {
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
      <SceneOrigem frame={frame} />
      <SceneDesafio frame={frame} />
      <SceneRanking frame={frame} />
      <SceneSignificado frame={frame} />
      <SceneRemocoes frame={frame} />
      <SceneCaminhos frame={frame} />
      <SceneDiferenca frame={frame} />
      <SceneFinal frame={frame} />
      <Sources frame={frame} />
      <SpokenHeadline frame={frame} />
      <DateBadge frame={frame} />
      <Presenter frame={frame} />
      <Finish frame={frame} />
      <Audio src={staticFile("productions/lpv-gta6-portwatch/mixagem.wav")} />
    </AbsoluteFill>
  );
};
