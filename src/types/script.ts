/**
 * Modelo de dados de um vídeo ("roteiro").
 * A montagem (src/assembly) transforma um VideoScript em cenas,
 * camadas de áudio e legendas. Todos os tipos são serializáveis em JSON
 * para que possam vir de arquivos, de props da linha de comando ou
 * do painel de props do Remotion Studio.
 */

/** Movimentos de câmera sutis aplicados sobre imagens/vídeos. */
export type CameraMove =
  | "none"
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "pan-up"
  | "pan-down";

export type MediaSource = {
  kind: "image" | "video";
  /** Caminho relativo a `public/` ou URL absoluta. */
  src: string;
  /** Como a mídia preenche o quadro. Padrão: "cover". */
  fit?: "cover" | "contain";
  /** Apenas vídeo: iniciar a partir deste segundo do arquivo. */
  startAtSeconds?: number;
  /** Apenas vídeo: manter o áudio original do clipe. Padrão: false. */
  withAudio?: boolean;
};

type SceneBase = {
  /** Identificador único da cena dentro do roteiro. */
  id: string;
  durationInSeconds: number;
  /** Narração própria da cena; começa junto com a cena. */
  narration?: AudioClip;
};

export type TitleSceneSpec = SceneBase & {
  type: "title";
  title: string;
  subtitle?: string;
  /** Rótulo pequeno acima do título (ex.: "NOVIDADE", "TUTORIAL"). */
  kicker?: string;
};

export type MediaSceneSpec = SceneBase & {
  type: "media";
  media: MediaSource;
  camera?: CameraMove;
  /** Texto sobreposto à mídia, posicionado na zona segura superior. */
  headline?: string;
};

export type BulletsSceneSpec = SceneBase & {
  type: "bullets";
  title: string;
  items: string[];
};

/** Expressões do robô apresentador. */
export type RobotExpression = "neutral" | "happy" | "surprised" | "thinking";

/** Gestos do robô apresentador. */
export type RobotGesture = "idle" | "point" | "celebrate";

/** Conteúdos da janela de demonstração. */
export type DemoContent =
  | {
      kind: "terminal";
      /** Linhas digitadas em sequência; `ok` mostra um check ao final. */
      lines: { text: string; ok?: boolean; comment?: boolean }[];
    }
  | { kind: "prompt"; text: string }
  | {
      kind: "checklist";
      /** Itens passam de "carregando" para "concluído" em sequência. */
      items: string[];
    }
  | {
      kind: "bars";
      bars: { label: string; value: number }[];
      /** Legenda dos valores (ex.: "milhões de parâmetros"). */
      unit?: string;
    }
  | {
      kind: "line";
      points: number[];
      /** Destaque exibido no canto (ex.: "+40%"). */
      highlight?: string;
      unit?: string;
    }
  | StageDemo;

/** Tom de destaque dos elementos de palco (laranja = marca). */
export type StageTone = "orange" | "green" | "red" | "neutral";

/** Texto curto que entra em um instante da cena (segundos desde o início da cena). */
export type TimedChip = { text: string; at: number; tone?: StageTone };

/**
 * Demonstrações "de palco": quadros escuros e cinematográficos dentro da janela.
 * Todos os tempos (`at`, `...At`) são em segundos desde o início da cena,
 * para sincronizar com palavras da narração.
 */
export type StageDemo =
  | {
      kind: "trophy";
      /** drop: cai com impacto · alone: pequeno e solitário · verdict: gira dividido. */
      mode: "drop" | "alone" | "verdict";
      /** Momento do impacto (drop). */
      impactAt?: number;
      /** Texto grande sobre o palco. */
      text?: string;
      textAt?: number;
      /** Número grande com impacto (alone). */
      number?: string;
      numberAt?: number;
      chips?: TimedChip[];
      /** verdict: rótulos dos dois lados (positivo e negativo). */
      yes?: { text: string; at: number };
      no?: { text: string; at: number };
      /** Cartão de encerramento com a marca do canal. */
      endCardAt?: number;
    }
  | {
      kind: "count";
      value: string;
      at: number;
      label?: string;
      chips?: TimedChip[];
    }
  | {
      kind: "nominees";
      category: string;
      items: string[];
      /** Índice do item destacado. */
      highlight: number;
      highlightNote?: string;
      date?: { text: string; at: number };
      /** Controle lacrado entra neste instante. */
      sealed?: { text: string; at: number };
    }
  | { kind: "mystery"; label: string; at: number }
  | {
      kind: "calendar";
      month: string;
      daysInMonth: number;
      /** Dia da semana do dia 1 (0 = domingo). */
      firstWeekday: number;
      marks: { day: number; label: string; tone: StageTone; at: number }[];
      /** Destaque entre duas datas (ex.: "1 dia de folga"). */
      gap?: { text: string; at: number };
      clock?: { text: string; at: number };
    }
  | {
      kind: "delays";
      steps: { label: string; ok: boolean; at: number }[];
      /** Possibilidade descartada, em tracejado. */
      ghost?: { label: string; at: number };
    }
  | {
      kind: "envelope";
      label: string;
      grabAt: number;
      stamp?: { text: string; at: number };
    }
  | { kind: "map"; timerAt: number; label?: string }
  | {
      kind: "quote";
      author: string;
      role: string;
      quote: string;
      source: string;
      stamp?: { text: string; at: number };
    }
  | {
      kind: "score";
      value: number;
      at: number;
      label: string;
      chips?: TimedChip[];
      /** Balança que pende para o lado indicado. */
      scale: { yes: string; no: string; at: number };
    }
  | {
      kind: "versus";
      left: { value: string; label: string };
      right: { value: string; label: string };
      /** "?" se desfaz e o valor da direita cai. */
      revealAt: number;
      chips?: TimedChip[];
    };

/**
 * Template principal do estúdio (docs/DIRECAO_VISUAL.md):
 * frase falada, selo de etapa, janela de demonstração e robô apresentador.
 */
export type ExplainerSceneSpec = SceneBase & {
  type: "explainer";
  /** Título da barra da janela. */
  windowTitle: string;
  demo: DemoContent;
  /** Etapa exibida no selo. Omitir em gancho/encerramento. */
  step?: { number: number; label: string };
  /** Palavras da frase destacadas com sublinhado laranja. */
  keywords?: string[];
  expression?: RobotExpression;
  gesture?: RobotGesture;
  /** Frase falada (preenchida a partir do texto do segmento). */
  phrase?: string;
  /** Duração da fala, em segundos (preenchida automaticamente). */
  phraseSeconds?: number;
  /** Total de etapas do vídeo (preenchido automaticamente). */
  stepTotal?: number;
  /**
   * Início de cada palavra da frase, em segundos desde o início da cena
   * (sincronismo exato com a narração). Sem isso, o tempo é proporcional.
   */
  wordStarts?: number[];
};

export type SceneSpec =
  | TitleSceneSpec
  | MediaSceneSpec
  | BulletsSceneSpec
  | ExplainerSceneSpec;
export type SceneType = SceneSpec["type"];

/**
 * Legenda temporizada. O formato (text/startMs/endMs) é compatível com
 * o tipo `Caption` de `@remotion/captions`, facilitando integração futura
 * com transcrições sem precisar converter dados.
 */
export type Caption = {
  text: string;
  startMs: number;
  endMs: number;
};

export type AudioClip = {
  /** Caminho relativo a `public/` ou URL absoluta. */
  src: string;
  /** Volume de 0 a 1. */
  volume?: number;
};

export type SoundEffect = AudioClip & {
  /** Momento, em segundos desde o início do vídeo, em que o efeito toca. */
  atSeconds: number;
};

export type MusicTrack = AudioClip & {
  /** Fade-in e fade-out em segundos. Padrão: 1s. */
  fadeSeconds?: number;
  /** Repetir a trilha até o fim do vídeo. Padrão: true. */
  loop?: boolean;
  /**
   * Volume enquanto há narração (ducking). Padrão: 40% de `volume`.
   * Só se aplica quando existe `narration` no roteiro.
   */
  duckedVolume?: number;
};

export type VideoScript = {
  title: string;
  scenes: SceneSpec[];
  /** Duração da transição (fade) entre cenas, em segundos. Padrão: 0.3. */
  transitionSeconds?: number;
  narration?: AudioClip;
  music?: MusicTrack;
  soundEffects?: SoundEffect[];
  captions?: Caption[];
  /** Desenha as zonas seguras dos apps por cima do vídeo (apenas para revisão). */
  showSafeZones?: boolean;
};
