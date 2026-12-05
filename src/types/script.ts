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
  | RivalryDemo;

/** Lado de uma rivalidade: "a" usa `rivalA` (verde), "b" usa `rivalB` (vermelho). */
export type RivalSide = "a" | "b";

/**
 * Demonstrações de rivalidade e avaliações (placares, notas, perfis,
 * ilustrações). Todos os campos `...At` são instantes em segundos desde o
 * início da cena, usados para sincronizar o conteúdo com a narração.
 */
export type RivalryDemo =
  | {
      kind: "versus";
      left: string;
      leftAt: number;
      right: string;
      rightAt: number;
      title: string;
      titleAt: number;
      /** Medidor que enche dos dois lados (ex.: "vergonha"). */
      meterLabel?: string;
      meterAt?: number;
    }
  | {
      kind: "scoreboard";
      label: string;
      rows: {
        name: string;
        detail?: string;
        score: number;
        side: RivalSide;
        at: number;
      }[];
      /** Pulso nas notas (ex.: quando a nota é repetida na fala). */
      pulseAt?: number;
      tieLabel?: string;
      tieAt?: number;
      note?: string;
      noteAt?: number;
    }
  | {
      kind: "scoreDrop";
      label: string;
      game: string;
      value: number;
      max: number;
      dropAt: number;
      punchAt?: number;
      caption?: string;
      captionAt?: number;
    }
  | {
      kind: "profile";
      /** Rótulo genérico do perfil (nunca um nome de usuário real). */
      user: string;
      countAt: number;
      reviews: { game: string; score: number; at: number }[];
      emptyLabel: string;
      emptyAt: number;
      flagLabel: string;
      flagAt: number;
    }
  | {
      kind: "mission";
      question: string;
      verdict: string;
      verdictAt: number;
      /** O caso é descartado (cartão sai de cena). */
      ignoreAt: number;
      waitLabel: string;
      /** Contador da espera (ex.: 13) e unidade (ex.: "anos"). */
      waitCount: number;
      waitUnit: string;
      waitAt: number;
      waitEndAt: number;
      title: string;
      titleAt: number;
      steps: { text: string; at: number }[];
    }
  | {
      kind: "collateral";
      label: string;
      rows: {
        name: string;
        detail?: string;
        at: number;
        /** Momento em que a barra da nota despenca. */
        hitAt: number;
        tag?: string;
        tagAt?: number;
        /** Reação de confusão (vítima sem relação com a briga). */
        confused?: boolean;
      }[];
      /** Intervalo da "chuva" de notas zero. */
      rainFrom: number;
      rainTo: number;
    }
  | {
      kind: "flute";
      waitLabel: string;
      /** Valor em destaque da espera (ex.: "10+ anos"). */
      waitValue: string;
      waitAt: number;
      enemyAt: number;
      fluteAt: number;
      label: string;
      labelAt: number;
    }
  | {
      kind: "masterpiece";
      subject: string;
      subjectSide: RivalSide;
      subjectAt: number;
      /** Momento do "não sai rindo": o rótulo treme. */
      warnAt: number;
      title: string;
      starsAt: number;
      counterLabel: string;
      counterTo: number;
      counterAt: number;
      counterEndAt: number;
    }
  | {
      kind: "remaster";
      leftLabel: string;
      rightLabel: string;
      templeLabel: string;
      at: number;
      shadowLabel: string;
      shadowAt: number;
      reviews: number[];
      reviewsAt: number;
      stamp: string;
      stampAt: number;
    }
  | {
      kind: "fps";
      title: string;
      at: number;
      tag: string;
      tagAt: number;
      fps: number;
      fpsAt: number;
      caption: string;
    }
  | {
      kind: "flowers";
      review: string;
      reviewAt: number;
      bouquetAt: number;
      /** Buquê em destaque, ampliado. */
      zoomAt: number;
      heistLabel: string;
      heistAt: number;
      punchLabel: string;
      punchAt: number;
    }
  | {
      kind: "warboard";
      label: string;
      sides: {
        name: string;
        line: string;
        score: number;
        side: RivalSide;
        at: number;
      }[];
      middle: { name: string; line: string; at: number };
    }
  | {
      kind: "verdict";
      label: string;
      critics: { name: string; score: number; side: RivalSide }[];
      criticAt: number;
      dropAt: number;
      title: string;
      titleAt: number;
      answer: string;
      answerAt: number;
    }
  | {
      kind: "poll";
      question: string;
      questionAt: number;
      choice: string;
      choiceAt: number;
      options: { label: string; side: RivalSide; at: number }[];
      brand: string;
      brandAt: number;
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
  /**
   * Início de cada palavra da frase, em segundos desde o início da cena
   * (preenchido a partir de `wordTimings` do segmento). Sem ele, as palavras
   * avançam proporcionalmente ao tamanho.
   */
  phraseWordStarts?: number[];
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
