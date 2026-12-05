# LPV · Isaac, GTA VI e as músicas do Suno

Vídeo vertical (1080×1920, 9:16, 30 fps, H.264) sobre a polêmica das músicas
associadas ao Suno numa atualização de The Binding of Isaac: Repentance+ com uma
corrida temática inspirada em GTA: a atualização, a descoberta dos metadados, a
reação da comunidade, a declaração de Edmund McMillen, a remoção das faixas na
atualização para PC e a pergunta que continua sem resposta. Mesmo sistema visual
dos episódios [`lpv-gta6-pc`](../lpv-gta6-pc/README.md) e
[`lpv-gta6-portwatch`](../lpv-gta6-portwatch/README.md), com cenas próprias.

## Entregas

| Item | Arquivo |
|---|---|
| Roteiro (cenas, tempos reais, o que aparece na tela, regras editoriais) | [`ROTEIRO.md`](ROTEIRO.md) |
| Texto falado, frase a frase, por cena (transcrito do áudio) | [`narracao_elevenlabs.json`](narracao_elevenlabs.json) |
| Narração (ElevenLabs, voz Victor Pinho, arquivo original sem alteração, 123,72 s) | [`public/productions/lpv-isaac-suno/narracao_elevenlabs.mp3`](../../public/productions/lpv-isaac-suno/narracao_elevenlabs.mp3) |
| Áudio final (narração + trilha + efeitos, 48 kHz estéreo, −16 LUFS) | [`public/productions/lpv-isaac-suno/mixagem.wav`](../../public/productions/lpv-isaac-suno/mixagem.wav) |
| Vídeo final | [`render/lpv-isaac-suno.mp4`](render/lpv-isaac-suno.mp4) |
| Tempos de cada cena, frase e palavra | [`tempos.json`](tempos.json) |
| Plano de trilha e efeitos deste episódio | [`ferramentas/plano_trilha.py`](ferramentas/plano_trilha.py) |

Composição Remotion: `LPV-Isaac-Suno` (pasta **LPV** no Studio), código em
`src/compositions/IsaacSuno/` (reaproveita o kit de `Gta6Pc` e peças do `Gta6PortWatch`;
peças novas em `parts.tsx`).

## Como foi feito

1. **Narração.** Arquivo do canal usado inteiro (123,72 s, −28,9 LUFS na origem):
   nada cortado, acelerado, desacelerado ou com pausas removidas. O vídeo dura o
   arquivo inteiro (3.712 quadros, abaixo do limite de 150 s); o fade só começa
   depois da última palavra (123,48 s).
2. **Texto e tempos.** Não havia roteiro em texto: a narração foi transcrita com o
   Parakeet TDT v3 (local) e revisada trecho a trecho; depois
   `../lpv-gta6-pc/ferramentas/alinhar_narracao.py` alinhou letra a letra.
   Nenhuma palavra ficou com tempo interpolado.
3. **Edição.** 8 cenas, uma por bloco da narração; toda deixa é presa a uma
   palavra falada (`at("m3", "Suno")`).
4. **Trilha e efeitos.** `../lpv-gta6-pc/ferramentas/gerar_trilha.py` com o plano
   `ferramentas/plano_trilha.py` (19 seções, 75 efeitos, tudo sintetizado). A voz
   só recebe ganho (+12,9 dB); a trilha abaixa sob a voz. Mix: −15,8 LUFS,
   pico −1,28 dBTP, voz 14,2 dB acima da trilha.

## Precisão

- A origem das faixas fica **sem resposta**: o vídeo não diz quem as colocou nem
  como chegaram ao jogo, e não sugere que McMillen ou algum compositor as incluiu.
- A corrida aparece como conteúdo temático do Isaac, inspirado em GTA, com a
  legenda “não é conteúdo oficial de GTA VI”.
- Sem números de avaliações, vendas, jogadores ou prejuízos (gráfico marcado
  “ilustração sem números”).
- Metadados, nomes de arquivos, página de loja, telas do jogo e mapa são
  ilustrações próprias rotuladas; nenhuma captura ou logotipo oficial.

## Reproduzir

```bash
python -I productions/lpv-gta6-pc/ferramentas/alinhar_narracao.py public/productions/lpv-isaac-suno/narracao_elevenlabs.mp3 productions/lpv-isaac-suno/narracao_elevenlabs.json MODELO_PARAKEET productions/lpv-isaac-suno/tempos.json
cp productions/lpv-isaac-suno/tempos.json src/compositions/IsaacSuno/tempos.json
python -I productions/lpv-gta6-pc/ferramentas/gerar_voz_quadros.py public/productions/lpv-isaac-suno/narracao_elevenlabs.mp3 src/compositions/IsaacSuno/voz.json --referencia -16
python -I productions/lpv-gta6-pc/ferramentas/gerar_trilha.py productions/lpv-isaac-suno/tempos.json public/productions/lpv-isaac-suno/narracao_elevenlabs.mp3 public/productions/lpv-isaac-suno/mixagem.wav --plano productions/lpv-isaac-suno/ferramentas/plano_trilha.py
npx remotion render LPV-Isaac-Suno out/lpv-isaac-suno.mp4 --codec=h264 --crf=18 --jpeg-quality=92 --audio-codec=aac --audio-bitrate=256k --pixel-format=yuv420p
ffmpeg -i out/lpv-isaac-suno.mp4 -vf "zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 18 -profile:v high -level 4.2 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart productions/lpv-isaac-suno/render/lpv-isaac-suno.mp4
```
