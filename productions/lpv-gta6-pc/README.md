# LPV · GTA 6 no PC

Documentário curto vertical (1080×1920, 9:16, 30 fps, H.264) sobre a corrida da
comunidade para rodar no PC a versão de Xbox Series de GTA 6 que vazou em
20/11/2026, e sobre a onda de avisos DMCA da Take-Two no GitHub.

## Entregas

| Item | Arquivo |
|---|---|
| Roteiro completo (cenas, tempos reais, o que aparece na tela, fontes) | [`ROTEIRO.md`](ROTEIRO.md) |
| Texto exibido, frase a frase, conferido com a locução | [`narracao_elevenlabs.json`](narracao_elevenlabs.json) |
| Narração (ElevenLabs, voz Victor Pinho, arquivo original sem alteração, 188,29 s) | [`public/productions/lpv-gta6-pc/narracao_elevenlabs.mp3`](../../public/productions/lpv-gta6-pc/narracao_elevenlabs.mp3) |
| Áudio final (narração + trilha + efeitos, 48 kHz estéreo, −16 LUFS) | [`public/productions/lpv-gta6-pc/mixagem.wav`](../../public/productions/lpv-gta6-pc/mixagem.wav) |
| Vídeo final | [`render/lpv-gta6-pc.mp4`](render/lpv-gta6-pc.mp4) |
| Tempos de cada cena, frase e palavra | [`tempos.json`](tempos.json) |

Composição Remotion: `LPV-GTA6-PC` (pasta **LPV** no Studio), código em
`src/compositions/Gta6Pc/`.

## Como foi feito

1. **Pesquisa.** Fatos do material do projeto (branch `teste-visual/gta6-port-pc`) e
   conferência direta dos 22 avisos DMCA sobre GTA VI em
   [github/dmca](https://github.com/github/dmca) (24/11, 01/12 e 03/12/2026).
   Trechos citados na tela são literais.
2. **Narração.** Locução gerada pelo canal no ElevenLabs (voz Victor Pinho,
   pt-BR), usada inteira: nada cortado, acelerado ou desacelerado. O vídeo dura
   exatamente o arquivo (188,29 s → 5.649 quadros a 30 fps).
   - `ferramentas/alinhar_narracao.py`: transcreve o áudio (Parakeet TDT v3,
     local) e alinha letra a letra com o texto exibido; frases com palavras mal
     reconhecidas são transcritas de novo sozinhas. 99,4% das letras casaram;
     só "6" (falado "seis") e um "o" têm tempo interpolado. Início e fim de cada
     frase encaixam nas pausas reais do áudio.
   - Diferenças da locução em relação ao roteiro anterior, seguidas na tela:
     abertura nova ("GTA 6 no PC. A corrida contra a Rockstar.", com cena
     própria), "já existiu o Leonida", "rodar GTA 6 no computador", "para o Windows".
   - A versão anterior (voz local Kokoro, `roteiro.json`, `gerar_narracao.py`,
     `masterizar_narracao.py`, `auditar_narracao.py`) fica no histórico do git;
     o arquivo de áudio dela foi removido.
3. **Edição.** Cada cena e cada deixa visual é presa a uma palavra falada
   (`at("d2", "3.007")`), nunca a um tempo fixo. Textos na faixa da frase falada
   saem da própria narração (blocos de até 3 palavras, palavras-chave sublinhadas).
4. **Trilha e efeitos.** `ferramentas/gerar_trilha.py` sintetiza tudo (sem
   amostras de terceiros): pads, baixo, arpejos, bateria, drone, impactos,
   whooshes, glitches, carimbos, digitação e bipes, cada efeito numa palavra.
   A trilha abaixa 7,5 dB enquanto a voz fala (envelope da narração). A voz só
   recebe ganho (+12,3 dB); o limitador final age em 0,5% do tempo acima de 3 dB.
   Mix final: −16 LUFS integrado, pico −1,2 dBTP, voz 14,4 dB acima da trilha.

## Fontes

Avisos DMCA da Take-Two (github.com/github/dmca/blob/master/…):

| Uso no vídeo | Aviso |
|---|---|
| Vazamento de 20/11, Leonida aberto no dia seguinte, rede de 3.007 repositórios | `2026/11/2026-11-24-take-two.md` |
| VIctory: "An attempt at running GTA VI on PC", "an unauthorized, functioning PC build", forks VIctory-AMD e VIctory-Linux, rede de 2,7 mil | `2026/12/2026-12-01-take-two-6.md` |
| VIctory-NVIDIA | `2026/12/2026-12-01-take-two-2.md` |
| Fork para Mac: mundo, luz do sol, sombras e saves; 2–5 fps no M4 Pro; Wine + D3DMetal | `2026/12/2026-12-01-take-two-10.md` |
| Xbox2Windows: "Full-game startup is unverified." | `2026/12/2026-12-03-take-two-5.md` |
| mandy: "A continuation of Leonida" | `2026/12/2026-12-03-take-two-4.md` |
| kelvaroq: motor do VIctory e victory-fork (loader, serviços de runtime, Direct3D 12, recompilador de shaders) | `2026/12/2026-12-03-take-two.md` |
| flamingo: recompilador de shaders RDNA2 para D3D12 | `2026/12/2026-12-03-take-two-10.md` |
| Demais nomes das listas de 01/12 e 03/12 | os outros 15 avisos dessas datas |

Totais: 22 avisos ligados a GTA VI (1 em 24/11, 11 em 01/12, 10 em 03/12); as
redes somam 13.892 repositórios ("mais de 13 mil"). Um dos avisos de 01/12 é
sobre um remake de minijogo, não um port. A página de `Marvisak/VIctory`
respondia HTTP 451 em 04/12/2026 (captura em `public/productions/lpv-gta6-pc/capturas/`).

Imprensa e comunicados (mostrados na tela como reportagem, com a ressalva):

- Adiamentos (outono de 2025 → 26/05/2026 → 19/11/2026) e lançamento só em
  PS5 e Xbox Series: comunicados da Rockstar Games.
- Vazamento de setembro de 2022 (cerca de 90 vídeos de uma versão inicial),
  invasão confirmada pela Rockstar, hacker ligado ao Lapsus$ julgado no Reino Unido.
- Cyberleek: citado por reportagens (Notebookcheck, KeenGamer, GBAtemp), sem
  confirmação oficial e sem relação comprovada com o ataque de 2022.
- PC no 1º trimestre de 2027: GamesBeat (13/10/2026), quatro fontes anônimas;
  a Rockstar não confirmou.
- Texturas faltando e áudio quebrado: relatos da comunidade, sem teste independente.

## Reproduzir

```bash
# 1. tempos de cada palavra no áudio fornecido (venv com sherpa-onnx, numpy; ffmpeg)
python -I productions/lpv-gta6-pc/ferramentas/alinhar_narracao.py public/productions/lpv-gta6-pc/narracao_elevenlabs.mp3 productions/lpv-gta6-pc/narracao_elevenlabs.json MODELO_PARAKEET productions/lpv-gta6-pc/tempos.json
cp productions/lpv-gta6-pc/tempos.json src/compositions/Gta6Pc/tempos.json

# 2. trilha, efeitos e mixagem (numpy, scipy, soundfile, ffmpeg)
python -I productions/lpv-gta6-pc/ferramentas/gerar_trilha.py productions/lpv-gta6-pc/tempos.json public/productions/lpv-gta6-pc/narracao_elevenlabs.mp3 public/productions/lpv-gta6-pc/mixagem.wav

# 3. vídeo (render do Remotion)
npx remotion render LPV-GTA6-PC out/lpv-gta6-pc.mp4 --codec=h264 --crf=18 --jpeg-quality=92 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p

# 4. cor BT.709 em faixa de TV (o render sai em yuvj420p BT.601 faixa cheia; o áudio é copiado)
ffmpeg -i out/lpv-gta6-pc.mp4 -vf "zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart productions/lpv-gta6-pc/render/lpv-gta6-pc.mp4
```

`src/compositions/Gta6Pc/voz.json` (nível da voz por quadro, usado na boca do
robô) sai da narração masterizada:

```bash
python -I productions/lpv-gta6-pc/ferramentas/gerar_voz_quadros.py public/productions/lpv-gta6-pc/narracao_elevenlabs.mp3 src/compositions/Gta6Pc/voz.json
```

## Limitações

- Sem imagens oficiais do jogo, logotipos ou matérias capturadas: o mapa de
  Leonida é uma silhueta genérica, a cidade e os consoles são ilustrações
  próprias, e o código e a "build" mostrados são marcados como ilustração.
- Nenhum link ou instrução para obter arquivos vazados.
