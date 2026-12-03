# Direção visual oficial do estúdio

Documento normativo: orienta **todos** os templates, cenas e produções.
Valores implementados em `src/config/theme.ts` (cores, tipografia, movimento)
e `src/config/layout.ts` (composição). Em caso de divergência, o código é a fonte.

## Princípios

- **Moderno, tecnológico, educativo e dinâmico**, mantendo a simplicidade:
  um assunto por quadro, muito espaço vazio, poucas cores.
- **A interface explica, o apresentador conduz.** O conteúdo é demonstrado em
  janelas de aplicativo animadas; o robô dá ritmo e emoção.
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
| **Apresentador** | 1360–1920 | robô da cintura para cima, centralizado |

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

## Apresentador: robô original

Personagem próprio. **Não deve lembrar** o personagem humano em low-poly das
referências (sem rosto humano, barba, cabelo ou moletom).

- **Forma:** cabeça em cápsula grafite, superfícies **lisas e arredondadas**
  (sem facetas), corpo compacto; aparece da cintura para cima.
- **Rosto:** tela escura (`robotVisor`) com **olhos luminosos** (`robotGlow`) que
  mudam de forma para expressar emoções: neutro, feliz, surpreso, pensando, piscando.
- **Marca:** antena/“orelhas” com luz laranja que pulsam enquanto ele fala.
- **Personalidade:** curioso, didático e bem-humorado; reage ao que aparece na janela.
- **Movimento contínuo:** respiração, balanço leve, piscadas; inclina a cabeça e
  gesticula (aponta para a janela, comemora) nos momentos-chave.

## Movimento e ritmo

- Frase troca a cada 1–3 palavras, sincronizada com a fala.
- Conteúdo da janela “acontece”: itens entram em sequência (`staggerFrames`),
  status mudam de carregando → concluído, gráficos se desenham, números contam.
- Janela respira (escala 1,00 ↔ 1,01); elementos flutuam ±10px em ciclos de ~3s.
- Entradas com mola (`springEnter`); selos e palavras-chave com leve “pop” (`springPop`).
- Transições acontecem no conteúdo das faixas; a composição permanece estável.

## Linha cinematográfica (terror psicológico)

Produções da pasta **Cinematicos** no Studio (ex.: `Scp1471Malo`) são narrativas
de ficção em 3D low-poly e seguem uma variação desta direção, pedida
explicitamente para esse formato:

- **Sem apresentador e sem laranja.** A paleta é fria e escura
  (`HORROR_THEME` em `src/config/theme.ts`); a composição usa
  `HORROR_LAYOUT` em `src/config/layout.ts`.
- **Mantém-se:** tema escuro, movimento constante (câmera lenta, parallax,
  ambiente vivo) e a proibição de slides ou imagens estáticas.
- **Sem texto narrativo na tela.** Só aparece texto diegético (interface do
  celular: nome do app e algarismos de hora/data). Nada de legendas.
- **Silhuetas legíveis.** Figuras escuras usam o contorno de Fresnel
  (`HORROR_THEME.rim`) para não desaparecerem no escuro.
- **Áudio:** a narração manda; efeitos e ambiência ficam 15–25 dB abaixo
  (ver `scripts/audio/scp1471_sfx.py`).

## Referências

`references/estilo-visual/` contém as imagens de referência. Elas indicam a
linguagem geral (composição em faixas, fundo escuro, janelas claras, apresentador
na base) e **não devem ser reproduzidas**: personagem, textos, ícones e layout
exato são diferentes nos nossos vídeos.
