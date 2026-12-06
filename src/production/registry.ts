import type { Production } from "./types";

/**
 * Descobre automaticamente todas as produções em
 * productions/<slug>/production.json (recurso do bundler do Remotion).
 * Basta criar a pasta: não é preciso registrar nada à mão.
 */
const context = require.context(
  "../../productions",
  true,
  /^\.\/[a-z0-9-]+\/production\.json$/,
);

export const productions: { slug: string; production: Production }[] = context
  .keys()
  .map((key) => ({
    slug: key.split("/")[1],
    production: context(key) as Production,
  }));

/** ID da composição usado pelo Studio e pelo comando de render. */
export const compositionId = (slug: string) => `prod-${slug}`;

/**
 * Composição de remendo do mascote: só a faixa inferior do vídeo
 * (a partir de LAYOUT.mascotStage.patchTop), usada por scripts/patch-mascot.mjs
 * para trocar a camada do mascote sem renderizar o vídeo inteiro de novo.
 */
export const mascotPatchId = (slug: string) => `patch-${slug}`;
