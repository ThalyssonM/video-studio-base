# TESTE VISUAL — abertura "GTA 6 no PC" (≈10 s, 1080×1920)

Teste da **nova direção de mini-documentário do LPV**. Não é o vídeo completo.
Não reutiliza a identidade antiga (robô, janelas creme, laranja, low poly 3D):
tokens próprios em `src/visual-tests/gta6-port-teaser/theme.ts` e `layout.ts`.

**Vídeos** (H.264 + AAC, 30 fps, 10,0 s):

- `render/teste-visual_gta6-port-pc.mp4` — v1, narração Kokoro (`pm_alex`).
- `render/teste-visual_gta6-port-pc_v2-voz.mp4` — v2, **mesma edição**, narração
  Gemini TTS voz **Sadaltager** (aprovada; voz padrão do LPV para vídeos informativos).

## Roteiro (narração)

| Tempo | Fala | Imagem |
| --- | --- | --- |
| 0–2,3 s | "GTA 6 já está rodando no PC." | Manchete + carimbo "NÃO OFICIAL" sobre o aviso DMCA real (desfocado) |
| 2,3–5,6 s | "Uma versão vazada do Xbox foi recompilada por fãs," | Captura real do aviso DMCA com marca-texto nos trechos citados + tradução |
| 5,6–6,8 s | "e a Take-Two reagiu." | Três avisos DMCA reais em leque + contador 3.007 |
| 6,8–10 s | "Mas, por que ainda não existe um port completo?" | Pergunta + dados da pesquisa (FPS, texturas, áudio) |

## Imagens usadas (todas reais, sem edição além de recorte)

Capturas de tela feitas com Chromium (janela de 300 px CSS, densidade 3x) em
04/12/2026, das notificações DMCA públicas do repositório `github/dmca`, abertas
como texto puro. Coordenadas dos destaques medidas no navegador: `capturas.json`.

| Arquivo | Fonte |
| --- | --- |
| `public/visual-tests/gta6-port-teaser/capturas/dmca-leonida.png` | https://github.com/github/dmca/blob/master/2026/11/2026-11-24-take-two.md |
| `public/visual-tests/gta6-port-teaser/capturas/dmca-scarlettport.png` | https://github.com/github/dmca/blob/master/2026/12/2026-12-01-take-two-9.md |
| `public/visual-tests/gta6-port-teaser/capturas/dmca-kelvaroq.png` | https://github.com/github/dmca/blob/master/2026/12/2026-12-03-take-two.md |

Trechos destacados (texto exato dos avisos):

- "Leonida Is A Native PC Recompilation Of The Xbox Version Of Grand Theft Auto 6"
- "On November 20, 2026, stolen game files from an Xbox Series build of Grand Theft Auto VI were publicly distributed"
- "network of 3,007 repositories" / "network of 282 repositories" / "network of 141 repositories"

## Informações exibidas e de onde vêm

| Informação na tela | Fonte |
| --- | --- |
| Build de Xbox Series vazada em 20/11/2026 | Aviso DMCA de 24/11/2026 (acima) |
| Leonida: "recompilação nativa para PC da versão de Xbox" | Aviso DMCA de 24/11/2026 |
| 3.007 repositórios removidos em um só aviso | Nota do GitHub no aviso de 24/11/2026 |
| ScarlettPort (282) e kelvaroq (141) | Avisos de 01/12 e 03/12/2026 |
| ~12–30 FPS, texturas faltando, áudio quebrado | Relatório de pesquisa do LPV enviado na conversa (04/12/2026) |
| Sem versão oficial para PC (contexto) | Relatório de pesquisa; PC Gamer, "No GTA 6 PC release date announced" (resultado de busca) |

## Fontes que não puderam ser acessadas

A rede deste ambiente só permite GitHub e registros de pacotes. Bloqueados
(proxy recusou a conexão), por isso **nenhuma imagem do jogo foi usada**:

- rockstargames.com / media.rockstargames.com (imagens oficiais de GTA VI)
- dsogaming.com, gamerant.com, decrypt.co, dexerto.com, pcgamer.com, gamesradar.com
- youtube.com / i.ytimg.com, en.wikipedia.org / upload.wikimedia.org, web.archive.org
- O relatório `research/gta6-pc-port.md` não existe no repositório (nenhuma branch);
  foi usado o resumo da pesquisa colado na conversa.
- As páginas dos repositórios no github.com abrem sem estilo (github.githubassets.com
  bloqueado); por isso foram usadas as versões em texto puro dos avisos.
  Ex.: `github.com/ZigZagBoi1/ScarlettPort` responde 451 "Repository unavailable due to DMCA takedown".

Para o vídeo completo, liberar esses hosts na rede do ambiente permite baixar
imagens oficiais da Rockstar e capturas das matérias.

## Áudio

### v2 — voz Sadaltager (Gemini TTS)

- Modelo `gemini-2.5-flash-preview-tts` (Gemini Developer API, nível gratuito), voz
  `Sadaltager`, com instrução de narrador brasileiro de mini-documentário
  (`ferramentas/gerar_narracao_gemini.py`; a chave vai como segredo de rede no header
  `x-goog-api-key`, nunca no código). Vozes comparadas: Charon, Orus, Fenrir, Algenib,
  Sadaltager.
- Tomada original: `vozes/sadaltager_tomada-original.wav` (11,3 s).
- Ajuste aos 10 s (`ferramentas/montar_narracao_v2.py`): pausas entre frases reduzidas,
  pausa interna da frase 2 encurtada, aceleração uniforme de 8% com tom preservado
  (WSOLA). Frases em 0,10–2,55 / 2,74–5,64 / 5,84–7,08 / 7,28–9,69 s; cortes inalterados.
- Composição `TesteVisual-GTA6-Port-v2-voz` (mesmo componente; só muda a narração).

### v1 — Kokoro

- Narração: síntese de voz local Kokoro (modelo `kokoro-v1.0`, voz `pm_alex`, pt-BR),
  modelo baixado de github.com/thewh1teagle/kokoro-onnx (releases). Grafias fonéticas
  no texto ("Équis Box", "Teique Tu", "pórt") para a pronúncia.
- Trilha e efeitos: sintetizados do zero (`ferramentas/gerar_trilha.py`).
- Fontes tipográficas: Anton, Inter, JetBrains Mono (SIL OFL 1.1, pacotes @fontsource).

## Reproduzir

```bash
# Studio
npx remotion studio src/visual-tests/gta6-port-teaser/index.ts
# Render (neste ambiente, com o Chromium pré-instalado)
npx remotion render src/visual-tests/gta6-port-teaser/index.ts TesteVisual-GTA6-Port \
  visual-tests/gta6-port-teaser/render/teste-visual_gta6-port-pc.mp4 \
  --codec=h264 --crf=18 --audio-codec=aac \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# v2 (voz Sadaltager): mesma linha, com a composição TesteVisual-GTA6-Port-v2-voz
# e a saída render/teste-visual_gta6-port-pc_v2-voz.mp4
```

Ferramentas em `ferramentas/`: captura dos avisos (Playwright), recorte, narração
(`gerar_narracao.py <modelos> <saida> "<texto>" pm_alex 1.12`), masterização da voz e trilha.
