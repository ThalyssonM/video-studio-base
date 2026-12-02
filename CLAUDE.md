# Instruções do projeto

- Toda nova cena, template ou produção deve seguir `docs/DIRECAO_VISUAL.md`
  (tema escuro com destaque laranja, composição em faixas, robô apresentador original,
  motion graphics; nada de vídeos só com slides ou imagens estáticas).
  Exceção: a linha LPV (terror lowpoly 3D) segue `docs/DIRECAO_LPV_TERROR.md`
  e `src/config/horrorTheme.ts`.
- Cores, tipografia, espaçamentos e movimento: `src/config/theme.ts`.
  Composição e posições: `src/config/layout.ts`. Não usar valores fixos nos componentes.
- Estrutura e comandos: ver `README.md`.
- Verificação: `npm run lint` e `npm run build`.
