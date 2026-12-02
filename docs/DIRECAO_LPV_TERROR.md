# Direção visual — LPV: terror lowpoly cinematográfico

Documento normativo da linha **LPV** (relatos de terror em animação 3D lowpoly).
Esta linha é separada da linha educativa: **não** usa o tema escuro com destaque
laranja, nem o robô apresentador, nem textos na tela (`docs/DIRECAO_VISUAL.md`
continua valendo para a linha educativa).

Valores implementados em `src/config/horrorTheme.ts` (cores, neblina, luzes,
pós-processamento, ritmo de movimento). Em caso de divergência, o código é a fonte.

## Princípios

- **Filme de terror feito em lowpoly**, não desenho nem gameplay: proporções humanas
  naturais, luz dura, sombras profundas, câmera de cinema.
- O lowpoly é **técnica de modelagem** (facetas, sombreamento plano); o realismo vem
  das texturas desgastadas, da luz, da neblina, da poeira e do movimento.
- **A narração manda.** Cada tomada é ancorada nas batidas do áudio
  (`src/compositions/<Video>/beats.ts`, medidas na transcrição por palavra).
  O áudio original nunca é alterado, cortado ou reescrito.
- **Sem legendas, títulos ou textos sobrepostos.** Texto só quando é parte do
  cenário (placas, telas, documentos).
- Terror por antecipação: silêncio visual antes do choque, revelações breves,
  nada de jumpscare gratuito nem excesso de glitch.

## Paleta e luz

| Uso | Token |
| --- | --- |
| Ar/fundo | `void`, `fog`, `fogCold` |
| Concreto, metal, verde hospitalar | `concrete`, `metal`, `steelCell`, `hospitalGreen` |
| Fluorescente fria / monitores | `fluorescent`, `monitor`, `cctvTint` |
| Perigo (apenas no perigo) | `emergency`, `fogRed` |
| SCP / pele sem pigmento | `skin096`, `eye096`, `mouth096`, `teeth096` |

- Paleta **fria** (cinza, azul escuro, verde hospitalar). Vermelho de emergência
  só a partir do alarme.
- Fluorescentes falham (`flicker`), feixes volumétricos (`Beam`) e poeira (`Dust`)
  dão profundidade. Neblina por clima: `cold`, `deep`, `cell`, `alarm`, `dark`.

## Personagens

- Rig procedural com IK de dois ossos (`src/horror/rig/skeleton.ts`): poses
  descrevem intenção (alvos de mãos/pés, curvatura da coluna, mãos no rosto).
- **Humanos** (`Human.tsx`): proporções naturais; medo pelo corpo — respiração
  acelerada, tremor de mãos, recuo, olhar, encolher-se. Sem caretas.
- **Criaturas** priorizam fidelidade ao design de referência sobre o estilo.
  O SCP-096 (`Scp096.tsx`) segue a descrição clássica: ~2,6 m, sem pigmentação,
  desnutrido, braços de ~1,5 m, olhos sem pigmento, mandíbula que abre ~4×.
  Antes da revelação, rosto sempre coberto pelas mãos, abaixado ou em contraluz.

## Câmera e montagem

- Câmera na mão discreta (`handheld`), tremor de impacto em passos e golpes
  (`impactShake`), planos baixos para velocidade e tamanho.
- Motion blur moderado: rastro translúcido do personagem (`Moving096`) e desfoque
  direcional da lente (`Lens`) só em chicotes e passagens.
- Cortes secos nos momentos de perigo; ritmo lento no relato, crescente na fuga.

## Pós-processamento

Granulação de filme, vinheta, gradação (contraste ↑, saturação ↓) e telas CRT/CCTV
(`FeedScreen`: monocromia esverdeada, linhas, ruído, interferência, carregamento
progressivo). Tudo leve: a prioridade é a imersão.

## Som

- Narração intocada; efeitos e ambiente por baixo, com ducking guiado pela voz.
- Ambiente constante e discreto (ventilação, zumbido elétrico, fluorescentes, ecos metálicos),
  percebido sobretudo nas pausas; cai drasticamente nos momentos de esconderijo.
- A criatura soa viva antes da revelação (respiração, soluços contidos), mas sem exagero.
- Silêncio intencional antes dos sustos; cortes para preto = corte seco para o silêncio.
- Impactos fortes, sem distorção; nada de música melódica — só texturas graves sem melodia.

## Formato

Vertical 1080×1920, 30 fps; duração = duração exata da narração.
