# Direção cinematográfica (relatos narrados em 3D)

Documento normativo para produções **narrativas de terror/suspense** em 3D low-poly,
como `SCP682`. Complementa [`DIRECAO_VISUAL.md`](DIRECAO_VISUAL.md): valem o tema escuro,
o movimento constante e a proibição de slides/imagens estáticas. A diferença é que aqui
**não há texto na tela** (sem legendas, karaokê, títulos ou chamadas) e **não há o robô
apresentador**: a história é contada por personagens e câmera.

Valores implementados em `src/config/theme.ts` (`CINEMATIC`) e `src/config/layout.ts`
(`STAGE`). Em caso de divergência, o código é a fonte.

## Princípios

- **A narração manda.** O áudio original é a referência definitiva: as cenas são cortadas
  e animadas em cima dos tempos da fala, palavra a palavra (`cues.json`).
- **Câmera sempre em movimento:** travelling, push-in lento, órbita, câmera na mão,
  zoom digital (CCTV). Nenhum plano parado.
- **Nada escrito na tela.** Telas de monitores mostram gráficos, barras, estática e
  imagens de câmera, nunca palavras ou números.
- **Continuidade:** o mesmo modelo da criatura e dos personagens em todas as cenas; o
  estado (ácido, ferimentos, placas ósseas, luzes) evolui de forma contínua entre cortes.

## Paleta (`CINEMATIC.colors`)

Fria e escura: cinzas industriais (`concrete`, `metal`), preto (`void`), **verde ácido**
(`acid`, `monitor`) e **vermelho de emergência** (`emergency`). O vermelho é reservado
para alarme, olhos da criatura e perigo; o verde para ácido, telas e a câmera de segurança.
Luz: fluorescentes frias que piscam (`flicker`), giroflex, lanternas.

Acabamento (`CINEMATIC.grade`): contraste levemente alto, saturação reduzida, granulação
animada e vinheta em todo o vídeo (`FilmLook`); visual de CCTV (`CctvLook`) monocromático
esverdeado, linhas de varredura, ruído e barra rolante, sem carimbo de data/hora.

## Escala e cenários (`STAGE`)

Unidades em metros: pessoa 1,78 m, criatura com 9,5 m de comprimento.
Cenários procedurais em `src/cinematic/sets/`:

- `Corridor`: baias de 4 m com pilares, fluorescentes, giroflex, tubulações, portas
  laterais arrombáveis, celas com anomalias e lâmpadas que estouram.
- `BlastDoor`: comporta de emergência que desce do teto e amassa com impactos.
- `Chamber`: câmara de contenção com tanque de ácido (nível animável), vidro que estilhaça,
  passarela, consoles com monitores e estado destruído.
- `SecurityOffice`: sala de segurança com parede de 9 monitores.

## SCP-682 (`src/cinematic/creature/Scp682.tsx`)

Réptil quadrúpede enorme e esquelético, crânio de crocodilo, ossos expostos (vértebras,
costelas), pele escura cicatrizada e corroída, olhos vermelhos com pupila em fenda.
O modelo é único e parametrizado; as cenas só mudam a pose e o estado:

| Prop                                                         | Uso                                                               |
| ------------------------------------------------------------ | ----------------------------------------------------------------- |
| `crouch`, `headLift`, `headPitch`, `headYaw`, `jaw`, `smile` | pose e expressão (`smile` = sorriso para a câmera)                |
| `walk`, `travel`                                             | ciclo de passada (pés plantados, cinemática inversa)              |
| `plates`                                                     | 0 → 1: placas ósseas crescendo; depois do ato 3 fica sempre em 1  |
| `wounds`, `hits`                                             | ferimentos que regeneram; tiros na carne ou ricochete na armadura |
| `wet`, `dripping`, `eyeGlow`, `eyeLight`                     | ácido escorrendo e brilho dos olhos                               |

Corpo **completo e sólido**: malha do tronco com normais para fora (sem faces invertidas),
patas com quadril, joelho, tornozelo, pé e dedos ligados ao corpo, cauda e pescoço
contínuos. Tudo o que fica sobre a pele (costelas, vértebras, placas ósseas, saliências
da bacia e da escápula, marcas de tiro) é posicionado no ponto exato da superfície
(`FlatTube.ringPoint`): nada flutua acima da pele nem afunda dentro dela.

Até o estouro do vidro, a criatura fica inteira dentro do tanque (não atravessa vidro,
parede do fundo nem montantes); o rombo derruba montante, viga e consoles do caminho.

Revisão do modelo: composições `SCP682-ModelSheet` e `SCP682-CastSheet` (pasta Cinematic).

## Personagens (`src/cinematic/people/`)

Humanos low-poly realistas (proporções adultas, rosto com olhos, pálpebras, sobrancelhas
e boca que reagem ao medo; nada de cartum):

- **Narrador** (`narrator`): uniforme cinza-azulado da Fundação, colete com rádio e crachá.
- **Daruoxx** (`daruoxx`): pesquisador de jaleco claro, óculos, luvas e crachá.
- **Segurança** (`guard`): preto, capacete com viseira, fuzil (clarão de disparo) e lanterna.

Poses em `poses.ts` (andar, correr, digitar, apontar, gritar, apertar botão, deslizar,
sentar encostado, alcançar) misturáveis com `mixPose`.

Contato com o mundo:

- `groundPose` ergue o corpo quando alguma parte desceria abaixo do chão: ninguém afunda.
- Mãos encostam de verdade no que usam. As poses são calibradas com `humanLandmarks`
  (pontas e palmas das mãos, empunhadura, guarda-mão e boca do fuzil):
  `seatedTyping(t, "console")` com as mãos no tampo inclinado do console,
  `seatedTyping(t, "desk")` com os antebraços sobre a mesa do escritório, o tablet seguro
  pelas bordas, o punho que chega ao vidro de proteção no instante da quebra e o fuzil
  com a coronha no ombro e as duas mãos na arma.
- Ninguém atravessa móveis, portas ou destroços: personagens a pelo menos 0,5 m dos
  consoles derrubados.

## Estrutura de uma produção

```
src/compositions/Scp682/
  cues.json        folha de sincronismo (segundos): planos [id, início, fim] e eventos
  Scp682Film.tsx   uma <Sequence> por plano + acabamento + áudio
  shots/ActN.tsx   planos (cada um com seu cenário, câmera e personagens)
  shots/common.tsx estados contínuos (nível do ácido, alarme, criatura no tanque)
scripts/sound/scp682_sound_design.py   trilha de efeitos e ambiente a partir do cues.json
public/productions/scp-682/            narracao.mp3 (original) e efeitos.mp3 (gerado)
```

`cues.json` é a fonte única de tempo para a imagem **e** para o som: ao ajustar um evento
(ex.: um impacto), rode de novo a trilha de efeitos.

## Colisões e controle de qualidade

- Todo objeto se apoia em algo. Os destroços da câmara (`CHAMBER_DEBRIS`, regras em
  `STAGE.chamber.debris`) são sorteados de forma determinística fora das áreas livres
  (caminho dos personagens, consoles, cadeira, montantes) e assentados pelo canto mais
  baixo, levemente inclinados.
- Revise cada plano também de fora do enquadramento com a composição `SCP682-Inspect`
  (câmera livre: `shot`, `at`, `position`, `target`). Interseções se corrigem na cena,
  nunca escondendo com ângulo de câmera.
- Correções localizadas não exigem renderizar o filme inteiro: compare quadros do plano
  com o vídeo anterior e renderize só os intervalos que mudaram (`--frames=a-b`),
  emendando com os quadros mantidos numa única codificação final.

## Áudio

Prioridade: **narração > efeitos > ambiente/trilha**.

- A narração entra **intacta**: arquivo original, sem cortes, sem processamento, sem
  mudança de velocidade, com ganho final 1,0 em L e R. (O upmix mono → estéreo do Remotion
  aplica −3 dB; `volume={Math.SQRT2}` compensa exatamente. Conferido no render: ganho 1,000.)
- Os efeitos são uma trilha única (`efeitos.mp3`), sintetizada de forma procedural e
  determinística, **contínua do início ao fim**: ventilação, zumbido de fluorescentes,
  drones graves, ecos de corredor, ácido borbulhando, alarme, tiros, impactos, ricochetes,
  passos, portas, rugidos, respiração, regeneração, ossos estalando, rádio, monitores,
  batimentos e golpes graves.
- Camadas contínuas sob a fala (nunca silenciadas): ventilação, zumbido, drones, rangidos
  e batidas metálicas esparsas, gemidos da estrutura, estática de rádio, bombas e válvulas
  conforme o cenário. Nos trechos calmos a ambientação sobe cerca de 3 dB.
- Mixagem automática (no script), em dois grupos: **camas** (ambiente + trilha) e
  **pontuais** (efeitos + reverberação):
  - recorte fixo das camas na faixa da fala (`BED_SPEECH_CARVE_DB`, 250 Hz–4,5 kHz);
  - ducking multibanda guiado pela voz (antecipação 30 ms, ataque 20 ms, liberação
    600 ms): recuo base pequeno + correção extra só quando a inteligibilidade exige,
    com limite por grupo (`MAX_DUCK_DB`), para os efeitos continuarem audíveis;
  - proteção de fala: na faixa de fala a voz fica `SPEECH_SNR_DB` acima dos efeitos;
  - teto relativo à voz: enquanto há fala, o volume percebido (filtro K da BS.1770,
    janelas de 400 ms) dos efeitos fica pelo menos `VOICE_LEAD_LU` abaixo da narração;
  - limitador só nos efeitos: narração + efeitos ≤ −0,5 dBFS.
- O script imprime as métricas (SNR de fala, diferença efeitos × voz em LU, picos, nível
  mínimo da trilha, nível sob a voz × nas pausas); confira-as depois de qualquer mudança.
  Referência atual: efeitos ~9 LU abaixo da voz (mediana), trilha nunca em silêncio.

## Comandos

```bash
pip install -r scripts/sound/requirements.txt   # numpy, scipy (uma vez)
npm run sfx:scp682      # gera public/productions/scp-682/efeitos.mp3
npm run still:scp682    # um quadro de conferência em out/scp-682/
npm run render:scp682   # vídeo final em out/scp-682/scp-682.mp4
```

O render usa WebGL por software (`--gl=swangle`), que funciona sem GPU; com GPU, troque por
`--gl=angle` para acelerar. Sem acesso a `remotion.media`, acrescente
`--browser-executable=/caminho/para/chrome`.

## Proibido

Legendas, transcrições, frases da narração na tela, títulos, textos explicativos,
chamadas de inscrição, alterar a narração, trechos longos sem efeitos, efeitos só nas
pausas, música alta, cenas estáticas ou repetitivas, recriar personagens de outras obras.
