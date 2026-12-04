# Instruções do projeto

- Toda nova cena, template ou produção deve seguir `docs/DIRECAO_VISUAL.md`
  (tema escuro com destaque laranja, composição em faixas, robô apresentador original,
  motion graphics; nada de vídeos só com slides ou imagens estáticas).
- Cores, tipografia, espaçamentos e movimento: `src/config/theme.ts`.
  Composição e posições: `src/config/layout.ts`. Não usar valores fixos nos componentes.
- Estrutura e comandos: ver `README.md`.
- Verificação: `npm run lint` e `npm run build`.

## Narração dos vídeos informativos do LPV

- Voz padrão: Gemini TTS (Gemini Developer API), modelo `gemini-2.5-flash-preview-tts`,
  voz `Sadaltager` (perfil knowledgeable), em português brasileiro.
- Não reutilizar as vozes antigas (Kokoro, Piper).
- A chave fica como segredo de rede do ambiente (host `generativelanguage.googleapis.com`,
  header `x-goog-api-key`); nunca no código nem em variáveis versionadas.
- Gerar a narração por cena, sem acelerar a voz para caber em tempo fixo e sem cortar
  palavras ou pausas naturais: a duração das cenas segue a narração.
