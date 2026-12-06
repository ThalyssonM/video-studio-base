# Estúdio de vídeos curtos (Remotion)

Base técnica para produzir vídeos **verticais** (YouTube Shorts / TikTok) educativos sobre
inteligência artificial: ferramentas, novidades, tutoriais e automações.

- Formato: **1080×1920, 30 FPS** (definido em `src/config/video.ts`).
- Cada vídeo é descrito por um **roteiro** (`VideoScript`) em dados; a montagem transforma o
  roteiro em cenas, legendas e áudio.
- Sem serviços pagos e sem chamadas a APIs externas: apenas Remotion e React.

## Produzir um vídeo (linha de produção)

1. Crie a pasta `productions/<slug>/` (slug: letras minúsculas, números e hífen).
2. Escreva `productions/<slug>/production.json` com o assunto e o roteiro (formato abaixo).
3. Coloque imagens, vídeos, narrações e efeitos em `public/` (sugestão:
   `public/productions/<slug>/`).
4. Revise no Studio (`npm run dev`, pasta **Producoes**, composição `prod-<slug>`).
5. Renderize:

```bash
npm run produce -- <slug>
```

O vídeo é salvo em `out/<slug>/<slug>_<AAAAMMDD-HHMMSS>.mp4`. Renders anteriores nunca são
sobrescritos. Opções extras são repassadas ao `remotion render`, por exemplo
`npm run produce -- <slug> --browser-executable=/caminho/chrome`.

Não é preciso editar a timeline nem registrar a composição: toda pasta com
`production.json` aparece automaticamente no Studio.

### Formato de `production.json`

```jsonc
{
  "title": "Título do vídeo",
  "topic": "Assunto (documentação)",
  "sources": ["https://fonte-consultada"],      // opcional, documentação
  "hook":  { /* segmento: gancho inicial */ },
  "body":  [ /* segmentos: desenvolvimento */ ],
  "outro": { /* segmento: encerramento */ },
  "music": { "src": "audio/trilha.mp3", "volume": 0.4 }, // opcional
  "captions": true,                              // legendas a partir do texto (padrão)
  "showSafeZones": false                         // guias de revisão (padrão false)
}
```

### Template LPV: `lpv` (narração pronta + capturas reais)

Para vídeos do canal LPV com uma narração única já gravada. A narração é a linha do
tempo: cada segmento informa `startAtSeconds` (momento da fala em que a cena começa) e
a duração vai até o próximo segmento; a última cena cobre o resto da fala +
`tailSeconds`. Os limites são arredondados ao frame (sem deriva) e a produção falha se
o vídeo terminasse antes da narração. Todos os tempos (`at`) são segundos da narração.

```jsonc
"narration": { "src": "productions/<slug>/narracao.mp3" },
"tailSeconds": 4,                       // tempo extra para ler a pergunta final
"soundEffects": [{ "src": "sfx/lpv/riser.wav", "atSeconds": 39.7, "volume": 0.16 }],
"hook": {
  "startAtSeconds": 0,
  "text": "Fala do trecho (documentação)",
  "visual": {
    "type": "lpv",
    "badge": "O MISTÉRIO",
    "windowTitle": "Fortnite · Out of Time",
    "beats": [{ "text": "Capitão X", "at": 16.28, "accent": ["Capitão", "X"] }],
    "shots": [{ "src": "productions/<slug>/img/a.jpg", "at": 16.2,
                "source": "teaser", "camera": "zoom-in" }],
    "cards": [{ "kind": "stamp", "text": "DRAKE", "at": 42.9, "until": 44.2 }],
    "mascot": [{ "reaction": "surprised", "at": 42.95 }]
  }
}
```

- `source` (selo obrigatório): `captura`, `gameplay`, `teaser`, `arte`, `arquivo`,
  `ilustracao`; para tutoriais de ferramentas: `site` (página oficial), `tela` (captura
  de tela), `logo` (logo oficial), `terminal` (saída real de comandos), `documento`
  (arquivo real: projeto, licença, áudio) e `canal` (quadros de vídeos do canal).
- `cards`: `stamp`, `list` (`tone` na lista ou por item: negative/positive/neutral),
  `roster` (retratos que entram no nome falado), `quote` (citação noticiada sobre a
  imagem, com `strikeAt` + `replacement` para "antes → depois"), `meter`, `versus`
  (`connector: "arrow"` + `connectorLabel` para causa → efeito; `until`), `glitch`
  (representação ilustrativa de falha), `burst` (virada de revelação: a imagem treme, raios
  de luz crescem e um clarão esconde o corte para a revelação; `seconds` até o clarão, padrão
  1,2 s; é motion graphic, não captura) e `question` (pergunta final; `focus`
  destaca o lado para onde o mascote aponta; sem `options` e com
  `comment: { "text", "at" }` vira um chamado direto com caixa de comentário digitada,
  ex.: "Comenta EU QUERO!").
- `mascot`: cues `{ "at", "pose", "face", "look", "move", "symbol" }` (ou o atalho
  legado `reaction`). Poses: `talk`, `idle`, `wave`, `point`, `present`, `count`,
  `finger-up`, `hands-hips`, `arms-crossed`, `facepalm`, `shrug`, `calm-down`,
  `think`, `cheer`, `gasp`, `stomp`, `shake-no`, `nod`. Rostos: `neutral`, `happy`,
  `excited`, `surprised`, `indignant`, `curious`, `skeptical`, `worried`, `thinking`,
  `laugh`. `look`: `viewer`, `window`, `cards`, `left`, `right`, `up` (o braço aponta
  para o alvo). `move`: `left`/`center`/`right` (anda). `symbol`: `!`, `?`, `anger`,
  `sweat`. Com narração única, o mascote vira uma camada contínua sobre todas as
  cenas (poses nunca "pulam" nos cortes). Use um cue a cada ~1,5–3 s.
- `tailSeconds: 0`: o vídeo termina junto com a narração (fim arredondado para cima ao
  frame, nunca corta a fala).
- `lipSync` (opcional): envelope da narração para a boca e os gestos de fala do
  mascote. Gere com `node scripts/narration-envelope.mjs public/productions/<slug>/narracao.mp3`
  e informe `"lipSync": "productions/<slug>/narracao.envelope.json"`.
- Efeitos sonoros dos cortes e cartões são gerados automaticamente
  (`src/config/sound.ts`); sons quase simultâneos são agrupados.
- **Corrigir só o mascote** de um vídeo já renderizado (sem refazer o vídeo):
  ajuste o rig e rode `npm run patch-mascot -- <slug> out/<slug>/<video>.mp4`.
  O script renderiza apenas a faixa inferior (composição `patch-<slug>`, a partir de
  `LAYOUT.mascotStage.patchTop`) e a sobrepõe ao vídeo original, copiando o áudio.
  Só use se nada além do mascote mudou desde o render original.
- **Revisar o rig:** `npx remotion still MascotPoseSheet out/poses.png --frame=45`
  mostra todas as poses e expressões (cabeça, braços e rosto) lado a lado.
- Exemplos: `productions/fortnite-capitulo-7-capitao-x/production.json`,
  `productions/zzz-polemica-evento-3-4/production.json` (rig completo, lip-sync) e
  `productions/fortnite-pirate-token/production.json` (virada do baú com `burst`),
  `productions/lpv-video-com-ia/production.json` (tutorial de ferramentas com capturas
  reais, duração exata da narração e chamado "Comenta EU QUERO!").

### Template `explainer`

Segue `docs/DIRECAO_VISUAL.md`: frase falada (karaokê, gerada do `text`), selo de etapa,
janela de demonstração e mascote apresentador (gestos viram reações do mascote).

```jsonc
"visual": {
  "type": "explainer",
  "windowTitle": "Terminal",
  "step": { "number": 1, "label": "instala" },   // opcional (gancho/encerramento sem selo)
  "keywords": ["instale"],                        // palavras com sublinhado laranja
  "expression": "neutral",  // neutral | happy | surprised | thinking
  "gesture": "point",       // idle | point | celebrate
  "demo": { "kind": "terminal", "lines": [{ "text": "pip install ...", "ok": true }] }
}
```

Demonstrações (`demo.kind`): `terminal` (`lines[]` com `ok`/`comment`), `prompt` (`text`),
`checklist` (`items[]`), `bars` (`bars[]` de `{label, value}`, `unit`), `line` (`points[]`,
`highlight`, `unit`). O total de etapas da barra de progresso é calculado automaticamente.
Cenas `explainer` não geram legenda separada: a frase principal já mostra a fala.
Exemplo: `productions/whisper-na-pratica/production.json`.

Cada **segmento** vira uma cena:

```jsonc
{
  "text": "Texto falado. Também gera as legendas.",
  "visual": { "type": "title" | "media" | "bullets", ... }, // mesmos campos das cenas
  "narration": "productions/<slug>/01.mp3",  // opcional
  "sfx": "sfx/pop.wav",                      // opcional, toca no início da cena
  "durationInSeconds": 5                     // opcional
}
```

Duração de cada cena, em ordem de prioridade:

1. `durationInSeconds`, se informado;
2. duração real do arquivo de `narration` + 0,6s;
3. estimativa pelo texto (2,6 palavras/s) + 0,6s.

Mínimo de 2s por cena. As legendas dividem o `text` em blocos de até 4 palavras,
distribuídos ao longo da fala. Sem transcrição, o sincronismo com a narração é aproximado.

Exemplo completo: `productions/whisper-transcricao-local/production.json`, um vídeo educativo
sobre o Whisper que usa apenas assets já presentes em `public/`.

## Direção visual

Todos os templates e produções seguem [`docs/DIRECAO_VISUAL.md`](docs/DIRECAO_VISUAL.md).

## Requisitos

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- Para renderizar: o Remotion baixa o Chrome Headless Shell na primeira execução. Em ambientes
  sem acesso a `remotion.media`, passe um Chrome/Chromium local com
  `--browser-executable=/caminho/para/chrome`.

## Comandos

Instalar dependências:

```bash
npm i
```

Abrir o Remotion Studio (pré-visualização e edição de props):

```bash
npm run dev
```

Verificar lint e tipos (ESLint + TypeScript):

```bash
npm run lint
```

Gerar o bundle (verificação de build):

```bash
npm run build
```

Listar composições (confirma 1080x1920 @ 30fps e a duração calculada):

```bash
npm run compositions
```

Renderizar um quadro e o vídeo de demonstração (saída em `out/`, ignorada pelo Git):

```bash
npm run still:demo
```

```bash
npm run render:demo
```

Renderizar uma produção: `npm run produce -- <slug>` (ver seção acima).
Renderizar qualquer composição: `npx remotion render <ID> out/<arquivo>.mp4`.

## Estrutura

```
public/                      Assets estáticos (referenciados por caminho relativo)
  demo/neural-network.svg    Imagem usada pela demo
  sfx/pop.wav                Efeito sonoro curto usado pela demo
  sfx/lpv/                   Efeitos sonoros originais do template LPV (sintetizados)
  audio/lpv-trilha-ambiente.wav  Trilha ambiente original (loop, volume muito baixo)
  mascote/lpv-mascote.png    Retrato do mascote (sem chapéu), gerado pela composição MascotAvatar
productions/<slug>/production.json   Entrada de cada vídeo (assunto + roteiro)
scripts/produce.mjs          Comando de render com saída versionada em out/<slug>/
src/
  index.ts                   Ponto de entrada (registerRoot)
  Root.tsx                   Registro de composições (pasta "Shorts" no Studio)
  config/
    video.ts                 Formato (1080x1920, 30fps) e zonas seguras dos apps
    theme.ts                 Identidade visual: cores, fontes, tamanhos, espaçamentos, movimento
    brand.ts                 Canal LPV e mascote oficial
    sound.ts                 Efeitos sonoros padrão e volumes
    layout.ts                Composição em faixas (frase, selo, janela, apresentador)
  types/
    script.ts                Modelo de dados do roteiro (cenas, mídia, áudio, legendas)
  lib/
    time.ts                  Conversões segundos/ms ⇄ frames
    assets.ts                resolveAsset(): caminho de public/ ou URL absoluta
    motion.ts                useSpringIn, oscillate, spreadFrames (movimento compartilhado)
  components/                COMPONENTES VISUAIS (sem lógica de montagem)
    layout/                  Background, SafeArea, SceneFade, SafeZoneGuides
    media/MediaLayer.tsx     Imagem (<Img>) ou vídeo (<OffthreadVideo>)
    motion/CameraMotion.tsx  Zoom e pan sutis (Ken Burns)
    text/                    Title, Headline, BulletList (com animações de entrada)
    captions/CaptionTrack    Legendas sincronizadas pelo tempo global
    audio/AudioLayer.tsx     Narração, trilha (fade + ducking) e efeitos sonoros
    presenter/Mascot.tsx     Mascote oficial do LPV (usa o rig; API de reações)
    presenter/MascotLayer    Camada global contínua do mascote (cues + lip-sync)
    presenter/mascot/        Rig por partes: rigMath, library (poses/rostos),
                             choreography (frame → estado), MascotRig (SVG)
    lpv/                     Template LPV: frase, selo, janela de mídia, cartões, pergunta
    explainer/               KineticHeadline, StepBadge, AppWindow, FloatingParticles
    demo/                    Terminal, PromptBubble, Checklist, BarChart, LineChart
  scenes/                    CENAS: combinam componentes para cada tipo de cena
    PresenterExplainer       Template explainer (frase, selo, janela, mascote)
    LpvNewsScene             Template LPV (capturas reais, cartões, mascote)
    TitleScene, MediaScene, BulletsScene
    index.tsx                SceneRenderer: tipo da cena → componente
  assembly/                  LÓGICA DE MONTAGEM
    timeline.ts              validateScript() e buildTimeline() (segundos → frames)
    calculateMetadata.ts     Duração da composição calculada a partir do roteiro
    VideoAssembler.tsx       Monta cenas + legendas + áudio + guias
  production/                LINHA DE PRODUÇÃO (production.json → VideoScript)
    types.ts                 Formato da produção (hook / body / outro)
    buildScript.ts           Validação, durações automáticas, legendas e SFX
    calculateMetadata.ts     Mede narrações (via navegador) e gera o roteiro
    registry.ts              Descobre productions/*/production.json
    ProductionVideo.tsx      Componente da composição prod-<slug>
  compositions/
    Productions.tsx          Registra uma composição por produção
    VerticalVideo.tsx        Registra uma composição vertical para um roteiro
    DemoVertical/            Composição de demonstração (roteiro + registro)
```

### Separação de responsabilidades

| Camada         | Responsabilidade                                         |
| -------------- | -------------------------------------------------------- |
| `types`        | Formato dos dados do roteiro                             |
| `components`   | Aparência e animação de elementos isolados               |
| `scenes`       | Layout de cada tipo de cena                              |
| `assembly`     | Validação, linha do tempo, ordem das camadas e áudio     |
| `compositions` | Um roteiro concreto registrado como composição           |

## O roteiro (`VideoScript`)

Definido em `src/types/script.ts`. Todos os tempos do roteiro estão em **segundos** (cenas,
efeitos) ou **milissegundos** (legendas); a conversão para frames acontece na montagem.

Tipos de cena:

- `title` — `kicker?`, `title`, `subtitle?`
- `media` — `media: { kind: "image" | "video", src, fit?, startAtSeconds?, withAudio? }`,
  `camera?` (`none`, `zoom-in`, `zoom-out`, `pan-left`, `pan-right`, `pan-up`, `pan-down`;
  padrão `zoom-in`), `headline?`
- `bullets` — `title`, `items[]`

Campos globais:

- `transitionSeconds` — fade entre cenas (padrão 0.3s).
- `narration` — `{ src, volume? }`.
- `music` — `{ src, volume?, fadeSeconds?, loop?, duckedVolume? }`. Com narração presente, a
  trilha é reduzida automaticamente (ducking).
- `soundEffects` — `[{ src, atSeconds, volume? }]`.
- `captions` — `[{ text, startMs, endMs }]`, formato compatível com o tipo `Caption` de
  `@remotion/captions`.
- `showSafeZones` — desenha em vermelho as áreas cobertas pela interface dos apps. Use na
  revisão e desligue (`false`) na renderização final.

A duração total do vídeo é a soma das cenas; o roteiro é validado (IDs únicos, durações
positivas, legendas coerentes) e erros aparecem no Studio e na renderização.

Caminhos de mídia e áudio sem `http(s)://` são relativos a `public/`
(ex.: `"audio/narracao.mp3"` → `public/audio/narracao.mp3`).

## Criando um novo vídeo

1. Coloque os assets em `public/` (ex.: `public/videos/meu-video/narracao.mp3`).
2. Crie `src/compositions/MeuVideo/script.ts` exportando um `VideoScript`.
3. Crie `src/compositions/MeuVideo/index.tsx`:

   ```tsx
   import { VerticalVideo } from "../VerticalVideo";
   import { meuRoteiro } from "./script";

   export const MeuVideo: React.FC = () => (
     <VerticalVideo id="MeuVideo" script={meuRoteiro} />
   );
   ```

4. Adicione `<MeuVideo />` dentro da `<Folder name="Shorts">` em `src/Root.tsx`.
5. Revise com `npm run dev` e renderize com `npx remotion render MeuVideo out/meu-video.mp4`.

Para adicionar um novo tipo de cena: declare o tipo em `src/types/script.ts`, crie o componente
em `src/scenes/` e inclua o `case` correspondente em `src/scenes/index.tsx` (o TypeScript
aponta casos faltantes).

## Limitações atuais

- Narração e imagens não são geradas: os arquivos precisam ser fornecidos em `public/`.
- As legendas geradas a partir do texto têm tempo aproximado; não há transcrição automática.
- As transições são fades simples para o fundo, sem sobreposição entre cenas.

## Licença do Remotion

Algumas entidades precisam de licença empresarial do Remotion.
[Leia os termos](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
