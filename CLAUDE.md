# Instruções do projeto (LPV)

A LPV é um canal de **tutoriais práticos sobre o Claude e ferramentas de IA**:
gravação de tela, narração, zooms, destaques, textos curtos e o mascote professor.

## Direção

- Toda nova produção, cena ou template segue `docs/DIRECAO_TUTORIAIS.md`.
- O mascote segue `docs/MASCOTE.md`. Referência oficial do design:
  `references/mascote/professor.png` (não editar).
- Formato principal: **vertical 1080×1920, 30 FPS**. O horizontal 1920×1080 é adicional.
- A gravação de tela é a protagonista e precisa ser legível no celular
  (reenquadrar e dar zoom; plano geral ilegível por no máximo ~2 s).

## Mascote (regras rígidas)

- É o **único personagem**. Não criar outros personagens, avatares ou apresentadores.
- Não alterar formato cúbico, cores, rosto `> <`, capelo, borla ou proporções; sem
  versões alternativas e sem *squash and stretch*.
- Gestos curtos, naturais e sincronizados com a narração; nunca cobrir a interface.
- O design está **aguardando aprovação**: não integrar o mascote em cenas ou produções
  antes de a composição `MascotModelSheet` ser aprovada pelo usuário. O modelo
  (`src/components/mascot/`) e as prévias (`src/previews/`) ficam fora do pipeline.

## Código

- Cores, tipografia, espaçamentos e movimento: `src/config/theme.ts`.
  Formato: `src/config/video.ts`. Composição e posições: `src/config/layout.ts`.
  Não usar valores fixos nos componentes.
- Estrutura e comandos: ver `README.md`.
- Verificação: `npm run lint` e `npm run build`.

## Legado (migração em andamento)

- `docs/DIRECAO_VISUAL.md`, o robô (`src/components/presenter/Robot.tsx`) e o template
  `explainer` são da direção anterior. **Não usar em novas produções** e **não remover**
  sem aprovação do usuário.
- As branches antigas de storytelling/SCP estão preservadas nas tags `arquivo/*`.
  Podem ser consultadas, mas **nunca mescladas** nem apagadas.

## Narração e dados

- Narração gerada por IA, fornecida como arquivos de áudio por segmento. Não implementar
  TTS local sem pedido explícito.
- Gravações não podem exibir dados pessoais (e-mails, nomes, chaves de API): usar contas
  de demonstração e censura.
