/**
 * TESTE VISUAL — evidências reais usadas no vídeo.
 *
 * Capturas de tela (navegador Chromium, janela de 300 px CSS, densidade 3x)
 * das notificações DMCA públicas no repositório github/dmca, abertas como
 * texto puro em raw.githubusercontent.com em 04/12/2026, sem edição
 * (apenas recorte da parte superior). Os retângulos de destaque foram
 * medidos no próprio navegador (Range.getClientRects) sobre o texto exato
 * citado em `quote`. Metadados: visual-tests/gta6-port-teaser/capturas.json.
 */

/** Retângulo em px CSS da página capturada (x, y, largura, altura). */
export type Rect = readonly [number, number, number, number];

export type Highlight = { quote: string; rects: readonly Rect[] };

export type Capture = {
  src: string;
  url: string;
  /** Data do aviso publicada no repositório github/dmca. */
  noticeDate: string;
  repo: string;
  /** Tamanho da rede de repositórios removida, segundo a nota do GitHub. */
  network: number;
  imgWidth: number;
  imgHeight: number;
  /** Fator entre px CSS e px da imagem. */
  scale: number;
  highlights: Record<string, Highlight>;
};

const RAW = "https://raw.githubusercontent.com/github/dmca/master/";
const DIR = "visual-tests/gta6-port-teaser/capturas/";

export const CAPTURES = {
  leonida: {
    src: `${DIR}dmca-leonida.png`,
    url: `${RAW}2026/11/2026-11-24-take-two.md`,
    noticeDate: "24/11/2026",
    repo: "ItsNotRexed/Leonida",
    network: 3007,
    imgWidth: 900,
    imgHeight: 4200,
    scale: 3,
    highlights: {
      network: {
        quote: "network of 3,007 repositories",
        rects: [[8, 148, 227, 15]],
      },
      recompilation: {
        quote:
          "Leonida Is A Native PC Recompilation Of The Xbox Version Of Grand Theft Auto 6",
        rects: [
          [16, 688, 180, 15],
          [8, 703, 290, 15],
          [8, 718, 141, 15],
        ],
      },
      leak: {
        quote:
          "On November 20, 2026, stolen game files from an Xbox Series build of Grand Theft Auto VI were publicly distributed",
        rects: [
          [8, 1183, 266, 15],
          [8, 1198, 274, 15],
          [8, 1213, 266, 15],
          [8, 1228, 86, 15],
        ],
      },
    },
  },
  scarlettport: {
    src: `${DIR}dmca-scarlettport.png`,
    url: `${RAW}2026/12/2026-12-01-take-two-9.md`,
    noticeDate: "01/12/2026",
    repo: "ZigZagBoi1/ScarlettPort",
    network: 282,
    imgWidth: 900,
    imgHeight: 2700,
    scale: 3,
    highlights: {
      network: {
        quote: "network of 282 repositories",
        rects: [
          [157, 118, 117, 15],
          [8, 133, 94, 15],
        ],
      },
    },
  },
  kelvaroq: {
    src: `${DIR}dmca-kelvaroq.png`,
    url: `${RAW}2026/12/2026-12-03-take-two.md`,
    noticeDate: "03/12/2026",
    repo: "stellarr-studio/kelvaroq",
    network: 141,
    imgWidth: 900,
    imgHeight: 2700,
    scale: 3,
    highlights: {
      network: {
        quote: "network of 141 repositories",
        rects: [
          [157, 118, 117, 15],
          [8, 133, 94, 15],
        ],
      },
    },
  },
} as const satisfies Record<string, Capture>;

/** Créditos exibidos no rodapé de cada plano. */
export const SOURCE_LINES = {
  notice: "FONTE · AVISO DMCA DA TAKE-TWO AO GITHUB · 24/11/2026 · github.com/github/dmca",
  notices: "FONTE · AVISOS DMCA DA TAKE-TWO · 24/11 A 03/12/2026 · github.com/github/dmca",
  research: "FONTE · PESQUISA LPV (04/12/2026) · DESEMPENHO RELATADO NOS PORTS NÃO OFICIAIS",
} as const;
