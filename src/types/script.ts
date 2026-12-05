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

/** Elemento que entra num instante da cena (segundos desde o início da cena). */
export type Timed = { text: string; at: number };

/** Mensagem de chat (demonstração "chat"). */
export type ChatMessage = Timed & {
  author: string;
  /** Estilo da mensagem: espectador, streamer ou conta oficial (destaque). */
  role?: "viewer" | "streamer" | "official";
};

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
      /** "down" pinta o destaque de laranja (queda); padrão "up" (verde). */
      trend?: "up" | "down";
    }
  | {
      /** Valor que conta de 0 até `value`, itens e carimbo. */
      kind: "price";
      label: string;
      currency: string;
      value: number;
      suffix?: string;
      countAt: number;
      countSeconds: number;
      items?: Timed[];
      stamp?: Timed;
    }
  | {
      /** Tela de transmissão ao vivo com conteúdos sendo liberados. */
      kind: "stream";
      title: string;
      channel: Timed;
      unlocks: Timed[];
    }
  | {
      kind: "chat";
      messages: ChatMessage[];
      /** Indicador "digitando…" de um autor. */
      typing?: { author: string; at: number };
    }
  | {
      /** Citação em destaque, revelada em partes, com tradução. */
      kind: "quote";
      author: string;
      source: string;
      parts: Timed[];
      translation?: Timed;
    }
  | {
      /** Dois lados comparados (ex.: quem ganha × quem paga). */
      kind: "compare";
      left: { label: string; value: string; caption: string; at: number };
      right: { label: string; value: string; caption: string; at: number };
      /** Fichas que se empilham no lado direito. */
      chips?: { text: string; at: number; count: number };
    }
  | {
      /** Medidor que enche entre `from` e `to` (0–100). */
      kind: "meter";
      label: string;
      from: number;
      to: number;
      fillAt: number;
      fillSeconds: number;
      reactions?: Timed[];
      stamp?: Timed;
    }
  | {
      /** Cartões que entram em sequência, com etiqueta opcional. */
      kind: "cards";
      items: (Timed & { tag?: string; icon?: string })[];
    }
  | {
      /** Inventário cujos itens são removidos, seguido de um aviso. */
      kind: "removal";
      title: string;
      items: string[];
      removeAt: number;
      stamp: string;
      intro?: Timed;
      note?: Timed;
    }
  | {
      /** Pergunta final com duas opções e chamada para comentar. */
      kind: "poll";
      question: Timed;
      options: (Timed & { icon: string })[];
      cta: Timed;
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
  /** Movimento de câmera sutil sobre a cena inteira. Padrão: nenhum. */
  camera?: CameraMove;
  /** Gesto da cena anterior (continuidade do braço; preenchido automaticamente). */
  previousGesture?: RobotGesture;
  /** Frase falada (preenchida a partir do texto do segmento). */
  phrase?: string;
  /**
   * Tempo real de cada palavra da frase, relativo ao início da cena
   * (preenchido a partir da transcrição do segmento, quando houver).
   */
  phraseWords?: Caption[];
  /** Duração da fala, em segundos (preenchida automaticamente). */
  phraseSeconds?: number;
  /** Total de etapas do vídeo (preenchido automaticamente). */
  stepTotal?: number;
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
