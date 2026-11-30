# Estúdio de vídeos curtos (Remotion)

Base técnica para produzir vídeos **verticais** (YouTube Shorts / TikTok) educativos sobre
inteligência artificial: ferramentas, novidades, tutoriais e automações.

- Formato: **1080×1920, 30 FPS** (definido em `src/config/video.ts`).
- Cada vídeo é descrito por um **roteiro** (`VideoScript`) em dados; a montagem transforma o
  roteiro em cenas, legendas e áudio.
- Sem serviços pagos e sem chamadas a APIs externas: apenas Remotion e React.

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

Renderizar qualquer composição: `npx remotion render <ID> out/<arquivo>.mp4`.

## Estrutura

```
public/                      Assets estáticos (referenciados por caminho relativo)
  demo/neural-network.svg    Imagem usada pela demo
  sfx/pop.wav                Efeito sonoro curto usado pela demo
src/
  index.ts                   Ponto de entrada (registerRoot)
  Root.tsx                   Registro de composições (pasta "Shorts" no Studio)
  config/
    video.ts                 Formato (1080x1920, 30fps) e zonas seguras dos apps
    theme.ts                 Cores, fontes e tamanhos do canal
  types/
    script.ts                Modelo de dados do roteiro (cenas, mídia, áudio, legendas)
  lib/
    time.ts                  Conversões segundos/ms ⇄ frames
    assets.ts                resolveAsset(): caminho de public/ ou URL absoluta
  components/                COMPONENTES VISUAIS (sem lógica de montagem)
    layout/                  Background, SafeArea, SceneFade, SafeZoneGuides
    media/MediaLayer.tsx     Imagem (<Img>) ou vídeo (<OffthreadVideo>)
    motion/CameraMotion.tsx  Zoom e pan sutis (Ken Burns)
    text/                    Title, Headline, BulletList (com animações de entrada)
    captions/CaptionTrack    Legendas sincronizadas pelo tempo global
    audio/AudioLayer.tsx     Narração, trilha (fade + ducking) e efeitos sonoros
  scenes/                    CENAS: combinam componentes para cada tipo de cena
    TitleScene, MediaScene, BulletsScene
    index.tsx                SceneRenderer: tipo da cena → componente
  assembly/                  LÓGICA DE MONTAGEM
    timeline.ts              validateScript() e buildTimeline() (segundos → frames)
    calculateMetadata.ts     Duração da composição calculada a partir do roteiro
    VideoAssembler.tsx       Monta cenas + legendas + áudio + guias
  compositions/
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

- A duração das cenas é definida manualmente; ela não é ajustada à duração da narração.
- As legendas são fornecidas no roteiro; não há transcrição automática.
- As transições são fades simples para o fundo, sem sobreposição entre cenas.

## Licença do Remotion

Algumas entidades precisam de licença empresarial do Remotion.
[Leia os termos](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
