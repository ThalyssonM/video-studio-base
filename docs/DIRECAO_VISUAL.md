# Direção visual oficial do estúdio

Documento normativo: orienta **todos** os templates, cenas e produções.
Valores implementados em `src/config/theme.ts` (cores, tipografia, movimento)
e `src/config/layout.ts` (composição). Em caso de divergência, o código é a fonte.

## Princípios

- **Moderno, tecnológico, educativo e dinâmico**, mantendo a simplicidade:
  um assunto por quadro, muito espaço vazio, poucas cores.
- **A interface explica, o apresentador conduz.** O conteúdo é demonstrado em
  janelas de aplicativo animadas; o mascote dá ritmo e emoção.
- **Nada estático.** Todo quadro tem movimento perceptível: frase que avança,
  janela que respira, elementos que flutuam, apresentador que reage.
- **Proibido:** vídeos só com slides, imagens estáticas ou texto sobre fundo genérico.

## Tema

Tema **escuro** é a identidade principal e o único implementado.
(Um tema claro poderá ser criado no futuro; não existe nesta versão.)

| Função | Token | Valor |
| --- | --- | --- |
| Fundo | `background` | `#0A0907` |
| Painéis sobre o fundo | `backgroundRaised` | `#14110E` |
| Brilho atrás do apresentador | `glow` | laranja a 14% |
| Janela (corpo / barra) | `surface` / `surfaceHeader` | `#F4F2EC` / `#E9E6DE` |
| Texto na janela | `surfaceText` / `surfaceTextMuted` | `#16130F` / `#77726A` |
| Terminal na janela | `terminal` / `terminalText` | `#110D0A` / `#EDE9E2` |
| **Destaque da marca** | `orange` | `#F26A2E` |
| Sucesso / positivo | `green` | `#2BAA5E` |
| Palavra atual | `text` | `#F5F5F0` |
| Palavras já faladas | `textSpoken` | `#6B6B66` |
| Séries de gráfico | `chart[]` | laranja primeiro, depois azul, verde, roxo… |

Regras: laranja é o único destaque; verde só para sucesso/resultado; no máximo
uma cor de destaque por elemento.

## Tipografia

- **Inter** (títulos, frases, selos) e **JetBrains Mono** (código, listas de
  tarefas). Ambas de licença livre; até serem incluídas como arquivos locais, o tema
  usa alternativas do sistema.
- Frase falada: 92px, peso 800, sem caixa alta.
- Selo: 40px, peso 700. Título da janela: 28px, peso 600. Código: 34px.

## Composição (1080×1920)

| Faixa | Y (px) | Conteúdo |
| --- | --- | --- |
| Zona insegura superior | 0–220 | nada importante |
| **Frase falada** | 300–400 | 1–3 palavras, estilo karaokê |
| **Selo de etapa** | 460–530 | número + ação (“2 · cola o prompt”) |
| **Janela de demonstração** | 580–1150 | 840px de largura, x = 70 |
| Respiro / flutuantes | 1150–1360 | partículas, ícones, setas discretas |
| **Apresentador** | 1400–1820 | mascote oficial do LPV, centralizado |

- Textos e janela respeitam as zonas seguras (`SAFE_ZONE`: topo 220, base 420,
  esquerda 60, direita 160). A janela é centralizada na **área segura**
  (levemente à esquerda), por causa dos botões laterais dos apps.
- O apresentador pode ficar sob a interface inferior dos apps: não carrega informação.
- A composição é **fixa** entre cenas; muda o conteúdo de cada faixa.

## Elementos de assinatura (próprios do canal)

- **Frase karaokê:** palavras já ditas em `textSpoken`, palavra atual em `text`;
  a palavra-chave ganha um **sublinhado laranja que se desenha** da esquerda para a direita.
- **Selo de etapa:** retângulo de cantos levemente arredondados, número em laranja,
  com uma **barra de progresso fina** na base indicando a etapa no vídeo.
- **Janela de demonstração:** cartão creme com barra de título contendo o ícone do
  canal + título à esquerda (sem os “três pontos” de sistema operacional).
  Conteúdos: terminal/código, balão de prompt, lista de tarefas com status,
  celular com gráfico, gráficos de barra/linha, grade de cartões.

## Apresentador: mascote oficial do LPV

O robô grafite foi aposentado (ver `STYLE_GUIDE.md` §5). O apresentador é o
mascote cúbico laranja, em `public/mascote/lpv-mascote.png` (fundo removido,
arte de referência) e configurado em `src/config/brand.ts`.

> **Versão oficial: mascote SEM capelo** (aprovada pelo usuário). O capelo e a
> borla da arte original não são desenhados (`BRAND.rig.showCap: false`). Use
> essa versão no vídeo principal e em todas as produções futuras; não religue o
> capelo sem pedido explícito. Referência em movimento: composição
> `MascotDemoSemChapeu` (pasta Revisao).

- **Rig por partes** (`src/components/presenter/mascot/`): o PNG é a referência de
  desenho; o mascote é redesenhado em SVG com cubo pseudo‑3D (gira e inclina),
  rosto mapeado na face frontal (olhos com pálpebras, sobrancelhas, boca com
  lip-sync, bochechas, olhos `><` da arte original), braços com ombro/cotovelo/mão,
  pernas e pés (capelo 3D e borla existem no rig, mas ficam desligados). Cores em
  `THEME.colors.mascot`, medidas em `BRAND.rig`, tempos em `THEME.motion.mascot`.
- **Regras do modelo (não quebrar a identidade):** braços curtos e grossos presos
  na lateral do cubo, abaixo dos olhos, girando a partir do ombro; uma trava
  geométrica impede braço ou mão de entrar na zona do rosto (`BRAND.rig.faceZone`).
  Se o capelo for religado, ele é rígido na cabeça (mesma transformação 3D) e
  só a borla balança, de leve. Giro, inclinação e rolagem da cabeça são limitados
  (`BRAND.rig.camera.*Range`) para a aba nunca cobrir os olhos e o cubo não
  deformar. Símbolos (!, ?, raiva) ficam acima do capelo, nunca sobre o rosto.
  Gesto simples e bonito vale mais que gesto exagerado.
- **Nunca parado:** respiração, peso, micro‑inclinações, piscadas e sacadas sempre
  ativas; os picos da narração geram gestos de fala, acenos e sobrancelhas.
- **Direção por cues** (`pose`, `face`, `look`, `move`, `symbol`): aponta para a
  janela, os cartões ou os lados da pergunta final; anda para os lados; mostra
  `!`/`?`/raiva/suor. Um cue a cada 1,5–3 s, coerente com a fala.
- **Componentes:** `MascotLayer.tsx` (camada global contínua) e `Mascot.tsx`
  (instância local, mantém as reações legadas `wave`, `nod`, `point`, `surprised`,
  `shrug`, `sad`, `cheer`).
- Fica na base do quadro e nunca cobre a frase, o selo ou a janela de mídia.

## Template LPV (capturas reais)

Para vídeos de notícia/análise com imagens reais (`type: "lpv"`):

| Faixa | Y (px) | Conteúdo |
| --- | --- | --- |
| Frase curta | 250–450 | batidas de 2–5 palavras sincronizadas com a fala |
| Selo de categoria | 480–536 | marca LPV + categoria + progresso do vídeo |
| Janela de mídia | 566–1090 | cabeçalho com selo de origem + imagem 16:9 |
| Cartões | 1116–1360 | listas, medidor, opções |
| Mascote | 1400–1820 | rig animado: gestos, expressões, lip-sync |

- Texto noticiado (títulos, comunicados) que não tenha captura real aparece como
  cartão `quote` com o selo "TEXTO CITADO PELA IMPRENSA", nunca imitando a
  interface do jogo.
- Toda imagem mostra a origem no selo da janela: captura do evento, gameplay,
  teaser oficial, arte oficial, imagem de arquivo ou **representação ilustrativa**.
  Ilustração nunca aparece como registro real.
- Imagens recebem zoom/pan lento; cortes com deslize e clarão curto; o fundo é a
  própria captura muito desfocada sob um véu escuro.
- Efeitos sonoros automáticos (`src/config/sound.ts`) em cortes, carimbos, itens,
  medidor, comparação e pergunta final; trilha muito baixa sob a narração.

## Movimento e ritmo

- Frase troca a cada 1–3 palavras, sincronizada com a fala.
- Conteúdo da janela “acontece”: itens entram em sequência (`staggerFrames`),
  status mudam de carregando → concluído, gráficos se desenham, números contam.
- Janela respira (escala 1,00 ↔ 1,01); elementos flutuam ±10px em ciclos de ~3s.
- Entradas com mola (`springEnter`); selos e palavras-chave com leve “pop” (`springPop`).
- Transições acontecem no conteúdo das faixas; a composição permanece estável.

## Referências

`references/estilo-visual/` contém as imagens de referência. Elas indicam a
linguagem geral (composição em faixas, fundo escuro, janelas claras, apresentador
na base) e **não devem ser reproduzidas**: personagem, textos, ícones e layout
exato são diferentes nos nossos vídeos.
