import { staticFile } from "remotion";

/**
 * Resolve a origem de um asset:
 * - URLs absolutas (http/https), `data:` e `blob:` são usadas como estão;
 * - qualquer outro valor é tratado como caminho relativo à pasta `public/`.
 */
export const resolveAsset = (src: string): string => {
  if (/^(https?:|data:|blob:)/.test(src)) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, ""));
};
