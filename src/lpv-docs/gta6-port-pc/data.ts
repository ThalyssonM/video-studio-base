import type { Capture, Rect } from "../../visual-tests/gta6-port-teaser/evidence";
import capturas from "./capturas.json";

/**
 * Evidências reais usadas no vídeo. Capturas geradas por
 * producoes-lpv/gta6-port-pc/ferramentas/capturar.js (Chromium, texto puro dos
 * avisos DMCA em raw.githubusercontent.com; páginas dos repositórios no GitHub).
 * Os trechos destacados foram medidos no navegador sobre o texto exato.
 */

const DIR = "lpv-docs/gta6-port-pc/capturas/";

type AvisoJson = {
  url: string;
  pagina: string;
  data: string;
  repo: string;
  imagem: string;
  larguraCss: number;
  alturaCss: number;
  escala: number;
  trechos: Record<string, { citacao: string; linhas: number[][] }>;
};

const avisos = capturas.avisos as Record<string, AvisoJson>;

export type NoticeId =
  | "leonida"
  | "victory"
  | "victory-macos"
  | "victory-nvidia"
  | "anyxboxx"
  | "xbox2windows"
  | "kelvaroq"
  | "scarlettport";

export type Notice = Capture & { pagina: string; data: string };

const toNotice = (id: NoticeId): Notice => {
  const a = avisos[id];
  if (!a) throw new Error(`Captura ${id} ausente em capturas.json`);
  return {
    src: DIR + a.imagem,
    url: a.url,
    pagina: a.pagina,
    noticeDate: a.data,
    data: a.data,
    repo: a.repo,
    network: 0,
    imgWidth: a.larguraCss * a.escala,
    imgHeight: a.alturaCss * a.escala,
    scale: a.escala,
    highlights: Object.fromEntries(
      Object.entries(a.trechos).map(([k, t]) => [
        k,
        { quote: t.citacao, rects: t.linhas as unknown as Rect[] },
      ]),
    ),
  };
};

export const NOTICE = (id: NoticeId): Notice => toNotice(id);

/** Retângulos de um trecho (falha cedo se o trecho não existir). */
export const rectsOf = (id: NoticeId, trecho: string): readonly Rect[] => {
  const h = NOTICE(id).highlights[trecho];
  if (!h) throw new Error(`Trecho ${trecho} ausente em ${id}`);
  return h.rects;
};

/** Centro vertical (px CSS) de um trecho, para enquadrar a câmera. */
export const focusOf = (id: NoticeId, trecho: string): number => {
  const r = rectsOf(id, trecho);
  const top = r[0][1];
  const last = r[r.length - 1];
  return (top + last[1] + last[3]) / 2;
};

/** Checagem real das páginas dos repositórios (HTTP e mensagem exibida). */
export const REPO_STATUS = capturas.status as {
  repo: string;
  url: string;
  http: number;
  mensagem: string;
  imagem: string | null;
}[];

export const CAPTURED_AT = capturas.capturadoEm;

/**
 * Totais dos 22 avisos DMCA ligados a GTA VI publicados em github/dmca entre
 * 24/11 e 03/12/2026 (soma das redes informadas pelo GitHub; alguns valores
 * vêm arredondados como "2.7k", "3.4k", "1k", "1.2k"). 1 dos 22 é um remake
 * do minijogo de fliperama do jogo, não um port.
 */
export const DMCA_TOTALS = {
  notices: 22,
  firstDate: "24/11",
  lastDate: "03/12/2026",
  days: 10,
  repositories: 13890,
  leonida: 3007,
  victoryNetwork: 2700,
} as const;

/** Nomes reais de espelhos/forks listados no aviso do VIctory (01/12/2026). */
export const VICTORY_FORKS = [
  "VIctory-AMD",
  "VIctory-Linux",
  "victory-rtx5060",
  "victory-rtx2060-dlssg",
  "victory-rx5700xt-compat",
  "victory-perf",
  "VIctory-compact",
  "victory-speed",
  "leonida-victory",
  "victory-fork-nv",
] as const;

/**
 * Manchetes reproduzidas como TEXTO (veículo + título), não como captura:
 * as páginas dos veículos estão bloqueadas na rede desta produção.
 */
export const HEADLINES = {
  pcgamer: {
    outlet: "PC Gamer",
    title:
      "PC players aren't Grand Theft Auto 6's 'core' audience, Take-Two CEO says",
  },
  notebookcheck: {
    outlet: "Notebookcheck",
    title:
      "Cyberleek releases GTA 6 Xbox build, making playable PC port more realistic",
  },
  wccftech: {
    outlet: "Wccftech",
    title:
      "PlayStation 5 Emulation Mirrors PS4's Early Days… But Don't Expect To Run GTA 6",
  },
  bitdefender: {
    outlet: "Bitdefender",
    title: "Fake GTA VI PC client spreads malware through a ClickFix attack",
  },
  tweaktown: {
    outlet: "TweakTown",
    title:
      "GTA 6 on PC is now running at 66 FPS in 4K with DLSS, a week after the Xbox build leaked",
  },
  gamesbeat: {
    outlet: "GamesBeat · 13/10/2026",
    title: "Grand Theft Auto VI's PC release is slated for Q1 2027",
  },
} as const;
