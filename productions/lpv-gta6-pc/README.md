# LPV · GTA 6 no PC

Documentário curto vertical (1080×1920, 9:16, 30 fps, H.264) sobre a corrida da
comunidade para rodar no PC a versão de Xbox Series de GTA 6 que vazou em
20/11/2026, e sobre a onda de avisos DMCA da Take-Two no GitHub.

## Entregas

| Item | Arquivo |
|---|---|
| Roteiro completo (cenas, tempos reais, o que aparece na tela, fontes) | [`ROTEIRO.md`](ROTEIRO.md) |
| Roteiro para a voz (texto exibido + pronúncia, velocidade, tom e pausas) | [`roteiro.json`](roteiro.json) |
| Narração (pt-BR, 48 kHz mono, −16 LUFS) | [`public/productions/lpv-gta6-pc/narracao.wav`](../../public/productions/lpv-gta6-pc/narracao.wav) |
| Áudio final (narração + trilha + efeitos, 48 kHz estéreo, −14 LUFS) | [`public/productions/lpv-gta6-pc/mixagem.wav`](../../public/productions/lpv-gta6-pc/mixagem.wav) |
| Vídeo final | [`render/lpv-gta6-pc.mp4`](render/lpv-gta6-pc.mp4) |
| Tempos de cada cena, frase e palavra | [`tempos.json`](tempos.json) |
| Auditoria da pronúncia (transcrição automática × roteiro) | [`auditoria_narracao.json`](auditoria_narracao.json) |

Composição Remotion: `LPV-GTA6-PC` (pasta **LPV** no Studio), código em
`src/compositions/Gta6Pc/`.

## Como foi feito

1. **Pesquisa.** Fatos do material do projeto (branch `teste-visual/gta6-port-pc`) e
   conferência direta dos 22 avisos DMCA sobre GTA VI em
   [github/dmca](https://github.com/github/dmca) (24/11, 01/12 e 03/12/2026).
   Trechos citados na tela são literais.
2. **Narração.** Não há chave de ElevenLabs ou Gemini configurada neste ambiente,
   então a voz foi gerada localmente com **Kokoro v1.0** (ONNX, Apache-2.0),
   voz masculina `pm_alex`, idioma `pt-br` (português do Brasil), com conversão
   de texto em fonemas própria no padrão usado no treino do modelo. A
   interpretação muda por cena (velocidade, pausas, pontuação e tom em
   semitons): curiosa no gancho, intensa nas revelações, clara na parte técnica,
   tensa nas remoções e animada no final.
   - `ferramentas/gerar_narracao.py`: síntese frase a frase e tempo exato de cada
     palavra (duração prevista de cada fonema pelo próprio modelo).
   - `ferramentas/auditar_narracao.py`: transcreve cada frase (Parakeet TDT v3)
     e compara com o roteiro. Erro médio de palavras: 3,8%; as palavras que a
     transcrição confundia foram reescritas foneticamente até soarem certas.
   - `ferramentas/masterizar_narracao.py`: EQ, de-esser, compressão e
     normalização em duas passagens (−16 LUFS, pico −1,5 dBTP).
3. **Edição.** Cada cena e cada deixa visual é presa a uma palavra falada
   (`at("d2", "3.007")`), nunca a um tempo fixo. Textos na faixa da frase falada
   saem da própria narração (blocos de até 3 palavras, palavras-chave sublinhadas).
4. **Trilha e efeitos.** `ferramentas/gerar_trilha.py` sintetiza tudo (sem
   amostras de terceiros): pads, baixo, arpejos, bateria, drone, impactos,
   whooshes, glitches, carimbos, digitação e bipes, cada efeito numa palavra.
   A trilha abaixa 7,5 dB enquanto a voz fala (envelope da narração). Mix final:
   −14 LUFS integrado, pico −1,4 dBTP, voz 14,5 dB acima da trilha durante a fala.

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
# 1. narração (venv com kokoro-onnx, onnx, onnxruntime, phonemizer, soundfile, scipy)
python -I productions/lpv-gta6-pc/ferramentas/gerar_narracao.py productions/lpv-gta6-pc/roteiro.json MODELOS /tmp/narracao_bruta.wav productions/lpv-gta6-pc/tempos.json
python -I productions/lpv-gta6-pc/ferramentas/masterizar_narracao.py /tmp/narracao_bruta.wav public/productions/lpv-gta6-pc/narracao.wav
cp productions/lpv-gta6-pc/tempos.json src/compositions/Gta6Pc/tempos.json

# 2. trilha, efeitos e mixagem (numpy, scipy, soundfile, ffmpeg)
python -I productions/lpv-gta6-pc/ferramentas/gerar_trilha.py productions/lpv-gta6-pc/tempos.json public/productions/lpv-gta6-pc/narracao.wav public/productions/lpv-gta6-pc/mixagem.wav

# 3. vídeo (render do Remotion)
npx remotion render LPV-GTA6-PC out/lpv-gta6-pc.mp4 --codec=h264 --crf=18 --jpeg-quality=92 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p

# 4. cor BT.709 em faixa de TV (o render sai em yuvj420p BT.601 faixa cheia; o áudio é copiado)
ffmpeg -i out/lpv-gta6-pc.mp4 -vf "zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart productions/lpv-gta6-pc/render/lpv-gta6-pc.mp4
```

`src/compositions/Gta6Pc/voz.json` (nível da voz por quadro, usado na boca do
robô) sai da narração masterizada:

```bash
python -I productions/lpv-gta6-pc/ferramentas/gerar_voz_quadros.py public/productions/lpv-gta6-pc/narracao.wav src/compositions/Gta6Pc/voz.json
```

## Limitações

- Voz sintética local (Kokoro), não ElevenLabs/Gemini: não havia chave de API
  nem acesso de rede a esses serviços neste ambiente.
- Sem imagens oficiais do jogo, logotipos ou matérias capturadas: o mapa de
  Leonida é uma silhueta genérica, a cidade e os consoles são ilustrações
  próprias, e o código e a "build" mostrados são marcados como ilustração.
- Nenhum link ou instrução para obter arquivos vazados.
