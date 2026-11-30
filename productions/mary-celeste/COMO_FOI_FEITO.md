# Como esta produção foi feita

Episódio: **O mistério do Mary Celeste** · 1080×1920 · 30 FPS · ~64 s · MP4 com áudio.

## 1. Pesquisa e roteiro

- Assunto escolhido: o navio Mary Celeste (1872). É um mistério real e bem documentado, com ações
  visuais claras (navio à deriva, abordagem, cabine intacta, bote sumido, encalhe em 1885).
- Fatos cruzados em várias fontes: ver `FONTES.md`. Roteiro e decupagem: `ROTEIRO.md`.
- O texto narrado fica em um só lugar: `narracao.json`.

## 2. Narração (voz real, pt-BR)

- Motor: **Kokoro TTS v1.0** (modelo neural ONNX, roda localmente na CPU, licença Apache-2.0),
  voz masculina `pm_alex`, idioma `pt-br`, velocidade 1,13.
- Modelos usados: `modelos/kokoro/kokoro-v1.0.onnx` e `modelos/kokoro/voices-v1.0.bin`
  (fora do Git). Download:
  - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
- Dependências Python: `pip install kokoro-onnx soundfile`.
- Comando: `python3 productions/mary-celeste/tools/gerar_narracao.py modelos/kokoro`
  - Gera cada frase separadamente, remove o silêncio das pontas, junta tudo com pausas naturais
    (maiores após ponto final) e grava `public/productions/mary-celeste/narracao.wav`.
  - Grava `timing.json` com o início e o fim **reais** de cada frase. As cenas, as legendas e os
    efeitos sonoros usam esses tempos, então a sincronia não depende de estimativa.
- Verificação: a narração e a mixagem final foram transcritas com Whisper (small, via sherpa-onnx)
  para confirmar que a fala fica inteligível. Alguns termos foram reescritos depois do primeiro
  teste: "Treze anos depois" virou "Em 1885" e "sumido" virou "desaparecido".

## 3. Trilha e efeitos sonoros

- `tools/gerar_audio.py` sintetiza tudo (numpy + scipy, `pip install scipy`):
  - **Trilha:** pads de cordas em ré menor que mudam por seção (mistério → porto → tensão →
    flashback → impacto → desfecho), drone grave, pulso tipo batimento cardíaco na investigação,
    motivo de sino e um riser antes do impacto.
  - **Efeitos:** mar, vento, rangidos do casco, porta, barris rolando, gaivotas, velas,
    remadas, passos no convés, estojo abrindo, metal da bomba, trovão, impacto no recife
    (estrondo, madeira estalando, respingo), whooshes de transição e "boom" nos títulos. Os
    tempos vêm de `timing.json` e dos mesmos deslocamentos em frames usados nas cenas.
  - **Mixagem:** a trilha e os efeitos descem automaticamente sob a voz (ducking com antecipação
    de 0,15 s e retenção de 0,7 s, para o fundo não voltar a subir em cima das últimas sílabas).
    Medido nos trechos falados: voz ≈ −22,5 dBFS, trilha ≈ −37,7 dBFS, efeitos ≈ −32,4 dBFS.
  - **Verificação da mixagem:** a faixa final foi transcrita com Whisper, segmento a segmento. O
    texto reconhecido coincide com o roteiro; as únicas diferenças são grafias de nomes próprios
    ("Mary Celeste" → "mar e celeste", "Haiti" → "Aití") e "sextante" → "cestante", que também
    aparecem na transcrição da voz sem trilha.
- Saídas: `trilha.wav`, `efeitos.wav` (stems) e `mix.wav` (usado no vídeo).

## 4. Animação 3D

- Remotion monta e renderiza. O 3D usa **Three.js** via `@react-three/fiber` e `@remotion/three`
  (dependências instaladas para esta direção; sem elas não há renderização 3D).
- Tudo é modelado em código, em estilo low-poly com flat shading (`src/documentary/models/`):
  - bergantim de dois mastros com casco por seções, convés, velas que enchem, batem ao vento,
    rasgam e se abrem, cordame, casaria com porta articulada, escotilha, bote, bomba, leme;
  - personagens articulados (coluna, cabeça, ombros, cotovelos, quadris, joelhos) com poses de
    caminhar, correr, remar, escalar, apontar, acenar, puxar cabo, empurrar barril, agachar,
    sentar e de alarme. Os passos acompanham a distância percorrida, para os pés não deslizarem;
  - cenários: porto de Nova York, cabine do capitão, porão alagado, recife e ilha no Haiti, mar
    com ondas facetadas, bancos de neblina e respingos.
- Barcos flutuam conforme as ondas (arfagem e balanço calculados na mesma função do mar).
- Câmera em trajetórias spline, com teleobjetiva, grua, câmera na mão e tremor no impacto.
- Decupagem: `src/documentary/mary-celeste/shots.ts` (20 planos, cada um ancorado numa frase).

## 5. Montagem e render

```bash
npx remotion render mary-celeste out/mary-celeste/mary-celeste_<data>.mp4 --gl=swangle --crf=18
```

(`--gl=angle` em máquinas com GPU é bem mais rápido.) Este episódio foi renderizado em CPU
(SwiftShader), em cerca de 20 minutos.

## 6. Pós-produção: troca da voz pela narração do ElevenLabs

- Fonte: `audio_fonte/narracao_elevenlabs.mp3` (70,1 s, mesmo texto do roteiro, conferido por transcrição).
- Sem renderizar de novo cenas ou legendas: as legendas estão gravadas na imagem, nos tempos da
  voz anterior. Por isso, cada frase da nova voz foi **encaixada no tempo da sua legenda**:
  começa até 0,15 s antes dela; se não couber, as pausas internas são encurtadas; só então é
  acelerada com rubberband, que não muda o tom. Resultado: 10 frases sem aceleração ou com até 3%,
  3 frases entre 5% e 7%, 4 frases entre 11% e 17%. Detalhes por frase em
  `public/productions/mary-celeste/narracao_elevenlabs_alinhamento.json`.
- Trilha e efeitos: os mesmos stems (`trilha.wav`, `efeitos.wav`), com o mesmo ducking.
  Medido na fala: voz ≈ −21,7 dBFS, trilha ≈ −37,7 dBFS, efeitos ≈ −32,4 dBFS.
- A imagem é copiada sem recodificar (stream H.264 idêntico ao do render original); só o
  áudio é substituído.
- Comando:
  `python3 productions/mary-celeste/tools/pos_producao_voz.py out/mary-celeste/mary-celeste_20261130-103825.mp4 out/mary-celeste/<saida>.mp4`
