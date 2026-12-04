import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  actionPose,
  DEFAULT_DURATION,
  type MascotAction,
} from "../components/mascot/actions";
import {
  ACTION_FRAMING,
  FACE_CLOSEUP,
  FULL_BODY,
  MascotCanvas,
  REFERENCE_FRAMING,
} from "../components/mascot/MascotCanvas";
import {
  NEUTRAL_POSE,
  REFERENCE_POSE,
  type MascotExpression,
} from "../components/mascot/pose";
import type { MascotViewName } from "../config/mascot";
import { THEME } from "../config/theme";

/**
 * FOLHA DE MODELO DO MASCOTE: composição de aprovação (docs/MASCOTE.md).
 * Não faz parte do pipeline de produções.
 *
 * Páginas: 1) referência × modelo; 2) vistas; 3) expressões;
 * 4–5) catálogo de ações em loop.
 */

const C = THEME.colors;
const S = THEME.spacing;
/** Referência oficial, copiada para public/ para ser exibida no Studio. */
const REFERENCE_SRC = "mascote/professor.png";

const PAGE_SECONDS = { compare: 6, views: 6, expressions: 5, actions: 8 };

const Page: React.FC<{
  index: number;
  title: string;
  note: string;
  children: React.ReactNode;
}> = ({ index, title, note, children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: C.background,
      padding: `${S.xl}px ${S.xl}px ${S.lg}px`,
      fontFamily: THEME.fonts.body,
      color: C.text,
      gap: S.lg,
    }}
  >
    <div style={{ display: "flex", alignItems: "baseline", gap: S.md }}>
      <span
        style={{
          color: C.orange,
          fontSize: THEME.fontSizes.subtitle,
          fontWeight: THEME.fontWeights.heavy,
        }}
      >
        {index}
      </span>
      <span
        style={{
          fontSize: THEME.fontSizes.subtitle,
          fontWeight: THEME.fontWeights.heavy,
        }}
      >
        {title}
      </span>
      <span
        style={{
          marginLeft: "auto",
          fontSize: THEME.fontSizes.windowTitle,
          fontWeight: THEME.fontWeights.bold,
          color: C.orange,
          border: `2px solid ${C.orange}`,
          borderRadius: THEME.radii.pill,
          padding: `${S.xs}px ${S.md}px`,
        }}
      >
        AGUARDANDO APROVAÇÃO
      </span>
    </div>
    <div
      style={{
        fontSize: THEME.fontSizes.windowTitle,
        color: C.textMuted,
        marginTop: -S.md,
      }}
    >
      {note}
    </div>
    <div
      style={{
        flex: 1,
        display: "flex",
        gap: S.md,
        justifyContent: "center",
        alignItems: "stretch",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const Card: React.FC<{
  label: string;
  sublabel?: string;
  light?: boolean;
  width: number;
  children: React.ReactNode;
}> = ({ label, sublabel, light, width, children }) => (
  <div
    style={{
      width,
      display: "flex",
      flexDirection: "column",
      borderRadius: THEME.radii.md,
      overflow: "hidden",
      backgroundColor: light ? C.referenceBackground : C.backgroundRaised,
      boxShadow: THEME.shadows.soft,
    }}
  >
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </div>
    <div
      style={{
        padding: `${S.sm}px ${S.md}px`,
        backgroundColor: light ? C.surfaceHeader : C.background,
        color: light ? C.surfaceText : C.text,
        fontSize: THEME.fontSizes.windowTitle,
        fontWeight: THEME.fontWeights.bold,
      }}
    >
      {label}
      {sublabel ? (
        <div
          style={{
            fontFamily: THEME.fonts.mono,
            fontWeight: THEME.fontWeights.regular,
            fontSize: THEME.fontSizes.windowTitle * 0.8,
            color: light ? C.surfaceTextMuted : C.textMuted,
          }}
        >
          {sublabel}
        </div>
      ) : null}
    </div>
  </div>
);

/** Tempo da página, em segundos. */
const usePageTime = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const ComparePage: React.FC = () => {
  const size = 760;
  return (
    <Page
      index={1}
      title="Referência × modelo 3D"
      note="Mesmo ângulo, mesmo enquadramento e a pose da imagem oficial (references/mascote/professor.png)."
    >
      <Card
        label="Referência oficial"
        sublabel="professor.png"
        light
        width={size}
      >
        <Img
          src={staticFile(REFERENCE_SRC)}
          style={{ width: size, height: size, objectFit: "contain" }}
        />
      </Card>
      <Card
        label="Modelo 3D"
        sublabel="vista: reference · pose: REFERENCE_POSE"
        light
        width={size}
      >
        <MascotCanvas
          width={size}
          height={size}
          pose={REFERENCE_POSE}
          view="reference"
          framing={REFERENCE_FRAMING}
        />
      </Card>
    </Page>
  );
};

const VIEWS: { view: MascotViewName; label: string }[] = [
  { view: "front", label: "Frente" },
  { view: "threeQuarter", label: "Três quartos" },
  { view: "profile", label: "Perfil" },
  { view: "back", label: "Costas" },
];

const ViewsPage: React.FC = () => {
  const t = usePageTime();
  const { pose } = actionPose("idle", 0, t);
  const w = 420;
  return (
    <Page
      index={2}
      title="Vistas"
      note="Pose neutra com respiração. Todo movimento é de corpo rígido: o cubo nunca se deforma."
    >
      {VIEWS.map(({ view, label }) => (
        <Card key={view} label={label} sublabel={`vista: ${view}`} width={w}>
          <MascotCanvas
            width={w}
            height={680}
            pose={pose}
            expression="default"
            view={view}
            framing={FULL_BODY}
            shadow
          />
        </Card>
      ))}
    </Page>
  );
};

const EXPRESSIONS: { id: MascotExpression; label: string; sub: string }[] = [
  { id: "default", label: "Padrão (oficial)", sub: "> <" },
  { id: "blink", label: "Piscar (proposta)", sub: "– –" },
  { id: "surprised", label: "Surpresa (proposta)", sub: "o o" },
  { id: "attentive", label: "Atento (proposta)", sub: "• •" },
];

const ExpressionsPage: React.FC = () => {
  const w = 420;
  return (
    <Page
      index={3}
      title="Expressões"
      note="O rosto padrão é o da referência. As alternativas usam o mesmo traço, cor e posição dos olhos; sem boca nem elementos novos."
    >
      {EXPRESSIONS.map(({ id, label, sub }) => (
        <Card key={id} label={label} sublabel={sub} width={w}>
          <MascotCanvas
            width={w}
            height={680}
            pose={NEUTRAL_POSE}
            expression={id}
            view="front"
            framing={FACE_CLOSEUP}
          />
        </Card>
      ))}
    </Page>
  );
};

const ACTION_LABELS: Record<MascotAction, string> = {
  idle: "Respirar e piscar",
  point: "Apontar",
  hop: "Pulinho de sucesso",
  tilt: "Inclinar a cabeça",
  surprised: "Surpresa",
  wave: "Acenar",
  cheer: "Comemorar",
  watch: "Sentar e observar",
  encourage: "Incentivar",
  peek: "Espiar",
};

/** Card que repete a ação em loop, com uma pausa em idle entre repetições. */
const ActionCard: React.FC<{ action: MascotAction; width: number }> = ({
  action,
  width,
}) => {
  const t = usePageTime();
  const duration = DEFAULT_DURATION[action];
  const period = Math.max(2.4, duration + 1.2);
  const local = (t % period) - 0.4;
  const { pose, expression } = actionPose(action, local, t, {
    direction: "up-left",
  });
  return (
    <Card
      label={ACTION_LABELS[action]}
      sublabel={`${action}${duration ? ` · ${duration}s` : ""}`}
      width={width}
    >
      <MascotCanvas
        width={width}
        height={700}
        pose={pose}
        expression={expression}
        view="reference"
        framing={ACTION_FRAMING}
        shadow
      />
    </Card>
  );
};

const ActionsPage: React.FC<{ index: number; actions: MascotAction[] }> = ({
  index,
  actions,
}) => (
  <Page
    index={index}
    title={`Ações ${index - 3}/2`}
    note="Gestos curtos, em loop para revisão. No vídeo, cada ação é sincronizada com uma palavra da narração e volta para o idle."
  >
    {actions.map((a) => (
      <ActionCard key={a} action={a} width={336} />
    ))}
  </Page>
);

/** Duração total da folha, em segundos. */
export const MASCOT_SHEET_SECONDS =
  PAGE_SECONDS.compare +
  PAGE_SECONDS.views +
  PAGE_SECONDS.expressions +
  PAGE_SECONDS.actions * 2;

export const MascotModelSheet: React.FC = () => {
  const { fps } = useVideoConfig();
  const pages: { seconds: number; node: React.ReactNode; name: string }[] = [
    {
      seconds: PAGE_SECONDS.compare,
      node: <ComparePage />,
      name: "1 Referência × modelo",
    },
    { seconds: PAGE_SECONDS.views, node: <ViewsPage />, name: "2 Vistas" },
    {
      seconds: PAGE_SECONDS.expressions,
      node: <ExpressionsPage />,
      name: "3 Expressões",
    },
    {
      seconds: PAGE_SECONDS.actions,
      node: (
        <ActionsPage
          index={4}
          actions={["idle", "point", "hop", "tilt", "surprised"]}
        />
      ),
      name: "4 Ações 1/2",
    },
    {
      seconds: PAGE_SECONDS.actions,
      node: (
        <ActionsPage
          index={5}
          actions={["wave", "cheer", "watch", "encourage", "peek"]}
        />
      ),
      name: "5 Ações 2/2",
    },
  ];
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.background }}>
      {pages.map((p) => {
        const start = from;
        from += p.seconds * fps;
        return (
          <Sequence
            key={p.name}
            name={p.name}
            from={start}
            durationInFrames={p.seconds * fps}
          >
            {p.node}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
