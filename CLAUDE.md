# Instruções do projeto

- Toda nova cena, template ou produção deve seguir `STYLE_GUIDE.md` e `docs/DIRECAO_VISUAL.md`
  (tema escuro com destaque laranja, composição em faixas, mascote oficial do LPV,
  motion graphics, efeitos sonoros; nada de vídeos só com slides ou imagens estáticas).
- Mascote: usar SEMPRE a versão aprovada **sem capelo/chapéu** (rig animado,
  `BRAND.rig.showCap: false` em `src/config/brand.ts`; referência: composição
  `MascotDemoSemChapeu`). Não religar o chapéu sem pedido explícito do usuário.
- Vídeos LPV com narração pronta: template `lpv` + `narration` única (ver `README.md`).
- Cores, tipografia, espaçamentos e movimento: `src/config/theme.ts`.
  Composição e posições: `src/config/layout.ts`. Não usar valores fixos nos componentes.
- Estrutura e comandos: ver `README.md`.
- Verificação: `npm run lint` e `npm run build`.
