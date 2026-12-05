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
};

/** Reações do mascote LPV (movimentos discretos do corpo). */
export type MascotReaction =
  | "idle"
  | "wave"
  | "surprised"
  | "shrug"
  | "sad"
  | "cheer"
  | "nod"
  | "point";

/**
 * Origem de uma imagem, sempre exibida no selo da janela de mídia
 * (STYLE_GUIDE.md §6: não apresentar ilustração como registro real).
 */
export type ShotSource =
  | "captura" // captura do evento/jogo
  | "gameplay" // partida real
  | "teaser" // material oficial de divulgação
  | "arte" // arte-chave oficial
  | "arquivo" // imagem real de outro momento (contexto)
  | "ilustracao"; // representação visual, não é registro

/** Tempos (`at`) em segundos absolutos da narração/vídeo. */
export type LpvShot = {
  src: string;
  at: number;
  source: ShotSource;
  camera?: CameraMove;
  /** Legenda curta da imagem (ex.: "Mapa do Capítulo 1"). */
  caption?: string;
};

/** Frase curta sincronizada com a fala; `accent` recebe destaque laranja. */
export type LpvBeat = { text: string; at: number; accent?: string[] };

export type LpvCard =
  | { kind: "stamp"; text: string; at: number; until?: number }
  | {
      kind: "list";
      at: number;
      title?: string;
      tone?: "negative" | "positive" | "neutral";
      items: { text: string; at: number }[];
    }
  | {
      kind: "meter";
      at: number;
      label: string;
      from: number;
      to: number;
      note?: string;
    }
  | {
      kind: "versus";
      at: number;
      left: { label: string; src: string; at: number };
      right: { label: string; src: string; at: number };
    }
  | { kind: "glitch"; at: number; until?: number; label?: string }
  | {
      kind: "question";
      at: number;
      kicker: string;
      lines: { text: string; accent?: string[] }[];
      options: [string, string];
      cta: string;
    };

/**
 * Template LPV (STYLE_GUIDE.md): frase curta no topo, selo de categoria,
 * janela com capturas reais em movimento, cartões e mascote oficial na base.
 */
export type LpvSceneSpec = SceneBase & {
  type: "lpv";
  /** Selo de categoria (ex.: "O MISTÉRIO"). */
  badge?: string;
  /** Título da barra da janela de mídia. */
  windowTitle?: string;
  beats: LpvBeat[];
  shots: LpvShot[];
  cards?: LpvCard[];
  mascot?: { reaction: MascotReaction; at: number }[];
  /** Início da cena e duração total do vídeo (preenchidos pela produção). */
  startSeconds?: number;
  videoSeconds?: number;
};

export type SceneSpec =
  | TitleSceneSpec
  | MediaSceneSpec
  | BulletsSceneSpec
  | ExplainerSceneSpec
  | LpvSceneSpec;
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
