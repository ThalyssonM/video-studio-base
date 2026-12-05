# LPV · Dead by Daylight, TheBurntPeanut e o conteúdo grátis na live

- Composição: `prod-dbd-theburntpeanut-dlc` (pipeline padrão: `npm run produce -- dbd-theburntpeanut-dlc`).
- Formato: 1080×1920, 30 fps, 91,6 s (narração de 90,12 s inteira + 1,5 s de respiro na pergunta final).
- Narração: arquivo do ElevenLabs sem nenhuma alteração (`public/productions/dbd-theburntpeanut-dlc/narracao.mp3`),
  tocando do frame 0 como narração única (`"narration"` em `production.json`).

## Como foi sincronizado

1. `ferramentas/transcribe.py`: transcrição com tempos por palavra (faster-whisper, modelo *small*) → `transcricao.json`.
   Pausas conferidas com `ffmpeg -af silencedetect`; uma palavra ("A", 57,82 s) foi corrigida para 58,13 s pelo silêncio medido.
2. `ferramentas/gerar_producao.mjs`: corta as 12 cenas nas pausas reais da fala (alinhadas a frames), põe a
   transcrição de cada trecho em `words` (frase karaokê no tempo real) e converte os instantes dos elementos
   (`at`) para o tempo da cena. Falha se alguma palavra cruzar um corte ou se o vídeo terminar antes do áudio.
3. `ferramentas/gerar_audio.py`: trilha instrumental e efeitos sintetizados do zero (sem amostras externas).
   Trilha ~18 dB abaixo da voz.

```bash
node productions/dbd-theburntpeanut-dlc/ferramentas/gerar_producao.mjs productions/dbd-theburntpeanut-dlc/transcricao.json productions/dbd-theburntpeanut-dlc/production.json
```

## Fontes

VGC, TheGamer, Kotaku, Dexerto, Last Word on Gaming (lista em `production.json`). Pontos mostrados na tela:
conteúdo liberado na primeira live dele no jogo, no fim de semana de Halloween (todos os sobreviventes e
assassinos + moeda do jogo, cerca de US$ 300); resposta da conta oficial no chat da Twitch; pedido de desculpas;
retirada em 03/11/2026 e revisão das regras para criadores. As críticas ao streamer aparecem como "atribuídas".

## Limitações

- A rede desta produção bloqueia sites de notícias, Steam, X/Twitch e o site do jogo: não há capturas nem
  arte oficial. As imagens são ilustrações próprias (tela de live, chat, cartões); o chat é marcado como
  "reconstituição" e o gráfico de confiança como "representação ilustrativa".
