# Guia de estilo e produção — série LPV

Padrão visual e de produção dos vídeos verticais do canal **LPV** (documentários
curtos de tecnologia), tirado do código dos dois episódios já produzidos:

| Episódio | Composição | Código | Produção |
|---|---|---|---|
| GTA 6 no PC: a corrida contra a Rockstar | `LPV-GTA6-PC` | `src/compositions/Gta6Pc/` | `productions/lpv-gta6-pc/` |
| GTA VI no PC: a corrida do PortWatch VI | `LPV-GTA6-PortWatch` | `src/compositions/Gta6PortWatch/` | `productions/lpv-gta6-portwatch/` |
| Isaac, GTA VI e as músicas do Suno | `LPV-Isaac-Suno` | `src/compositions/IsaacSuno/` | `productions/lpv-isaac-suno/` |

**Leia este guia antes de começar qualquer novo vídeo do LPV.** Ele complementa
`docs/DIRECAO_VISUAL.md` (direção geral do estúdio). Os valores (cores, tamanhos,
posições, molas) estão em `src/config/theme.ts`, `src/config/layout.ts` e
`src/config/video.ts`; se o guia e o código divergirem, vale o código.

## 0. Regra da série

Cada vídeo novo é **um novo episódio da mesma série**:

- **Reutilize** a identidade (fundo, palco 3D, robô, frase falada, selo, linha de
  fonte, acabamento), os componentes, a linguagem de câmera e transição, a forma de
  sincronizar com a narração e a forma de fazer a trilha.
- **Crie** as cenas e as peças específicas do assunto da narração nova. O PortWatch
  reaproveitou o kit do GTA 6 no PC, mas criou peças próprias (placar, anel de
  pontuação, escada de etapas, placas de vídeo, pistas da corrida final).
- **Não copie a sequência de cenas** de um episódio anterior. A divisão em cenas
  vem da narração nova. O que se repete é o sistema, não o roteiro visual.

## 1. Formato e entrega

| Item | Valor | Onde |
|---|---|---|
| Resolução | 1080×1920 (9:16) | `VIDEO` em `src/config/video.ts` |
| Quadros por segundo | 30 | `VIDEO.fps` |
| Duração | exatamente a do arquivo de narração, arredondada para cima ao quadro | `TOTAL_FRAMES = ceil(tempos.duracao × 30)` em `timing.ts` |
| Vídeo | H.264 High 4.2, yuv420p, BT.709, faixa de TV, CRF 18, `+faststart` | comandos na seção 11 |
| Áudio | AAC 256 kb/s, 48 kHz estéreo, cerca de −16 LUFS integrado, pico ≤ −1,2 dBTP | `gerar_trilha.py` |
| Arquivo final | `productions/<slug>/render/<slug>.mp4` (commitado) | README de cada produção |

Os dois episódios saíram com 188,30 s (5.649 quadros) e 190,6 s (5.718 quadros).

## 2. Composição da tela (faixas fixas)

As faixas não mudam entre cenas; o que muda é o conteúdo delas.

| Faixa | Y (px) | Conteúdo | Valor no código |
|---|---|---|---|
| Zona insegura superior | 0–220 | nada importante | `SAFE_ZONE.top` |
| **Frase falada** | 300–400 | 1 a 3 palavras da narração | `LAYOUT.headline` |
| **Selo** | 460–530 | selo creme com contexto (data, "o que é isto") | `LAYOUT.badge` |
| **Palco 3D** | 560–1240, x 60, largura 860 | a cena | `LAYOUT.doc.stage` (perspectiva 1600) |
| **Linha de fonte** | 1252 (40 px) | "FONTE" em laranja + origem do dado | `LAYOUT.doc.source` |
| **Robô** | a partir de 1390, largura 540, centralizado | apresentador | `LAYOUT.doc.presenter` |

- O centro horizontal do conteúdo é x = 490 (`LAYOUT.contentCenterX`), um pouco à
  esquerda por causa dos botões laterais dos apps (`SAFE_ZONE.right` = 160).
- As coordenadas dentro do palco são relativas ao **centro do palco** (0,0). O palco
  tem 860×680, então use x entre cerca de −400 e +400 e y entre cerca de −320 e +320.

## 3. Cores

Sempre use `THEME.colors` (apelidado de `C` em `Gta6Pc/kit.tsx`), nunca cores
fixas. Uma exceção já existente: as tintas de clima (`MOODS`) em `global.tsx` são
rgba escritas à mão, derivadas do laranja da marca.

| Uso | Token | Valor |
|---|---|---|
| Fundo (quase preto, quente) | `background` | `#0A0907` |
| Painéis e trilhos de barra | `backgroundRaised` | `#14110E` |
| **Laranja da marca** (único destaque) | `orange` | `#F26A2E` |
| Laranja suave (brilhos, sombras de cartão) | `orangeSoft` | laranja a 18% |
| Brilho forte (números, textos de impacto) | `orangeGlow` | laranja a 45% |
| Laranja escuro (gradientes) | `orangeDeep` | `#B84A1C` |
| Cartões de vidro | `glass` / `glassBorder` | `rgba(22,19,16,.86)` / branco a 10% |
| Texto principal / falado / apoio | `text` / `textSpoken` / `textMuted` | `#F5F5F0` / `#6B6B66` / `#A3A19B` |
| Sucesso, "funciona", check | `green` / `greenSoft` | `#2BAA5E` |
| Selo e chip claro | `surface` / `surfaceText` | `#F4F2EC` / `#16130F` |
| Grade do chão | `gridLine` | laranja a 10% |
| Escurecer o que foi removido | `dim` | preto a 72% |
| Robô | `robotBody` / `robotVisor` / `robotGlow` | `#2B2D33` / `#07090C` / `#FF8A4C` |

Regras:

- Laranja é o único destaque. Verde só para "certo / funciona / concluído".
- `C.chart[1]` (azul) só aparece como canal de separação RGB do `Hero`.
- `missingTexture` (magenta) só para representar textura ausente.

## 4. Tipografia e texto cinético

- Fontes locais **Inter** (500/700/800/900) e **JetBrains Mono** (500/700), em
  `public/fonts/`, carregadas por `Gta6Pc/fonts.ts` (`loadFonts()`, com `delayRender`).
  Toda composição LPV chama `loadFonts()` no topo do `Video.tsx`.
- Inter para frase, títulos, chips, carimbos e números. **Mono para nomes de
  projeto, repositórios, código e logs** (por exemplo, "Victory-xmem" no placar).
- Tamanhos em `THEME.fontSizes`:

  | Uso | Tamanho |
  |---|---|
  | frase falada | `headline` 92, encolhe sozinha |
  | número ou palavra de impacto | `hero` 200 |
  | rótulo grande no palco | `stageTitle` 64 |
  | texto de cartão | `card` 36 |
  | chip | `chip` 30 |
  | metadado | `small` 24 |
  | fonte | `source` 22 |

### Frase falada (`SpokenHeadline`, em `global.tsx`)

- Mostra a narração em blocos de **até 3 palavras e até 15 caracteres**
  (`MAX_CHARS`). O bloco quebra em pontuação.
- Cada palavra entra **no instante em que é falada**, com mola `springPop`: sobe
  26 px e escala de 0,88 a 1.
- Palavra atual e palavras ainda não ditas ficam em `text`; as já ditas ficam em
  `textSpoken` (cinza). Isso dá o efeito de karaokê.
- As palavras-chave da frase (`KEYWORDS[idFrase]`) ganham um **sublinhado laranja
  de 9 px com brilho**, desenhado da esquerda para a direita em 7 quadros.
  Sublinhe nomes, números e porcentagens (por exemplo "78,3%", "Darner",
  "Rockstar") e no máximo 2 a 4 palavras por frase.
- O tamanho da fonte encolhe para caber em 860 px. O bloco esmaece entre 0,25 e
  0,6 s depois do fim da frase.
- O texto mostrado é **o texto falado** (o `narracao_elevenlabs.json` da produção).
  Nunca escreva na faixa uma frase diferente da que se ouve.

### Selo (`DateBadge`, em `global.tsx`)

- É uma pílula creme (`surface`) com uma bolinha laranja e uma **barra laranja de
  progresso do vídeo** na base (largura = quadro / total de quadros).
- Entra com `springPop` e sai em 8 quadros.
- Mostra datas ("20 NOV 2026", "AVISO DE 01 DEZ 2026") ou o enquadramento do dado
  ("PONTUAÇÃO DE UM RANKING COMUNITÁRIO", "O QUE A PONTUAÇÃO CONSIDERA").
- Os selos ficam no vetor `SELOS`, cada um com início e fim presos a palavras.

### Linha de fonte (`SourceLine` em `kit.tsx` + vetor `FONTES` em `Video.tsx`)

- Mostra "FONTE" em laranja seguido da origem do dado, na faixa abaixo do palco,
  com fade de 8 quadros.
- Aparece sempre que a tela mostra um dado, uma citação ou um ranking.
- Quando o dado é comunitário ou não confirmado, a fonte diz isso ("relatos da
  comunidade · sem verificação independente", "testes e relatos").

## 5. Robô apresentador

O componente é `Robot`, em `src/components/presenter/Robot.tsx`. Em cada episódio
ele é controlado por `Presenter` (em `global.tsx`).

- **Aparência (personagem original):**
  - cabeça em cápsula grafite com tela escura no rosto;
  - olhos laranja luminosos (`robotGlow`);
  - antena e "orelhas" com luz laranja;
  - corpo compacto com luz laranja no peito;
  - aparece da cintura para cima.
- **Posição:** no centro horizontal, a partir de y = 1390, com 540 px de largura
  (`LAYOUT.doc.presenter`). Fica sempre no quadro, do primeiro ao último, por cima
  do palco e abaixo do acabamento.
- **Movimento contínuo (já está no componente):**
  - flutua ±10 px em ciclos de 3 s;
  - respira 1,2%;
  - inclina a cabeça;
  - pisca a cada cerca de 3,5 s;
  - o olhar deriva.
- **Boca e luzes seguem a voz real:** `voiceLevel={voiceAt(frame)}`, lido de
  `voz.json`. Esse arquivo é gerado por `gerar_voz_quadros.py --referencia -16`.
- **Expressões e gestos por deixa (vetor `BEATS`):**
  - `{ at: at("frase", "palavra"), expression, gesture }`;
  - expressões: `neutral`, `happy`, `surprised`, `thinking`;
  - gestos: `idle`, `point` (aponta para o palco), `celebrate` (braços para cima,
    acenando, com pulinho que dura cerca de 40 quadros).
  - A troca de braços entre um beat e o seguinte é feita por mola.
- **Como usar:**
  - `surprised + point` em revelações e números;
  - `thinking + idle` em ressalvas ("mas calma", "sem confirmação");
  - `happy + celebrate` em "corrida", conquistas e encerramento;
  - `neutral + point` ao apresentar evidência.
  - Há um beat a cada 5 a 8 s: 36 no episódio 1 e 25 no PortWatch.

## 6. Fundo, iluminação, partículas e acabamento

São iguais em todos os episódios. Estão em `global.tsx`: `Backdrop` e `Finish`.

- **Chão digital:** grade laranja (`gridLine`, células de 90 px) inclinada a 68°
  a partir de y = 900. Rola 1,6 px por quadro e balança na horizontal
  (`camX = sin(f/140)·30`). Tem máscara nas bordas.
- **Plano distante:** grade de pontos de 54 px que sobe devagar (parallax de 0,3).
- **Poeira:** 42 partículas em **3 profundidades**. Cada camada tem velocidade,
  tamanho e deslocamento horizontal proporcionais à profundidade (parallax); 1 em
  cada 4 é laranja e a camada mais próxima tem desfoque.
- **Luz:** brilho laranja radial atrás do palco (intensidade = `mood.warm`) e outro
  atrás do robô (`C.glow`).
- **Clima por cena (`MOODS`):**
  - cada cena tem `tint`, `grid`, `scan` (linhas de varredura) e `warm`;
  - a troca entre climas acontece em ±12 quadros em volta do início da cena;
  - cenas de "problema" (vazamento, DMCA, remoções) ficam mais frias e escuras, às
    vezes com scanlines;
  - corrida e final ficam mais quentes.
- **Acabamento (`Finish`):** scanlines (quando `scan` > 0), vinheta radial e
  granulação animada a 7% em `overlay`. A imagem é
  `public/productions/lpv-gta6-pc/granulacao.png`, compartilhada pelos episódios.

## 7. Palco, câmera e transições

- **Casca da cena (`SceneShell`, em `Gta6Pc/stage.tsx`):** o PortWatch usa uma
  cópia, `Shell`, porque ela lê o `tempos.json` do episódio.
  - **Entrada:** começa 12 quadros antes do início da cena. A escala vai de 1,10 a
    1,00, o desfoque de 14 px a 0 e a opacidade de 0 a 1 (ease-out cúbico).
  - **Saída:** de 4 quadros antes até 10 quadros depois do fim. A escala cai 7%,
    o desfoque vai a 12 px e a cena esmaece. As cenas vizinhas se cruzam.
  - **Corte digital:** `GlitchBars` (faixas laranja e brancas deslocadas, em
    `screen`) por 8 quadros no início de cada cena.
  - `hold` mantém a última cena até o fim do vídeo.
- **Câmera da cena (`Cam` + `drift(f, semente)`):**
  - deriva lenta contínua (rx ±2,2°, ry ±3°, z ±18 px), com semente diferente por
    cena;
  - **empurrões** em deixas, interpolando `z`, `x` e `y` com `ease`; por exemplo,
    recuar −160 em z ao sair de um bloco ou avançar para um detalhe;
  - **tremor** (`shake(f, deixa, 12–16)`, 10 quadros) em impactos: número
    revelado, carimbo, "calma".
- **Profundidade:** cada elemento é um `Layer` com `x`, `y` e **`z`** próprios
  (entre −600 e +200) e às vezes `rx`/`ry`/`rz` (cartões inclinados de 6 a 10°),
  para que a deriva da câmera crie parallax entre camadas.
- **Trocas dentro da cena:** um bloco sai, por opacidade, escala ou `z`, enquanto o
  seguinte entra, usando a mesma variável `t = ease(f, deixa − 4…6, 14…18)`.
  Exemplos:
  - o anel de 78,3% encolhe para a esquerda para dar lugar à barra falsa;
  - o placar sobe (y −105, escala 0,86) para abrir espaço aos cartões de baixo.
- **Zoom e pan** são feitos assim (com `Cam`/`Layer`), nunca com cortes secos. A
  composição em faixas não se move; o que se move é o conteúdo do palco.
- **Fim do vídeo:** o fade para preto só começa **depois da última palavra**
  (`FIM_DA_FALA`), nos últimos quadros (`Video.tsx`).

## 8. Biblioteca de componentes (reutilize antes de criar)

Importe de `../Gta6Pc/...`. O PortWatch faz isso; não duplique `kit.tsx`.

**Base (`Gta6Pc/kit.tsx`):**

| Componente | Uso |
|---|---|
| `Layer` | posiciona no palco 3D pelo centro (x, y, z, rotações, escala, opacidade, blur) |
| `Card` | painel de vidro escuro, cabeçalho em caixa alta com `LpvDot`, `accent` (borda laranja e brilho), `dimmed` (escurece o que foi removido) |
| `LightWindow` | janela creme do canal, com `RobotIcon` |
| `Chip` | etiqueta `orange` / `outline` / `green` / `muted` / `light` |
| `Stamp` | carimbo que "bate": escala 2,3 → 1 com borda laranja ("NÃO É ISSO", "SEM VERSÃO OFICIAL PARA PC") |
| `Counter` | número que conta, com brilho |
| `Hero` | texto ou número gigante com glitch RGB na entrada |
| `GlitchBars` | transição digital |
| `Marker` | marca-texto laranja sobre um trecho |
| `Typed` | texto digitado com cursor laranja |
| `shake`, `useIn`, `SourceLine` | tremor de câmera, entrada padrão e linha de fonte |

**Palco (`Gta6Pc/stage.tsx`):**

| Componente | Uso |
|---|---|
| `SceneShell`, `Cam`, `drift` | casca, câmera e deriva da cena |
| `Label` | rótulo em caixa alta |
| `Node` | nó circular de rede, ex.: "</>" |
| `Wire` | linha que se desenha, com pulsos opcionais |
| `along` | ponto sobre a curva da linha |
| `phase` | visibilidade de um trecho |
| `Pill` | pílula escura de dado |

**Arte própria (`Gta6Pc/art.tsx`):**

- `Monitor` (monitor em CSS, a tela vem como filho);
- `ConsoleBox` (console genérico, sem marca);
- `Skyline` (horizonte neon próprio);
- `LeonidaMap` (silhueta genérica);
- `VideoTile`, `MissingTexture`, `IconServer`;
- ícones `IconCheck`, `IconCross`, `IconRepo`, `IconBranch`, `IconDoc`,
  `IconFolder`, `IconScales`.

**Peças de cena já exportadas:**

- `Gta6Pc/scenes0.tsx`: `PcTower`, `Desk`, `Runner`.
- `Gta6Pc/scenes1.tsx`: `GameScreen` (tela "GTA 6" com horizonte e sub-rótulo),
  `Calendar`, `NoticePaper` (folha de aviso).
- `Gta6Pc/scenes3.tsx`: `RepoNode`.
- `Gta6Pc/evidence.tsx`: `DocViewer` (documento com texto literal e marca-texto),
  `Translation`, `RepoCard`, `BrowserFrame`, `Capture451`.

**Peças de dados (`Gta6PortWatch/parts.tsx`):**

| Componente | Uso |
|---|---|
| `Leaderboard` | placar com posição, nome em mono, barra que enche e número que conta. Tem `ordem` (reordenar), `destaque` e `incerto` (valores "?"). Rodapé fixo sobre a natureza do dado. |
| `ScoreRing` | anel com contador e marca opcional |
| `FakeProgress` | barra "o que o número NÃO é" |
| `Verdict` | linha "certo × errado" |
| `Step` | etapa numerada que acende |
| `Factor` | fator com medidor indeterminado, sem valores |
| `RemovedRow` | linha de projeto removido, com nome ocultado |
| `GpuCard` | placa de vídeo genérica |
| `TestLog` | log rolando, genérico |
| `pct` | número em pt-BR com vírgula |

**Peças do episódio Isaac × Suno (`IsaacSuno/parts.tsx`):**

| Componente | Uso |
|---|---|
| `GameRoom` | tela de jogo ilustrada (sala vista de cima, rótulo ILUSTRAÇÃO), com `neon` para tema de corrida |
| `FileTree` | árvore de arquivos com item destacado (`hot`) e aviso "nomes ilustrativos" |
| `Waveform` | forma de onda que toca, com `glitch` |
| `MetaInspector` | metadados ilustrados com valores ocultos e uma linha destacada |
| `Magnifier`, `Person`, `ThumbDown`, `Bubble` | lupa, pessoa genérica, avaliação negativa, balão de comentário sem texto |
| `StorePage` | página de loja ilustrada com campo tracejado "faltando" |
| `DropChart` | curva em queda sem eixos nem números |
| `SpeakerCard`, `StatusRow` | quem falou (silhueta genérica, nome digitado) e status girando/anunciado |
| `TrackRow`, `NoteItem`, `PatchBar` | faixa removida, item de notas com check, barra de atualização |
| `DateTile`, `Stars`, `NeonMap` | data grande, estrelas genéricas, mapa neon genérico |

**Globais por episódio** (`global.tsx` de cada pasta: copie e ajuste):

- `Backdrop`, `Finish`, `SpokenHeadline`, `DateBadge`, `Presenter`;
- tabelas `MOODS`, `KEYWORDS`, `SELOS` e `BEATS`.

São copiados porque leem o `timing.ts` do episódio. Na cópia, mude **só as
tabelas**.

Quando criar uma peça nova que sirva a outros episódios, exporte-a e acrescente
aqui.

## 9. Ritmo e sincronia com a narração

- **A narração é a linha do tempo definitiva.** Tudo é preso a palavras faladas com
  `at("idFrase", "palavra")`, a partir de `tempos.json`. Não use tempos fixos.
  Durações curtas são em quadros, relativas à deixa (`k.num − 8`, `+ 4`, `+ 18`).
- **Cenas = trechos da narração:** dois episódios com 10 a 11 cenas em cerca de
  190 s, cada cena com 4 a 29 s (a abertura pode ser curta). Cada cena pode ter uma variável `k = { ... }` com
  as deixas.
- **Algo muda a cada 1–3 s:** palavra nova na faixa, elemento que entra, número que
  conta, barra que enche, carimbo, troca de bloco ou beat do robô. Nenhum
  intervalo de 3 s ou mais pode ficar sem movimento novo no palco.
- **Nomes e números entram quando são ditos:** o projeto aparece no placar no
  próprio nome e a barra enche no número (`entra: at("r3", "Darner")`,
  `enche: at("r3", "75,2%") − 4`). O contador termina perto do fim da palavra.
- **Impactos** (`Stamp`, `Hero`, `shake`) entram na palavra exata e combinam com um
  efeito sonoro na mesma palavra (seção 10).
- **Pausas da narração** não ficam vazias: o palco continua derivando e o elemento
  da frase anterior se mantém até a próxima deixa.

### Estrutura típica de um episódio

1. **Abertura (0–8 s):** imagem-símbolo do assunto **já no quadro 0**; nos dois
   episódios foi o monitor com a tela "GTA 6". Nos primeiros segundos vem um
   carimbo ou contraste ("SEM VERSÃO OFICIAL", "NÃO OFICIAL") e a ideia central
   anima (corrida, rede de programadores).
2. **Gancho (8–25 s):** o número ou fato mais forte em tela cheia (`Hero`,
   `Counter` ou `ScoreRing` com tremor), seguido logo da ressalva quando a
   narração a faz.
3. **Desenvolvimento:**
   - contexto e origem;
   - desafio técnico (pilhas, camadas, setas);
   - dados (placar, gráficos, contadores);
   - o que os dados significam;
   - obstáculos (avisos, remoções) e caminhos;
   - cada bloco é uma cena com objeto visual próprio.
4. **Encerramento:**
   - volta à imagem-símbolo com o carimbo do status real ("SEM VERSÃO OFICIAL
     PARA PC");
   - depois a pergunta ou chamada final, com o robô em `celebrate`;
   - a última cena usa `hold` e fica até o último quadro;
   - se a narração convidar ("Segue o LPV"), há o cartão final LPV, como no
     episódio 1.

## 10. Trilha sonora, efeitos e mixagem

Ferramenta: `productions/lpv-gta6-pc/ferramentas/gerar_trilha.py`. Cada episódio
tem o seu **plano** (`productions/<slug>/ferramentas/plano_trilha.py`, função
`plan(dx, D)`), passado com `--plano`.

- **Tudo sintetizado** (numpy/scipy), sem amostras de terceiros. A 120 BPM, o
  repertório é: pad de serras desafinadas, baixo, arpejo, bateria eletrônica,
  drone e reverb.
- **Seções (`segs`):** intervalos presos a palavras ou cenas, com:
  - `prog`: `brilho` (Am F C G), `tensao` (Am G F E), `escuro` (Am Am B♭ Am) ou
    `final` (F G Am C);
  - `energia` de 0 a 1 (abre o filtro);
  - `baixo`: `longo` / `8` / `16`;
  - `arpejo`: `8` / `16`;
  - `bateria`: `tech` / `meio` / `quatro` / `quebrado` / `coracao` / `chimbal`;
  - `drone` e `pad` (níveis).
  - O episódio 1 tem 29 seções e o PortWatch tem 20. A energia sobe em "corrida" e nas
    revelações e cai (`escuro`, só pad e drone) em ressalvas e problemas.
- **Efeitos (`fx`):** tuplas `(tempo, tipo, ganho, pan)`, uma por deixa (86 no
  episódio 1 e 79 no PortWatch). Os tipos válidos (outro tipo gera erro) são:
  - impactos e carimbos: `impacto`, `impacto_leve`, `carimbo`;
  - transições: `whoosh`, `whoosh_forte`, `riser`, `riser_curto`, `riser_longo`,
    `glitch`, `glitch_forte`;
  - bipes e tiques: `blip_ok`, `blip_alto`, `blip_baixo`, `bipes`,
    `tique_calendario`, `tiques`, `alerta`;
  - outros: `rebobinar`, `largada`, `brilho`, `digitacao`, `revezamento`,
    `final`.
  - Padrão de uso:
    - `whoosh` 0,3 s antes de cada troca de cena;
    - `riser_curto` antes de um número;
    - `impacto` no número;
    - `carimbo` com o `Stamp`;
    - `blip_ok` em check verde;
    - `glitch` em erro;
    - `final` na última palavra de impacto.
- **Relação de volume:**
  - a voz **só recebe ganho**, até −16 LUFS (+12,3 dB no episódio 1 e +13,0 dB no
    PortWatch);
  - a trilha fica em −27 LUFS e abaixa **7,5 dB enquanto a voz fala** (envelope da
    própria narração);
  - os efeitos abaixam 3 dB sob a voz;
  - a voz fica mono no centro;
  - mix a −15,5 LUFS antes do limitador (lookahead 3 ms, teto −1,5 dBFS);
  - resultado: cerca de **−16 LUFS, pico −1,2 dBTP, voz 14–15 dB acima da trilha**,
    com o limitador agindo (mais de 3 dB) em menos de 1% do tempo.
  - Não suba o alvo para −14 LUFS: com locuções gravadas baixas (cerca de −28
    LUFS) isso exige limitação pesada.
- A mixagem tem **pelo menos a duração da narração**: nenhum sample da voz fica de
  fora.

## 11. Fluxo de trabalho com a narração

**Regra principal: o áudio fornecido pelo canal é usado inteiro. Não corte,
acelere, desacelere, comprima nem remova pausas sem autorização explícita.** O
vídeo começa com a narração e termina depois dela.

1. **Arquivos:**
   - copie o MP3 sem alterar para
     `public/productions/<slug>/narracao_elevenlabs.mp3`;
   - meça a duração e a loudness:

     ```bash
     ffprobe ARQUIVO
     ```

     ```bash
     ffmpeg -i ARQUIVO -af ebur128 -f null -
     ```

2. **Texto falado:**
   - escreva `productions/<slug>/narracao_elevenlabs.json` com
     `{ titulo, fonte, cenas: [{ id, emocao, frases: [{ id, texto }] }] }`;
   - o texto é **exatamente o que se ouve**. Se você não tem o roteiro, transcreva
     primeiro e corrija a grafia;
   - os ids de frase são curtos e únicos (letra da cena + número: `a1`, `b2`,
     `r3`…).
3. **Transcrever e alinhar:** `ferramentas/alinhar_narracao.py`. Ele:
   - transcreve com Parakeet TDT 0.6B v3 int8, via sherpa-onnx, local;
   - alinha letra a letra com o texto;
   - transcreve de novo as frases fracas;
   - encaixa o início e o fim das frases nas pausas (< −45 dBFS).
   - O resultado é `productions/<slug>/tempos.json`, com `duracao` (do arquivo),
     `fimDaFala` e cenas → frases → palavras com início e fim.
   - Confira no relatório as palavras interpoladas.
   - Modelo:
     `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2`.
   - Ambiente Python (venv) com `sherpa-onnx numpy scipy soundfile` e ffmpeg no
     PATH.
4. **Nível da voz:** rode `gerar_voz_quadros.py ... --referencia -16`. Ele gera
   `src/compositions/<Ep>/voz.json`, usado na boca do robô.
5. **Edição:** prenda cenas, deixas, `KEYWORDS`, `SELOS`, `BEATS` e `FONTES` às
   palavras (`at`). Copie o `tempos.json` para `src/compositions/<Ep>/tempos.json`.
6. **Trilha:** escreva `plano_trilha.py` e gere `mixagem.wav` com `--plano`. O
   `<Audio>` do `Video.tsx` toca **só a mixagem**.
7. **Se a narração mudar:** refaça os passos 3 a 6. A edição acompanha porque nada
   usa tempo fixo.

Comandos completos: veja "Reproduzir" em `productions/lpv-gta6-portwatch/README.md`.

## 12. Precisão e conteúdo

- Mostre só o que a narração ou as fontes fornecidas sustentam. Não invente
  resultados, benchmarks, FPS, datas, nomes ou imagens de gameplay.
- Dado comunitário é sempre identificado como tal, no selo, na legenda e no rodapé.
  Exemplo: "78,3%" é "pontuação de um ranking comunitário", nunca "78% do jogo
  pronto".
- Quando a tela precisa representar algo sem dado preciso, use **ilustração
  rotulada**: "nomes ocultados · ilustração da seção" ou "ILUSTRAÇÃO · CADA
  ATUALIZAÇÃO PODE MUDAR O RANKING".
- Sem arte, logotipos ou capturas oficiais de jogos e marcas; use as ilustrações
  próprias (`Skyline`, `ConsoleBox`, `GpuCard`, silhuetas genéricas).
- Nunca mostre links ou instruções para obter material vazado ou pirata.
- Não apresente rumores como fatos: use carimbo ou selo "SEM CONFIRMAÇÃO" e a
  fonte na linha de fonte.

## 13. Regras de qualidade (verifique antes de renderizar)

- **Nada parado:**
  - o palco nunca fica sem objeto principal;
  - nenhuma cena pode ter um trecho de 3 s ou mais sem movimento novo;
  - na revisão do PortWatch foram corrigidos dois vazios: o anel só aparecia em
    "pontuação" (passou a aparecer em "projetos") e a pergunta final ficou vazia
    até "jogável" (o "?" e as pistas passaram a entrar no início das frases).
  - Faça o elemento entrar na **primeira** palavra do trecho, não na palavra-chave
    do meio.
- **Nada vazio na transição:** o bloco seguinte entra enquanto o anterior sai, na
  mesma variável `t`.
- **Sem sobreposição:**
  - calcule as larguras: um elemento com `scale` ocupa largura × escala, e a
    largura útil do palco é ±430 px;
  - erros já corrigidos: anel × barra falsa no gancho; cartão "camada do
    projeto" × pilhas Xbox/PC. Afaste em x ou empilhe em y.
- **Área segura:**
  - texto importante só entre x 60 e x 920, e y 220 a 1500;
  - nada encostado na borda do palco;
  - a frase falada encolhe sozinha; chips e cartões não, então meça o texto mais
    longo.
- **Revisão em dois níveis:**
  1. Antes do render: quadros de teste em cada troca de bloco e no meio das pausas:

     ```bash
     COMP=<id> node scripts/lpv-quadros.mjs PASTA quadros...
     ```

     Junte numa folha com `python3 -I scripts/lpv-folha-contato.py`.
  2. Depois do render: um quadro a cada 2 s do MP4 final, em folhas de 24.
     Revise todas.
- **Áudio:**
  - correlação cruzada do áudio do MP4 com a narração original em 5 a 7 pontos:
    o atraso deve ser 0 ms;
  - duração do MP4 ≥ duração da narração;
  - loudness em cerca de −16 LUFS.
- `npm run lint` e `npm run build` sem erros.

## 14. Novo episódio: passo a passo

1. Escolha um slug (`lpv-<assunto>`) e um nome de composição (`LPV-<Assunto>`).
2. Siga a seção 11 para narração, texto, `tempos.json`, `voz.json` e trilha.
3. Crie a pasta `src/compositions/<Episodio>/`. Comece pelos arquivos do PortWatch:
   - `timing.ts`: cópia, lendo os novos `tempos.json` e `voz.json`;
   - `shell.tsx`: cópia;
   - `global.tsx`: cópia; reescreva só `MOODS` (uma entrada por id de cena),
     `KEYWORDS`, `SELOS` e `BEATS`;
   - `Video.tsx`: `FONTES`, a lista de cenas e o `<Audio>` da nova mixagem;
   - `index.tsx`: `<Composition>` com `TOTAL_FRAMES` e `VIDEO`.
4. Escreva as **cenas novas** para o assunto, em `scenes*.tsx`, uma por id de cena,
   envolvidas por `Shell`/`SceneShell` com `Cam` + `drift`. Use os componentes da
   seção 8. Peças novas vão para um `parts.tsx` do episódio.
5. Registre a composição em `src/Root.tsx`, na pasta **LPV**.
6. Faça os quadros de teste, corrija, rode lint e build e renderize:

   ```bash
   npx remotion render <ID> out/<slug>.mp4 --codec=h264 --crf=18 --jpeg-quality=92 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p --concurrency=4
   ```

   - Num ambiente sem acesso ao download do Chrome, acrescente
     `--browser-executable=<chrome>`.
   - O render leva cerca de 18 min para cerca de 190 s; rode em segundo plano.

7. Converta para BT.709 (o render sai em yuvj420p BT.601 faixa cheia; o áudio é
   copiado):

   ```bash
   ffmpeg -i out/<slug>.mp4 -vf "zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart productions/<slug>/render/<slug>.mp4
   ```

8. Faça a revisão final (seção 13) e escreva `productions/<slug>/README.md` e
   `ROTEIRO.md`, no modelo dos episódios existentes: tempos reais por frase, "Na
   tela" por cena, regras editoriais e fontes.
