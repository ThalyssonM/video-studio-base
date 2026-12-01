# A Epidemia de Dança de 1518 — produção

Composição: `EpidemiaDanca1518` (pasta **Shorts** no Studio) ·
código em `src/compositions/Dance1518/` · componentes em `src/components/documentary/`.

- Formato: 1080×1920, 30 FPS, H.264, 139 s (narração de 137,4 s + fade final).
- Narração: `public/productions/epidemia-danca-1518/narracao.mp3` (intocada: sem cortes,
  sem alteração de velocidade).
- Trilha e ambiente: `public/productions/epidemia-danca-1518/trilha-e-ambiente.wav`,
  sintetizada por `scripts/soundtrack_1518.py` (numpy + scipy), com ducking sob a voz.
- Legendas: `src/compositions/Dance1518/captions.ts`, tempos por palavra obtidos por
  transcrição (faster-whisper small) e revisados (Frau Troffea, histeria, centeio).

## Variante visual "documentário histórico"

Pedido explícito desta produção: reconstrução histórica sombria do séc. XVI, sem
elementos modernos. Por isso **não** usa o robô apresentador nem as janelas de interface
de `docs/DIRECAO_VISUAL.md`; mantém o tema escuro, o laranja da marca como destaque e a
regra "nada estático". Tokens em `DOC_THEME` (`src/config/theme.ts`) e `DOC_LAYOUT`
(`src/config/layout.ts`).

Imagens são reconstruções procedurais em SVG (câmera virtual com parallax real, casas
enxaimel, silhuetas articuladas com figurino de época, névoa, poeira, luz volumétrica,
granulação e vinheta). Não há imagens geradas por IA nem bancos de imagem.

## Decupagem

| Início (s) | Narração | Cena |
| --- | --- | --- |
| 0,00 | A epidemia de dança de 1518 | Rua noturna, uma figura dança sozinha; título 1518 |
| 3,60 | Imagine uma cidade… não conseguiam parar | Câmera baixa avança até a dançarina; aceleração em "não conseguiam parar" |
| 10,75 | Não era uma festa… | Close dos pés e da saia nas pedras |
| 14,00 | …entrou para a história | Crônica em pergaminho, "Anno 1518" |
| 17,50 | Em julho de 1518, Estrasburgo | Panorama com a catedral, sino; rótulo "Estrasburgo · julho de 1518" |
| 23,35 | Frau Troffea começou a dançar sozinha | Rua em dia nublado, mulher dança só |
| 26,20 | Ninguém entendeu | Moradores observam com estranhamento |
| 29,00 | Nos dias seguintes, outras pessoas | Dias passam (luz cicla), dançarinos surgem um a um |
| 35,80 | Saiu completamente do controle | Câmera na mão, dança frenética à noite |
| 38,85 | Dezenas… centenas de pessoas | Grua revela a multidão crescendo |
| 46,85 | Por horas… incapazes de descansar | Exaustão ao entardecer, noite chegando |
| 56,30 | Autoridades… médicos | Sala do conselho, janela gótica, velas |
| 64,50 | Decisão ainda mais estranha | Documento e selo de cera (no "estranha") |
| 69,00 | Continuar dançando para se recuperar | Autoridades observam os dançarinos na rua |
| 77,15 | Músicos contratados, espaços preparados | Palco, músicos (tambor, pífaro, rabeca), cercado e tochas |
| 84,05 | Não resolveu o problema | Mesmo espaço, frio, tochas baixas |
| 86,15 | Pesquisadores discutem | Mesa de estudo com manuscritos |
| 91,35 | Histeria coletiva, estresse, fome | "Hipótese 1": mesa vazia, figuras exaustas |
| 101,00 | Fungo no centeio… limitações | "Hipótese 2": centeio com esporões; selo "explicação com limitações" |
| 109,45 | Ninguém sabe com certeza | Rua vazia tomada pela névoa |
| 114,25 | Ficou conhecido como… 1518 | Título sobre Estrasburgo à noite |
| 120,45 | Uma cidade | Aproximação da catedral |
| 121,60 | Centenas de pessoas | Multidão vista do alto, à luz de tochas |
| 123,65 | Um mistério… cinco séculos | Rua vazia; eco da dançarina se dissolve |
| 127,20 | Pergunta final | Rua vazia, fade para o preto |

As teorias aparecem sempre rotuladas como "Hipótese", sem serem apresentadas como fato.

## Renderizar

```bash
python3 scripts/soundtrack_1518.py public/productions/epidemia-danca-1518/narracao.mp3 public/productions/epidemia-danca-1518/trilha-e-ambiente.wav
npx remotion render EpidemiaDanca1518 out/epidemia-danca-1518/render.mp4 --codec=h264
```

Depois, normalizar o volume final para redes sociais (só ganho, sem compressão da voz):

```bash
ffmpeg -i out/epidemia-danca-1518/render.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k out/epidemia-danca-1518/final.mp4
```
