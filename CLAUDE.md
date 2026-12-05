# Instruções do projeto

- **Vídeos do canal LPV (novo episódio, nova narração, refação de vídeo):** antes de
  qualquer outra coisa, leia `STYLE_GUIDE.md` inteiro e siga-o.
  - Ele registra o padrão visual, os componentes reutilizáveis, o fluxo com a
    narração e as regras de revisão e render dos episódios `LPV-GTA6-PC` e
    `LPV-GTA6-PortWatch`.
  - Cada vídeo novo é um novo episódio da mesma série: reutilize o sistema visual e
    os componentes, mas crie cenas próprias para o assunto. Não copie a sequência
    de cenas de um episódio anterior.
  - A narração fornecida é a linha do tempo definitiva: nunca corte, acelere,
    desacelere ou tire pausas do áudio sem autorização explícita do usuário.
- Toda nova cena, template ou produção deve seguir `docs/DIRECAO_VISUAL.md`
  (tema escuro com destaque laranja, composição em faixas, robô apresentador original,
  motion graphics; nada de vídeos só com slides ou imagens estáticas).
- Cores, tipografia, espaçamentos e movimento: `src/config/theme.ts`.
  Composição e posições: `src/config/layout.ts`. Não usar valores fixos nos componentes.
- Estrutura e comandos: ver `README.md`.
- Verificação: `npm run lint` e `npm run build`.
