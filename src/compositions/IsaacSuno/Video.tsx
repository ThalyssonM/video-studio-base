import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "../Gta6Pc/fonts";
import { SourceLine } from "../Gta6Pc/kit";
import { Backdrop, DateBadge, Finish, Presenter, SpokenHeadline } from "./global";
import { SceneAbertura, SceneAtualizacao, SceneMetadados, SceneReacao } from "./scenesA";
import { SceneCriador, SceneFinal, ScenePergunta, SceneRemocao } from "./scenesB";
import { FIM_DA_FALA, TOTAL_FRAMES, at, cena, sec } from "./timing";

loadFonts();

/** Origem do que a tela mostra. Só o que a narração afirma; ilustrações são marcadas no palco. */
const FONTES: { de: number; ate: number; texto: string }[] = [
  { de: at("m3", "metadados"), ate: sec(cena("metadados").fim), texto: "jogadores que analisaram os arquivos de áudio da atualização" },
  { de: at("r3"), ate: at("r4"), texto: "críticas da comunidade · página do conteúdo na Steam" },
  { de: at("r4"), ate: sec(cena("reacao").fim), texto: "avaliações da Steam · ilustração, sem números" },
  { de: at("e2"), ate: sec(cena("criador").fim), texto: "declaração de Edmund McMillen" },
  { de: at("p1", "Nicalis"), ate: sec(cena("remocao").fim), texto: "atualização para PC lançada pela Nicalis" },
  { de: at("q1", "sem"), ate: sec(cena("pergunta").fim), texto: "origem das faixas sem esclarecimento" },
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

export const IsaacSunoVideo: React.FC = () => {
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
      <SceneAtualizacao frame={frame} />
      <SceneMetadados frame={frame} />
      <SceneReacao frame={frame} />
      <SceneCriador frame={frame} />
      <SceneRemocao frame={frame} />
      <ScenePergunta frame={frame} />
      <SceneFinal frame={frame} />
      <Sources frame={frame} />
      <SpokenHeadline frame={frame} />
      <DateBadge frame={frame} />
      <Presenter frame={frame} />
      <Finish frame={frame} />
      <Audio src={staticFile("productions/lpv-isaac-suno/mixagem.wav")} />
    </AbsoluteFill>
  );
};
