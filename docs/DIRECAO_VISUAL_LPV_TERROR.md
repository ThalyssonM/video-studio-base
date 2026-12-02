# Direção visual · LPV Terror (lowpoly cinematográfico)

Documento normativo da linha **LPV · Terror**. Ela **não** usa a identidade do canal
educativo (`docs/DIRECAO_VISUAL.md`: tema laranja, robô apresentador, faixas, textos):
é animação 3D lowpoly com direção de filme de terror, sem textos na tela.

Valores implementados em `src/config/lpvTheme.ts` (cores, gradação, ritmo de câmera e
piscadas). Componentes 3D não usam cores fixas: leem dali.

## Princípios

- **Filme de terror em lowpoly**, não gameplay nem desenho infantil: proporções humanas
  naturais, cenários com sujeira, desgaste e marcas de uso, luz dura e sombras profundas.
- **Atmosfera antes do susto.** A criatura aparece pouco: silhueta ao fundo, forma
  parcialmente escondida, enquadramentos que fazem o espectador procurar algo.
- **Sem textos, títulos ou legendas** na tela, salvo pedido explícito.
- **O áudio original manda:** cortes nas pausas e nas palavras-chave da narração;
  a narração não é alterada, cortada nem mixada com outros sons.

## Paleta

Fria: concreto cinza, verde hospitalar (metade inferior das paredes), azul escuro nas
sombras e pequenas luzes **vermelhas** de emergência (único acento quente forte).
Gradações de pós-processamento (`LPV.grades`):

| Nome | Uso |
| --- | --- |
| `cold` | instalação, iluminação fluorescente |
| `memory` | lembranças: dessaturado, granulado, tom avermelhado |
| `alarm` | depois que o alarme dispara: vermelho domina, sombras profundas |
| `night` | quarto escuro, luar azul |

## SCP-173 — fidelidade ao design clássico (prioridade máxima)

`src/lpv/models/Scp173.tsx`. O lowpoly muda só a técnica (facetas, luz), nunca a anatomia:

- cabeça **muito grande** (≈ 1/3 da altura), oval e alongada, levemente torta;
- rosto achatado, **olhos grandes e escuros** cercados por **tinta vermelha irregular**
  com **escorridos**; boca escura e torta; leve rubor rosado nas bochechas;
- **traços de spray verde** na cabeça e no tronco; concreto sujo, rachado, com lascas e
  pontos de ferrugem (vergalhão);
- corpo **compacto e rígido**, ombros estreitos, braços finos colados ao corpo, pernas curtas.

Movimento: **nunca** respira, treme ou se mexe enquanto é observado. Ele só muda de
lugar entre quadros (corte, apagão, piscada). Quando o salto acontece em cena, usa-se no
máximo 2 quadros de rastro (`LPV.motion.smearFrames`) e um tranco de câmera.

## Câmera e montagem

- Exploração: movimentos lentos e câmera na mão discreta (`handheldPosition/Rotation`).
- Tensão: planos fechados nos rostos e olhos, menos movimento.
- Perigo: cortes rápidos, tremor de pânico, apagões de 0,3–0,5 s.
- Piscada: pálpebras no pós-processamento (`blink`) ou corte seco para outro enquadramento,
  sugerindo que a criatura mudou de posição.

## Efeitos (com moderação)

Pós-processamento em um passe (`src/lpv/engine/PostFX.tsx`): tone mapping ACES, gradação,
vinheta, grão de filme, aberração cromática leve, desfoque periférico, visão dupla e
ondulação só no colapso, pálpebras e fade. Na cena: lâmpadas fluorescentes que falham,
feixes volumétricos discretos, poeira em suspensão, luz de emergência pulsante.
Sem glitch, transições chamativas ou textos decorativos.

## Formato

Vertical 9:16, 1080×1920, 30 fps, duração igual à da narração.

## Créditos e licença

SCP-173 e a Fundação SCP são conteúdo da comunidade SCP Wiki, licenciado sob
**CC BY-SA 3.0**: ao publicar, inclua na descrição o crédito ao SCP Wiki
(https://scp-wiki.wikidot.com/scp-173) e à licença. A foto original da escultura
*Untitled 2004* (Izumi Kato), antes associada ao artigo, **não** é CC e deixou de ser
usada pelo wiki por questões de licença;
o modelo deste projeto é uma interpretação lowpoly própria das características descritas
e reconhecíveis da criatura, sem uso da foto.
