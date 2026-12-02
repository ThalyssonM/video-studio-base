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

### Template principal: `explainer`

Segue `docs/DIRECAO_VISUAL.md`: frase falada (karaokê, gerada do `text`), selo de etapa,
janela de demonstração e robô apresentador. Use em todas as novas produções.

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

Todos os templates e produções da linha educativa seguem
[`docs/DIRECAO_VISUAL.md`](docs/DIRECAO_VISUAL.md). A linha **LPV** (terror lowpoly
cinematográfico) tem direção própria: [`docs/DIRECAO_LPV_TERROR.md`](docs/DIRECAO_LPV_TERROR.md).

## Linha LPV — animação 3D lowpoly de terror

Vídeos 3D (Three.js via `@remotion/three`) sincronizados com uma narração pronta.
Primeira produção: **LPV — SCP-096** (composição `LPV-SCP096`, pasta **LPV** no Studio).

```bash
npm run render:scp096
```

Renderiza o vídeo sem áudio e depois anexa `public/productions/scp-096/narracao.mp3`
**sem recodificar** (áudio idêntico ao original). Saída versionada em
`out/scp-096/lpv-scp096_<AAAAMMDD-HHMMSS>.mp4`. Opções extras vão para o `remotion render`
(ex.: `-- --browser-executable=/caminho/chrome --gl=angle --concurrency=4`). Sem GPU, o
WebGL roda por software (~0,8 s/quadro em 4 núcleos: ~1 h para 2min46s).

Organização:

```
src/config/horrorTheme.ts       Paleta fria, neblina, luzes, pós-processamento, ritmo
src/horror/
  rig/skeleton.ts               Rig humanoide com IK de dois ossos (poses por intenção)
  characters/                   Scp096, Human (sobrevivente/guardas), poses e ciclos
  stage/                        Stage (canvas + câmera), sets (corredor, cela, salas),
                                atmosphere (fluorescentes, giroflex, poeira, feixes),
                                FeedScreen (CCTV/fotografia renderizadas em textura)
  fx/PostFx.tsx                 Lente (gradação, motion blur), grão, vinheta, flashes
  shot.tsx, ShotFrame.tsx       Tomadas ancoradas no tempo da narração, câmera na mão,
                                tremor de impacto, rastro de movimento
  test/Lab.tsx                  Composição LPV-Lab: confere modelos e poses
src/compositions/Scp096/
  beats.ts                      Batidas da narração (tempos por palavra da transcrição)
  timeline.ts                   Decupagem: 58 tomadas, início/fim nas batidas
  shots/act1..act5.tsx          As tomadas, por ato
```

Para outro relato: grave a narração, meça as batidas (transcrição com tempo por
palavra), crie `beats.ts` + `timeline.ts` + tomadas reaproveitando personagens e cenários.

### Sound design (pós-produção de áudio, sem novo render)

```bash
pip install -r scripts/sound/requirements.txt
```

```bash
npm run sound:scp096 -- --video out/scp-096/<video-final>.mp4
```

`scripts/sound/scp096_sound_design.py` sintetiza (de forma determinística) ambiente da
instalação, sons da cela, choro e grito do SCP-096, alarme, perseguição, guardas, sala de
segurança e final, ancorados nas mesmas batidas de `beats.ts`. Mixagem:

- a narração entra em **ganho unitário, sem processamento nem cortes** (a mix final menos a
  camada de efeitos é igual à narração original);
- ducking em duas bandas guiado pela própria voz (agudos dos efeitos abaixam mais sob a fala),
  silêncios intencionais antes dos sustos e proteção de pico (os efeitos nunca levam a soma
  acima de -1 dBFS; a voz nunca é limitada);
- o vídeo é copiado sem recodificar; só a faixa de áudio é trocada (AAC 320 kbps).

Saída em `out/scp-096/sound/<data>/`: vídeo `_sfx.mp4`, `mix_final.wav`, `sfx_mix.wav`,
`stems/` (ambiente, criatura_voz, criatura, foley, alarme, textura — somam `sfx_mix`),
`narracao_original.mp3` (cópia idêntica) e `cues.csv` (eventos e tempos). Para ajustar, edite
níveis/tempos no script ou remixe os stems num editor por cima da narração original.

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
productions/<slug>/production.json   Entrada de cada vídeo (assunto + roteiro)
scripts/produce.mjs          Comando de render com saída versionada em out/<slug>/
src/
  index.ts                   Ponto de entrada (registerRoot)
  Root.tsx                   Registro de composições (pasta "Shorts" no Studio)
  config/
    video.ts                 Formato (1080x1920, 30fps) e zonas seguras dos apps
    theme.ts                 Identidade visual: cores, fontes, tamanhos, espaçamentos, movimento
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
    presenter/Robot.tsx      Robô apresentador (SVG 3D simplificado, expressões, gestos)
    explainer/               KineticHeadline, StepBadge, AppWindow, FloatingParticles
    demo/                    Terminal, PromptBubble, Checklist, BarChart, LineChart
  scenes/                    CENAS: combinam componentes para cada tipo de cena
    PresenterExplainer       Template principal (frase, selo, janela, robô)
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
