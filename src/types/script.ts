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

/** Reações do mascote LPV (atalhos legados: viram pose + expressão do rig). */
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
 * Poses do rig do mascote (braços, mãos, pernas e corpo).
 * `talk` é a pose de apresentador: as mãos marcam a fala automaticamente.
 */
export type MascotPose =
  | "talk"
  | "idle"
  | "wave"
  | "point" // aponta para `look` (janela, lados, público)
  | "present" // duas mãos abertas apresentando o conteúdo
  | "count" // conta nos dedos (mão levantada que "bate" a cada item)
  | "finger-up" // "detalhe importante"
  | "hands-hips" // mãos na cintura (indignação)
  | "arms-crossed"
  | "facepalm"
  | "shrug"
  | "calm-down" // palmas para baixo: "calma"
  | "think" // mão no queixo
  | "cheer" // braços para cima
  | "gasp" // mãos no rosto (susto)
  | "stomp" // pisa forte (bronca)
  | "shake-no" // balança a cabeça: "não"
  | "nod"; // assente

/** Expressões faciais do rig (olhos, sobrancelhas, boca). */
export type MascotFace =
  | "neutral"
  | "happy" // olhos >< da arte original
  | "excited"
  | "surprised"
  | "indignant"
  | "curious"
  | "skeptical"
  | "worried"
  | "thinking"
  | "laugh";

/** Para onde o mascote olha/aponta. */
export type MascotLook = "viewer" | "window" | "cards" | "left" | "right" | "up";

/** Deslocamento lateral do mascote na base do quadro (anda até lá). */
export type MascotMove = "left" | "center" | "right";

/** Símbolo rápido acima da cabeça. */
export type MascotSymbol = "!" | "?" | "anger" | "sweat";

/** Instrução de animação do mascote; `at` em segundos absolutos do vídeo. */
export type MascotCue = {
  at: number;
  /** Atalho legado (Fortnite, explainer). */
  reaction?: MascotReaction;
  pose?: MascotPose;
  face?: MascotFace;
  look?: MascotLook;
  move?: MascotMove;
  symbol?: MascotSymbol;
};

/** Envelope da narração por frame (gerado por scripts/narration-envelope.mjs). */
export type NarrationEnvelope = { fps: number; level: number[]; bright: number[] };

/** Trilha global do apresentador: um mascote contínuo sobre todas as cenas. */
export type PresenterTrack = {
  cues: MascotCue[];
  envelope?: NarrationEnvelope;
};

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
  | "ilustracao" // representação visual, não é registro
  // Tutoriais de ferramentas (capturas e arquivos reais)
  | "site" // captura da página oficial da ferramenta
  | "tela" // captura de tela de um programa em uso
  | "logo" // logotipo oficial
  | "terminal" // saída real de comandos no terminal
  | "documento" // arquivo real (projeto, licença, áudio)
  | "canal"; // quadros de vídeos já publicados pelo canal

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
      /** `tone` por item sobrepõe o da lista (ex.: ✔ e ✖ na mesma lista). */
      items: {
        text: string;
        at: number;
        tone?: "negative" | "positive" | "neutral";
      }[];
    }
  | {
      /** Retratos que entram um a um, no momento em que cada nome é falado. */
      kind: "roster";
      at: number;
      title?: string;
      items: { src: string; label: string; at: number }[];
    }
  | {
      /**
       * Citação sobre a mídia (texto noticiado, não captura). Opcionalmente
       * riscada em `strikeAt` e substituída por `replacement` (antes → depois).
       */
      kind: "quote";
      at: number;
      until?: number;
      kicker: string;
      text: string;
      /** Texto original em inglês ou nota curta abaixo da citação. */
      sub?: string;
      /** Atribuição exibida no rodapé (ex.: "Texto citado pela imprensa"). */
      source: string;
      strikeAt?: number;
      replacement?: { kicker: string; text: string; sub?: string; at: number };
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
      until?: number;
      left: { label: string; src: string; at: number };
      right: { label: string; src: string; at: number };
      /** `vs` (padrão) para confronto; `arrow` para relação causa → efeito. */
      connector?: "vs" | "arrow";
      /** Texto curto sobre a seta (apenas `arrow`). */
      connectorLabel?: string;
    }
  | { kind: "glitch"; at: number; until?: number; label?: string }
  | {
      /**
       * Virada de revelação sobre a mídia (motion graphic, não é captura):
       * raios de luz crescem a partir do centro até `at` + `seconds` e
       * terminam num clarão branco que esconde o corte para a revelação.
       */
      kind: "burst";
      at: number;
      /** Duração do crescimento da luz até o clarão. Padrão: 1.2s. */
      seconds?: number;
    }
  | {
      kind: "question";
      at: number;
      kicker: string;
      lines: { text: string; accent?: string[] }[];
      /** Dois lados da pergunta. Omitir para um chamado direto (ex.: "comenta X"). */
      options?: [string, string];
      /** Comentário digitado numa caixa de comentário (chamado para comentar). */
      comment?: { text: string; at: number };
      cta: string;
      /** Lado em destaque ao longo do tempo (sincronizado com o mascote). */
      focus?: { at: number; side: 0 | 1 | "both" }[];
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
  mascot?: MascotCue[];
  /** Início da cena e duração total do vídeo (preenchidos pela produção). */
  startSeconds?: number;
  videoSeconds?: number;
  /** Mascote desenhado pela camada global contínua (preenchido pela produção). */
  globalMascot?: boolean;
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
  /** Mascote apresentador contínuo, animado por cues e pela narração. */
  presenter?: PresenterTrack;
  /** Desenha as zonas seguras dos apps por cima do vídeo (apenas para revisão). */
  showSafeZones?: boolean;
};
