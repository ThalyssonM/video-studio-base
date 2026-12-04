# LPV · Estúdio de tutoriais (Remotion)

Estúdio de produção da **LPV**, canal de **tutoriais práticos sobre o Claude e ferramentas
de IA**. Cada vídeo mostra a ferramenta em uso com **gravação de tela**, **narração**,
**zooms e destaques**, **textos curtos** na tela e o **mascote professor**, único
personagem do canal.

- Direção dos tutoriais: [`docs/DIRECAO_TUTORIAIS.md`](docs/DIRECAO_TUTORIAIS.md).
- Mascote: [`docs/MASCOTE.md`](docs/MASCOTE.md) (referência oficial em
  `references/mascote/professor.png`; design aguardando aprovação).
- Formato principal: **vertical 1080×1920, 30 FPS** (YouTube Shorts, TikTok, Instagram
  Reels, Facebook Reels), definido em `src/config/video.ts`. O horizontal 1920×1080 para
  tutoriais longos no YouTube está planejado como formato adicional.
- Cada vídeo é descrito por um **roteiro** (`VideoScript`) em dados; a montagem transforma o
  roteiro em cenas, legendas e áudio.
- Sem serviços pagos e sem chamadas a APIs externas: apenas Remotion e React.
- A narração é gerada por IA fora do estúdio e entregue como arquivos de áudio.

## Estado da migração

O estúdio está sendo convertido da direção anterior (Shorts explicativos com robô
apresentador) para tutoriais com gravação de tela. O pipeline de produção descrito abaixo
continua válido; os recursos de tutorial chegam por etapas.

| Recurso | Estado |
| --- | --- |
| Linha de produção (`production.json` → vídeo), narração por cena, trilha com ducking, SFX, legendas estimadas | pronto |
| Direção dos tutoriais e do mascote (`docs/`) | concluída |
| Mascote professor 3D + composição `MascotModelSheet` | em aprovação (não integrado ao pipeline) |
| Layout vertical de tutorial (`TUTORIAL_LAYOUT`) + prévia `TutorialLayoutPreview` | em aprovação |
| Cena de gravação de tela no pipeline (zoom, destaque, chamada e clique já existem na prévia; censura, teclas e aceleração pendentes) | planejado |
| Transcrição local, legendas exatas e eventos ancorados em palavras | planejado |
| Formato horizontal 1920×1080 | planejado |
| Robô apresentador e template `explainer` | **legado**: não usar em novas produções; remoção após aprovação |

A lista completa de etapas está no fim de `docs/DIRECAO_TUTORIAIS.md`.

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

### Template legado: `explainer`

Template da direção anterior (`docs/DIRECAO_VISUAL.md`): frase falada (karaokê, gerada do
`text`), selo de etapa, janela de demonstração e **robô apresentador**. Continua
funcionando para as produções existentes, mas **não deve ser usado em novas produções**:
o robô não faz parte da LPV. Seus componentes (frase karaokê, selo, janela,
demonstrações) serão reaproveitados no template de tutorial.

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

## Direção

- Novas produções, cenas e templates: [`docs/DIRECAO_TUTORIAIS.md`](docs/DIRECAO_TUTORIAIS.md).
- Mascote professor: [`docs/MASCOTE.md`](docs/MASCOTE.md).
- [`docs/DIRECAO_VISUAL.md`](docs/DIRECAO_VISUAL.md) documenta a direção anterior (robô
  apresentador) e vale apenas para o código legado.

## Arquivo das linhas anteriores

As produções de storytelling e SCP feitas antes da LPV de tutoriais estão preservadas em
branches próprias e em tags de arquivo. Elas **não são mescladas** nesta base; servem
apenas para consulta (por exemplo, a infraestrutura 3D com `@remotion/three`).

| Tag | Branch | Conteúdo |
| --- | --- | --- |
| `arquivo/scp-682` | `claude/scp-682-cinematic-animation-cqs1mi` | SCP-682, animação cinematográfica 3D |
| `arquivo/scp-096` | `claude/intelligent-knuth-a8kt1s` | SCP-096, terror lowpoly 3D com rig e poses |
| `arquivo/scp-173` | `ccr-ddfc759a-d6j0dd` | SCP-173, terror lowpoly 3D |
| `arquivo/scp-939` | `claude/magical-mendel-4dig6d` | SCP-939, 3D com paisagem sonora |
| `arquivo/scp-1471-malo` | `claude/ecstatic-galileo-vledg8` | SCP-1471, 3D com celular animado |
| `arquivo/mary-celeste` | `claude/busy-shannon-7gk5zr` | Mary Celeste, 3D low-poly, TTS local e alinhamento |
| `arquivo/epidemia-danca-1518` | `claude/busy-keller-2cnk3b` | Documentário 2D sobre 1518 |
| `arquivo/claude-artifacts-apps` | `claude/sleepy-heisenberg-vctvfp` | Produção explainer sobre Claude Artifacts + correção da duração das cenas |

Consultar um arquivo sem alterar a branch atual:

```bash
git fetch origin tag arquivo/scp-682
```

```bash
git show arquivo/scp-682 --stat
```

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

### Prévias para aprovação (pasta **Aprovacao** no Studio)

Usam WebGL (`@remotion/three`), por isso pedem `--gl=angle` na renderização. Saída em
`out/aprovacao/`:

```bash
npm run render:mascote
```

```bash
npm run render:layout
```

Em ambientes sem acesso ao download do Chrome do Remotion, acrescente
`-- --browser-executable=/caminho/para/chrome-headless-shell`.
Renderizar qualquer composição: `npx remotion render <ID> out/<arquivo>.mp4`.

## Estrutura

```
docs/
  DIRECAO_TUTORIAIS.md       Direção oficial da LPV (tutoriais)
  MASCOTE.md                 Mascote professor: design, expressões, ações, regras
  DIRECAO_VISUAL.md          Direção anterior (legado, robô apresentador)
references/
  mascote/professor.png      Referência oficial do mascote (não editar)
  estilo-visual/             Referências da direção anterior (legado)
public/                      Assets estáticos (referenciados por caminho relativo)
  demo/neural-network.svg    Imagem usada pela demo
  mascote/professor.png      Cópia da referência do mascote, exibida na folha de modelo
  sfx/pop.wav                Efeito sonoro curto usado pela demo
productions/<slug>/production.json   Entrada de cada vídeo (assunto + roteiro)
scripts/produce.mjs          Comando de render com saída versionada em out/<slug>/
src/
  index.ts                   Ponto de entrada (registerRoot)
  Root.tsx                   Registro de composições (pasta "Shorts" no Studio)
  config/
    video.ts                 Formato (1080x1920, 30fps) e zonas seguras dos apps
    theme.ts                 Identidade visual: cores, fontes, tamanhos, espaçamentos, movimento
    layout.ts                Faixas do legado (LAYOUT) e do tutorial vertical (TUTORIAL_LAYOUT)
    mascot.ts                Proporções, vistas e luz do mascote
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
    presenter/Robot.tsx      LEGADO: robô da direção anterior (não usar; remoção após aprovação)
    mascot/                  Mascote professor 3D (em aprovação; fora do pipeline)
    tutorial/                Palco da tela, câmera, destaque, chamada, clique, cabeçalho, legenda
    explainer/               KineticHeadline, StepBadge, AppWindow, FloatingParticles
    demo/                    Terminal, PromptBubble, Checklist, BarChart, LineChart
  scenes/                    CENAS: combinam componentes para cada tipo de cena
    PresenterExplainer       LEGADO: template explainer (frase, selo, janela, robô)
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
  previews/                  Composições de aprovação: MascotModelSheet, TutorialLayoutPreview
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
