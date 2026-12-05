import React from "react";
import { Img, staticFile } from "remotion";
import { IconBranch, IconDoc, IconRepo } from "./art";
import { THEME } from "../../config/theme";
import { C, Card, Chip, FONT, FS, FW, Marker, R, S } from "./kit";

/**
 * Evidências: trechos LITERAIS dos avisos DMCA da Take-Two publicados em
 * github.com/github/dmca (conferidos no repositório em 05/12/2026).
 * Cada trecho marcado com `m` recebe marca-texto na cena.
 */

type Parte = string | { m: string; k: string };

export type Aviso = {
  arquivo: string; // caminho no repositório github/dmca
  data: string; // data de publicação do aviso
  repo: string; // repositório alvo
  trecho: Parte[];
};

const DMCA = "github.com/github/dmca · ";

export const AVISOS = {
  leonidaVazamento: {
    arquivo: "2026/11/2026-11-24-take-two.md",
    data: "24/11/2026",
    repo: "ItsNotRexed/Leonida",
    trecho: [
      {
        m: "On November 20, 2026, stolen game files from an Xbox Series build of Grand Theft Auto VI were publicly distributed.",
        k: "vazou",
      },
      " ",
      { m: "The following day, this Leonida repository opened", k: "dia" },
      " with the purpose of running the Xbox Series version of GTA VI on PC.",
    ],
  },
  leonidaRede: {
    arquivo: "2026/11/2026-11-24-take-two.md",
    data: "24/11/2026",
    repo: "ItsNotRexed/Leonida",
    trecho: [
      "Note: Because the reported network that contained the allegedly infringing content was larger than one hundred (100) repositories, [...] GitHub processed the takedown notice against the entire ",
      { m: "network of 3,007 repositories", k: "rede" },
      ".",
    ],
  },
  victoryBase: {
    arquivo: "2026/12/2026-12-01-take-two-6.md",
    data: "01/12/2026",
    repo: "Marvisak/VIctory",
    trecho: [
      "Furthermore, third parties are actively using GitHub to host and distribute the proceeds of their work to ",
      { m: "decompile, translate, and recompile", k: "processo" },
      " these leaked console binaries into ",
      { m: "an unauthorized, functioning PC build", k: "funcional" },
      " of GRAND THEFT AUTO VI prior to Take-Two's commercial release.",
    ],
  },
  macos: {
    arquivo: "2026/12/2026-12-01-take-two-10.md",
    data: "01/12/2026",
    repo: "halfwave50/VIctory-macOS-halfwave50",
    trecho: [
      "The repository is directly described as “VIctory for Apple Silicon Macs: runs the Xbox Series build of GTA VI (GTA 6) with Wine + D3DMetal. ",
      { m: "World, sunlight, shadows and saves work; 2–5 fps on an M4 Pro", k: "mac" },
      ", tested on M2–M5. Source only, bring your own game.”",
    ],
  },
  xbox2windows: {
    arquivo: "2026/12/2026-12-03-take-two-5.md",
    data: "03/12/2026",
    repo: "R0Y00/Xbox2Windows",
    trecho: [
      "The repository is described as a “Static recompilation research for Xbox Series X|S software on x64 Windows, with source-built CPU and GPU tests. ",
      { m: "Full-game startup is unverified.", k: "nao" },
      "”",
    ],
  },
  mandy: {
    arquivo: "2026/12/2026-12-03-take-two-4.md",
    data: "03/12/2026",
    repo: "ProjectLeonida/mandy",
    trecho: [
      "The repository’s README directly details the project as “",
      { m: "A continuation of Leonida", k: "cont" },
      ", the Xbox > PC port interface for GTA VI”, confirming that this repository is building off of taken down repository, Leonida and several others, per the Credits.",
    ],
  },
  kelvaroq: {
    arquivo: "2026/12/2026-12-03-take-two.md",
    data: "03/12/2026",
    repo: "stellarr-studio/kelvaroq",
    trecho: [
      "The repository directly acknowledges ",
      { m: "recently taken down repositories VIctory and victory-fork as its native engine", k: "motor" },
      " [...] VIctory, by [private] and contributors, provides the native engine's loader, runtime services, Direct3D 12 renderer and shader recompiler.",
    ],
  },
} satisfies Record<string, Aviso>;

/** Visualizador do aviso: caminho real, data, texto literal e marca-texto. */
export const DocViewer: React.FC<{
  aviso: Aviso;
  frame: number;
  marks: Record<string, number>; // chave do trecho → quadro absoluto
  width?: number;
  fontSize?: number;
}> = ({ aviso, frame, marks, width = 860, fontSize = FS.doc }) => (
  <Card
    width={width}
    padding={S.lg}
    title={`${DMCA}${aviso.arquivo.split("/").pop()}`}
    plainTitle
    icon={<IconDoc size={26} color={C.orange} />}
  >
    <div style={{ display: "flex", gap: S.sm, marginBottom: S.md, flexWrap: "wrap" }}>
      <Chip kind="light" size={FS.small}>
        AVISO DMCA · TAKE-TWO
      </Chip>
      <Chip kind="muted" size={FS.small}>
        {aviso.data}
      </Chip>
      <Chip kind="muted" size={FS.small}>
        {aviso.repo}
      </Chip>
    </div>
    <div
      style={{
        fontFamily: FONT.mono,
        fontSize,
        lineHeight: 1.5,
        color: C.textMuted,
        whiteSpace: "pre-wrap",
      }}
    >
      {aviso.trecho.map((p, i) =>
        typeof p === "string" ? (
          <span key={i}>{p}</span>
        ) : (
          <Marker key={i} frame={frame} at={marks[p.k] ?? 1e9} dur={Math.min(40, 6 + p.m.length / 3)}>
            {p.m}
          </Marker>
        ),
      )}
    </div>
  </Card>
);

/** Tradução/explicação curta de um trecho (exibida perto do documento). */
export const Translation: React.FC<{ children: React.ReactNode; width?: number }> = ({ children, width }) => (
  <div
    style={{
      width,
      padding: `${S.sm}px ${S.md}px`,
      borderRadius: R.sm,
      background: C.surface,
      color: C.surfaceText,
      fontFamily: FONT.heading,
      fontSize: FS.card,
      fontWeight: FW.heavy,
      lineHeight: 1.2,
      boxShadow: THEME.shadows.soft,
      borderLeft: `10px solid ${C.orange}`,
    }}
  >
    {children}
  </div>
);

/** Cartão de repositório (desenho próprio, não imita a interface do GitHub). */
export const RepoCard: React.FC<{
  owner: string;
  name: string;
  quote?: React.ReactNode;
  meta?: React.ReactNode;
  width?: number;
  accent?: boolean;
  dimmed?: number;
  badge?: React.ReactNode;
}> = ({ owner, name, quote, meta, width = 780, accent, dimmed = 0, badge }) => (
  <Card width={width} accent={accent} dimmed={dimmed} padding={S.lg}>
    <div style={{ display: "flex", alignItems: "center", gap: S.sm }}>
      <IconRepo size={34} color={C.orange} />
      <div style={{ fontFamily: FONT.heading, fontSize: FS.card, fontWeight: FW.bold, whiteSpace: "nowrap" }}>
        <span style={{ color: C.textMuted }}>{owner} / </span>
        <span style={{ color: C.text, fontWeight: FW.heavy }}>{name}</span>
      </div>
      <div style={{ flex: 1 }} />
      {badge}
    </div>
    {quote ? (
      <div
        style={{
          marginTop: S.md,
          fontFamily: FONT.mono,
          fontSize: FS.doc,
          lineHeight: 1.45,
          color: C.text,
        }}
      >
        {quote}
      </div>
    ) : null}
    {meta ? (
      <div
        style={{
          marginTop: S.md,
          display: "flex",
          gap: S.sm,
          alignItems: "center",
          fontFamily: FONT.body,
          fontSize: FS.small,
          color: C.textMuted,
          flexWrap: "wrap",
        }}
      >
        <IconBranch size={24} />
        {meta}
      </div>
    ) : null}
  </Card>
);

/** Janela de navegador própria com barra de endereço e status HTTP. */
export const BrowserFrame: React.FC<{
  url: string;
  status?: React.ReactNode;
  width?: number;
  children: React.ReactNode;
}> = ({ url, status, width = 860, children }) => (
  <div
    style={{
      width,
      borderRadius: R.md,
      overflow: "hidden",
      background: C.surface,
      boxShadow: THEME.shadows.window,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: S.sm,
        padding: `${S.sm}px ${S.md}px`,
        background: C.surfaceHeader,
        borderBottom: `2px solid ${C.surfaceBorder}`,
      }}
    >
      <div
        style={{
          flex: 1,
          padding: `${S.xs}px ${S.md}px`,
          borderRadius: R.pill,
          background: C.surface,
          fontFamily: FONT.mono,
          fontSize: FS.small,
          color: C.surfaceText,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span style={{ color: C.surfaceTextMuted }}>https://</span>
        {url}
      </div>
      {status}
    </div>
    <div style={{ background: "#FFFFFF" }}>{children}</div>
  </div>
);

/** Captura real da página do repositório removido (HTTP 451, 04/12/2026). */
export const Capture451: React.FC<{ width: number }> = ({ width }) => (
  <Img
    src={staticFile("productions/lpv-gta6-pc/capturas/github-451-victory.png")}
    style={{ width, display: "block", padding: S.md, boxSizing: "border-box" }}
  />
);
