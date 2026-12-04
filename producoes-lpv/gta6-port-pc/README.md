# LPV · GTA 6 no PC: o que existe de verdade (vídeo completo)

Produção isolada na branch `teste-visual/gta6-port-pc`. Não altera `src/Root.tsx`, o teaser (v1) nem a v2.

- Composição: `LPV-GTA6-PC-Completo` (entrada própria: `src/lpv-docs/gta6-port-pc/index.ts`)
- Formato: 1080×1920, 30 fps. A duração segue a narração natural (`src/lpv-docs/gta6-port-pc/tempos.json`).
- Saída final: `producoes-lpv/gta6-port-pc/render/lpv_gta6-port-pc_completo.mp4`
- Roteiro aprovado: `ROTEIRO.md`

## Narração

Toda a narração deste vídeo é gerada pelo usuário no **ElevenLabs**, uma tomada por cena. Os textos estão em `NARRACAO_ELEVENLABS.md` e em `narracao.json`.
Os áudios vão para `public/lpv-docs/gta6-port-pc/narracao/<id>.wav` (ou `.mp3`).
As tomadas antigas do Gemini TTS foram descartadas e não fazem parte desta versão.
`gerar_narracao.py` e `revisar_narracao.py` (Gemini) não são usados neste vídeo.

Nada é acelerado ou cortado: cada cena dura a sua tomada (+0,45 s antes, +0,75 s depois).
Enquanto uma cena não tem áudio, sua duração é estimada e ela fica marcada como provisória (sem voz).

## Como reproduzir

```bash
PY=<python com numpy, soundfile>
# 1) medir as tomadas do ElevenLabs (só lê os arquivos)
$PY -I producoes-lpv/gta6-port-pc/ferramentas/medir_narracao.py producoes-lpv/gta6-port-pc/narracao.json public/lpv-docs/gta6-port-pc/narracao src/lpv-docs/gta6-port-pc/tempos.json
# 2) trilha com ducking nas frases reais
$PY -I producoes-lpv/gta6-port-pc/ferramentas/gerar_trilha.py src/lpv-docs/gta6-port-pc/tempos.json /tmp/trilha.wav
ffmpeg -i /tmp/trilha.wav -c:a libmp3lame -b:a 192k public/lpv-docs/gta6-port-pc/trilha.mp3
# capturas (já geradas)
node producoes-lpv/gta6-port-pc/ferramentas/capturar.js producoes-lpv/gta6-port-pc/capturas.config.json public/lpv-docs/gta6-port-pc/capturas src/lpv-docs/gta6-port-pc/capturas.json
# 3) render
npx remotion render src/lpv-docs/gta6-port-pc/index.ts LPV-GTA6-PC-Completo producoes-lpv/gta6-port-pc/render/lpv_gta6-port-pc_completo.mp4 --codec=h264 --crf=18 --audio-codec=aac
```

## Fontes

**Primárias (capturadas e exibidas no vídeo):** avisos DMCA da Take-Two em `github.com/github/dmca`.

| Uso no vídeo | Aviso |
|---|---|
| Vazamento em 20/11, Leonida "no dia seguinte", rede de 3.007 repositórios | 2026/11/2026-11-24-take-two.md |
| VIctory: "functioning PC build", "Xbox and PlayStation 5 builds", commit, rede de 2,7k, forks | 2026/12/2026-12-01-take-two-6.md |
| VIctory-macOS: "2–5 fps on an M4 Pro" (alegação do projeto) | 2026/12/2026-12-01-take-two-10.md |
| VIctory-NVIDIA | 2026/12/2026-12-01-take-two-2.md |
| AnyXboxX: "uma build… 1.0.2.1" | 2026/12/2026-12-01-take-two-3.md |
| ScarlettPort | 2026/12/2026-12-01-take-two-9.md |
| Xbox2Windows: "Full-game startup is unverified" | 2026/12/2026-12-03-take-two-5.md |
| kelvaroq: loader, runtime, Direct3D 12, recompilador de shaders | 2026/12/2026-12-03-take-two.md |

Totais: 22 avisos ligados a GTA VI entre 24/11 e 03/12/2026, com redes que somam ≈13.890 repositórios.
Um desses avisos é sobre um remake do minijogo de fliperama, não um port.
Status das páginas (HTTP 451 = removido por DMCA) checado em 04/12/2026.

**Jornalismo (indicado na tela como "segundo"/"alegação"/"não confirmado"; manchetes reproduzidas como texto):**
- Lançamento em 19/11/2026 para PS5 e Xbox Series: Kotaku, VGC, IBTimes.
- Strauss Zelnick à Bloomberg (04/05/2026), via gHacks e PC Gamer.
- Cyberleek e ~209 GB: Notebookcheck, KeenGamer, GBAtemp.
- Falso cliente para PC com malware: Bitdefender (20/11/2026).
- "66 FPS em 4K com DLSS": TweakTown, sobre um projeto não lançado e sem teste independente.
- PC no 1º trimestre de 2027: GamesBeat (13/10/2026), com 4 fontes anônimas; a Rockstar não confirmou.
- Emulação de PS5: Wccftech.

## Limitações

- A rede desta produção bloqueia rockstargames.com, os sites de notícias, YouTube e Wikipedia.
  - Por isso não há imagens do jogo nem capturas de matérias.
  - Manchetes aparecem só como texto, com o rótulo "título reproduzido em texto · página do veículo não capturada".
- Páginas do GitHub foram capturadas sem estilos (os assets de github.githubassets.com estão bloqueados).
- Nenhum número de FPS é apresentado como fato.
