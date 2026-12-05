# LPV · GTA VI no PC: a corrida do PortWatch VI

Vídeo vertical (1080×1920, 9:16, 30 fps, H.264) sobre a corrida da comunidade
para rodar GTA VI no PC, o ranking comunitário PortWatch VI (Victory-xmem com
78,3%, Darner, ReVIctory, Arbor-mix), os projetos derrubados e a diferença entre
uma pontuação de testes e um port completo. Mesmo estilo, robô apresentador,
textos cinéticos, cartões e câmera do episódio [`lpv-gta6-pc`](../lpv-gta6-pc/README.md).

## Entregas

| Item | Arquivo |
|---|---|
| Roteiro (cenas, tempos reais, o que aparece na tela, regras editoriais) | [`ROTEIRO.md`](ROTEIRO.md) |
| Texto falado, frase a frase, por cena | [`narracao_elevenlabs.json`](narracao_elevenlabs.json) |
| Narração (ElevenLabs, voz Victor Pinho, arquivo original sem alteração, 190,59 s) | [`public/productions/lpv-gta6-portwatch/narracao_elevenlabs.mp3`](../../public/productions/lpv-gta6-portwatch/narracao_elevenlabs.mp3) |
| Áudio final (narração + trilha + efeitos, 48 kHz estéreo, −16 LUFS) | [`public/productions/lpv-gta6-portwatch/mixagem.wav`](../../public/productions/lpv-gta6-portwatch/mixagem.wav) |
| Vídeo final | [`render/lpv-gta6-portwatch.mp4`](render/lpv-gta6-portwatch.mp4) |
| Tempos de cada cena, frase e palavra | [`tempos.json`](tempos.json) |
| Plano de trilha e efeitos deste episódio | [`ferramentas/plano_trilha.py`](ferramentas/plano_trilha.py) |

Composição Remotion: `LPV-GTA6-PortWatch` (pasta **LPV** no Studio), código em
`src/compositions/Gta6PortWatch/` (reaproveita o kit visual de `Gta6Pc`).

## Como foi feito

1. **Narração.** Arquivo do canal usado inteiro: nada cortado, acelerado,
   desacelerado ou com pausas removidas. O vídeo começa com a fala e dura o
   arquivo inteiro (190,59 s → 5.718 quadros); o fade só começa depois da última
   palavra (190,38 s).
2. **Tempos.** `../lpv-gta6-pc/ferramentas/alinhar_narracao.py` transcreve
   (Parakeet TDT v3, local) e alinha letra a letra o texto com o áudio; só a
   palavra "VI," de r2 tem tempo interpolado.
3. **Edição.** Toda deixa visual é presa a uma palavra falada (`at("r2", "78,3%")`):
   cada projeto entra no placar quando é citado e a barra enche no número dito.
4. **Trilha e efeitos.** `../lpv-gta6-pc/ferramentas/gerar_trilha.py` com o plano
   `ferramentas/plano_trilha.py` (20 seções, 79 efeitos, tudo sintetizado). A voz
   só recebe ganho (+13,0 dB); trilha abaixa 7,5 dB sob a voz. Mix: −15,9 LUFS,
   pico −1,2 dBTP, voz 15 dB acima da trilha.

## Precisão

- 78,3% aparece sempre como **pontuação de um ranking comunitário**, com selo,
  legenda e rodapé "pontuação de testes e relatos da comunidade · não é a
  porcentagem do jogo pronto".
- Números e critérios só os da narração; nenhum benchmark, FPS ou gameplay.
- Projetos derrubados com nomes ocultados e marcados como ilustração.
- O final reforça "SEM VERSÃO OFICIAL PARA PC"; a troca de posições no último
  placar é marcada como ilustração.
- Sem imagens oficiais, logotipos, links ou instruções para obter arquivos vazados.

## Reproduzir

```bash
python -I productions/lpv-gta6-pc/ferramentas/alinhar_narracao.py public/productions/lpv-gta6-portwatch/narracao_elevenlabs.mp3 productions/lpv-gta6-portwatch/narracao_elevenlabs.json MODELO_PARAKEET productions/lpv-gta6-portwatch/tempos.json
cp productions/lpv-gta6-portwatch/tempos.json src/compositions/Gta6PortWatch/tempos.json
python -I productions/lpv-gta6-pc/ferramentas/gerar_voz_quadros.py public/productions/lpv-gta6-portwatch/narracao_elevenlabs.mp3 src/compositions/Gta6PortWatch/voz.json --referencia -16
python -I productions/lpv-gta6-pc/ferramentas/gerar_trilha.py productions/lpv-gta6-portwatch/tempos.json public/productions/lpv-gta6-portwatch/narracao_elevenlabs.mp3 public/productions/lpv-gta6-portwatch/mixagem.wav --plano productions/lpv-gta6-portwatch/ferramentas/plano_trilha.py
npx remotion render LPV-GTA6-PortWatch out/lpv-gta6-portwatch.mp4 --codec=h264 --crf=18 --jpeg-quality=92 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p
ffmpeg -i out/lpv-gta6-portwatch.mp4 -vf "zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart productions/lpv-gta6-portwatch/render/lpv-gta6-portwatch.mp4
```
