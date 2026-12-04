# Direção dos tutoriais da LPV

Documento normativo: orienta **todas** as novas produções, cenas e templates da LPV.
Substitui `docs/DIRECAO_VISUAL.md` (direção anterior, com robô apresentador), que fica
apenas como referência do código legado até a sua remoção.

O mascote tem documento próprio: [`docs/MASCOTE.md`](MASCOTE.md).
Valores de cor, tipografia e movimento: `src/config/theme.ts`.
Formato e posições: `src/config/video.ts` e `src/config/layout.ts`.
Em caso de divergência entre este documento e o código, o código é a fonte; atualize o documento.

> **Estado:** documento aprovado para revisão. Itens marcados como *(planejado)* ainda não
> existem no código: dependem das próximas etapas da migração (ver "Etapas" no fim).

## O que é a LPV

Canal de **tutoriais práticos sobre o Claude e ferramentas de IA**. Cada vídeo ensina
uma tarefa real, mostrada em uso, do começo ao resultado.

Todo vídeo combina:

- **Gravação de tela** da ferramenta em uso (protagonista do vídeo).
- **Narração** explicando o passo a passo.
- **Zooms, reenquadramentos e destaques** que levam o olho até o que importa.
- **Textos curtos e dinâmicos** na tela.
- **Demonstração real e resultado prático** mostrado no final.
- O **mascote professor**, único personagem, acompanhando e dando ritmo.

## Princípios

1. **A tela é a protagonista.** O espectador precisa ler e entender a interface. Nada
   (texto, efeito, mascote) cobre a informação que está sendo explicada.
2. **Legível no celular.** O formato principal é vertical: toda gravação é reenquadrada
   e ampliada até ficar legível em um celular comum (ver "Legibilidade").
3. **Um passo por vez.** Cada trecho da narração corresponde a uma ação na tela e a um
   único foco visual.
4. **Real, não encenado.** Demonstrações são gravações reais da ferramenta, com resultados
   reais. Gráficos animados servem para orientar, resumir ou mostrar o prompt usado,
   nunca para substituir a demonstração.
5. **Movimento com propósito.** Todo quadro tem movimento, mas cada movimento orienta:
   zoom para mostrar, destaque para apontar, texto para fixar. Sem efeitos gratuitos.
6. **Simpatia discreta.** O mascote é fofo e expressivo em gestos curtos; o vídeo não
   vira desenho infantil.

**Proibido:** vídeos só com slides ou imagens estáticas; plano geral ilegível da tela por
mais de ~2 s; outros personagens, avatares ou apresentadores; o robô da direção antiga em
novas produções; dados pessoais visíveis; efeitos que escondem a interface.

## Formatos

| Formato | Resolução | FPS | Uso |
| --- | --- | --- | --- |
| **Vertical (principal)** | 1080×1920 | 30 | YouTube Shorts, TikTok, Instagram Reels, Facebook Reels |
| Horizontal (adicional) *(planejado)* | 1920×1080 | 30 | Tutoriais mais longos no YouTube |

Todo template é pensado **primeiro para o vertical**. O horizontal reaproveita os mesmos
dados da produção com outro layout; não é o formato de referência.

## Tema e cores

Mantém a identidade atual: **tema escuro com destaque laranja** (`THEME.colors` em
`src/config/theme.ts`).

| Função | Token | Valor |
| --- | --- | --- |
| Fundo | `background` | `#0A0907` |
| Painéis | `backgroundRaised` | `#14110E` |
| Destaque da marca (zoom, contorno, sublinhado, setas) | `orange` | `#F26A2E` |
| Sucesso / resultado | `green` | `#2BAA5E` |
| Texto principal | `text` | `#F5F5F0` |
| Texto já falado / apoio | `textSpoken` / `textMuted` | `#6B6B66` / `#A3A19B` |

Regras:

- Laranja é o único destaque; verde só para sucesso e resultado.
- As cores do mascote (`docs/MASCOTE.md`) são **do personagem**, não da interface:
  não usar o terracota do mascote em textos, contornos ou gráficos.
- A gravação de tela nunca recebe filtro de cor; só escurecimento ao redor do foco.

## Tipografia

- **Inter** (textos na tela, selos, legendas) e **JetBrains Mono** (comandos, atalhos,
  trechos de prompt). Até serem incluídas como arquivos locais, valem as alternativas
  definidas em `THEME.fonts`.
- Texto curto na tela: no máximo **5 palavras**, até 2 linhas.
- Legenda: 1 a 4 palavras por vez, sincronizada com a fala.
- Tamanho mínimo de qualquer texto gerado pelo estúdio no vertical: **40px**.

## Composição vertical (1080×1920)

Valores em `TUTORIAL_LAYOUT` (`src/config/layout.ts`); prévia na composição
`TutorialLayoutPreview` (e `TutorialLayoutGuides`, com as faixas desenhadas).
As zonas seguras dos apps continuam em `SAFE_ZONE` (`src/config/video.ts`:
topo 220, base 420, esquerda 60, direita 160).

| Faixa | Y (px) | Conteúdo |
| --- | --- | --- |
| Zona insegura superior | 0–220 | nada importante |
| **Cabeçalho** | 240–420 | selo de etapa + texto curto (“2 · cola o prompt”) |
| **Palco da tela** | 440–1340 | gravação reenquadrada, 860 px de largura útil (x 60–920) |
| **Legenda** | 1360–1490 | fala em blocos curtos (karaokê) |
| **Base do mascote** | 1500–1920 | vaga principal do mascote |

- O **palco** é a área nobre: a gravação, os zooms e os destaques acontecem nele.
- A **base** fica sob a interface inferior dos apps; por isso ali só fica o mascote, que
  não carrega informação. Nenhum texto importante abaixo de y = 1500.
- O mascote pode usar **vagas secundárias** nos cantos inferiores do palco quando precisa
  apontar de perto, desde que não cubra o foco (regras em `docs/MASCOTE.md`).
- A composição é estável entre cenas; muda o conteúdo das faixas.

## Gravação de tela

### Como gravar (fora do estúdio)

- Resolução da captura: 1920×1080 ou maior, 30 ou 60 FPS, cursor visível.
- Para o vertical, prefira **janela estreita** (navegador com ~1100–1300 px de largura)
  e **zoom de 125–150%** na própria ferramenta: a interface já nasce mais legível.
- Conta e dados **de demonstração**. Notificações desligadas, abas e favoritos limpos.
- Movimentos de mouse calmos; pause ~1 s antes e depois de cada clique importante.
- Um arquivo por etapa (ou marcar os tempos de cada etapa), para facilitar o corte.
- Local dos arquivos: `public/productions/<slug>/gravacoes/`.

### Legibilidade no vertical (regra principal)

Uma captura de 1920 px reduzida para 860 px fica com escala 0,45: um texto de 14 px vira
6 px, ilegível. Por isso:

- **Plano de leitura** (padrão): recorte da gravação com escala efetiva **≥ 1,0** em
  relação à captura. Para ler código ou texto pequeno, ≥ 1,3.
- **Plano geral** (contexto: “estamos nesta tela”): permitido por no máximo **~2 s**,
  seguido de zoom até o ponto de interesse.
- O enquadramento acompanha a ação: quando o foco muda de região, a câmera se desloca
  com movimento suave (mola), nunca com cortes bruscos dentro da mesma tela.

### Recursos sobre a gravação *(parcial: zoom, foco, destaque, chamada e clique já existem na prévia; o restante na etapa 4)*

Todos com posição em **coordenadas normalizadas da gravação** (0–1), para continuarem
corretos quando o enquadramento muda.

| Recurso | Uso |
| --- | --- |
| Zoom / reenquadramento | Levar a câmera até uma região da tela |
| Foco (*spotlight*) | Escurecer tudo menos o elemento explicado |
| Destaque | Contorno laranja que se desenha ao redor de um botão ou campo |
| Chamada (*callout*) | Texto curto + seta apontando para um elemento |
| Clique | Pulso laranja no ponto clicado |
| Teclas | Atalhos de teclado em teclas desenhadas (`Ctrl` + `Enter`) |
| Texto na tela | Palavra-chave ou resumo da etapa |
| Censura | Desfoque de e-mails, nomes, chaves de API e qualquer dado pessoal |
| Aceleração | Trechos de espera (carregamento, geração longa) acelerados, com indicador “2×” |

Regras:

- **Um foco por vez.** Destaque, chamada e mascote apontam para o mesmo elemento.
- Destaques entram junto com a palavra da narração que os cita (antecipação de 2–4 frames).
- Censura é **obrigatória** para qualquer dado pessoal; revisar quadro a quadro.

## Narração

- Narração **gerada por IA** no fluxo atual: um arquivo de áudio por segmento, fornecido
  pela produção (`narration` no `production.json`). O estúdio não gera voz.
- O contrato é independente de quem gerou o áudio: qualquer gerador futuro (inclusive
  TTS local) só precisa entregar os arquivos no mesmo caminho. **Não implementar TTS
  local nesta fase.**
- Duração da cena: duração real da narração + respiro (já implementado em
  `src/production/buildScript.ts`).
- Linguagem: segunda pessoa, frases curtas, um passo por frase
  (“Clique em **Novo projeto**.”).

## Legendas e sincronização

- Hoje: legendas estimadas a partir do texto do segmento (tempo aproximado).
- *(Planejado, etapa 5)* Transcrição local palavra a palavra da narração, gerando
  `captions.json` no formato `Caption` já usado pelo estúdio. Com ela:
  - legendas exatas;
  - **eventos ancorados em palavras** (“quando a narração disser *Enviar*, destacar o
    botão”), em vez de segundos fixos.

## Áudio

- Trilha baixa, com *ducking* automático sob a narração (já implementado em `AudioLayer`).
- Efeitos discretos e curtos: clique, entrada de destaque, sucesso. Nunca mais altos que
  a narração.

## Estrutura de um tutorial

| Parte | Duração (vertical) | Conteúdo |
| --- | --- | --- |
| **Gancho** | 2–4 s | O resultado final ou a promessa (“Crie um app no Claude em 1 minuto”) |
| **Etapas** | 1 a 6 | Uma ação por etapa, com selo numerado e barra de progresso |
| **Resultado** | 3–6 s | Mostrar o que foi obtido, funcionando |
| **Encerramento** | 2–3 s | Recapitulação curta ou próximo passo; mascote comemora |

Duração alvo no vertical: 30–75 s. Tutoriais maiores vão para o formato horizontal
ou viram uma série.

## Mascote

Único personagem da LPV: o **mascote professor**. Aparência, expressões, catálogo de
ações, sincronização e regras de posicionamento em [`docs/MASCOTE.md`](MASCOTE.md).

Resumo: pequeno professor fofo que acompanha o espectador; aponta, reage e comemora em
gestos curtos e sincronizados com a narração; nunca cobre a interface; nunca domina a tela.

## Checklist de revisão de cada vídeo

- [ ] Todo texto da gravação que a narração cita está legível no celular.
- [ ] Nenhum plano geral ilegível com mais de ~2 s.
- [ ] Um único foco por momento; destaque, chamada e mascote concordam.
- [ ] O mascote não cobre o foco em nenhum quadro.
- [ ] Nenhum dado pessoal visível (e-mails, nomes, chaves, histórico).
- [ ] Textos na tela com até 5 palavras; nada importante abaixo de y = 1500.
- [ ] O resultado final aparece funcionando.
- [ ] Narração, legenda e destaques sincronizados.

## Etapas da migração

| Etapa | Conteúdo | Estado |
| --- | --- | --- |
| 0 | Branches antigas preservadas (tags `arquivo/*`); referência do mascote salva | concluída |
| 1 | Este documento, `docs/MASCOTE.md`, `CLAUDE.md`, `README.md` | concluída |
| 2 | Formatos e layout vertical de tutorial (`TUTORIAL_LAYOUT`) + prévia `TutorialLayoutPreview` | em aprovação |
| 3 | Mascote em 3D + composição `MascotModelSheet` | em aprovação |
| 4 | Cena de gravação de tela e recursos sobre a gravação | pendente |
| 5 | Transcrição local, legendas exatas e eventos ancorados em palavras | pendente |
| 6 | Formato de produção de tutorial (`production.json`) | pendente |
| 7 | Biblioteca de efeitos sonoros | pendente |
| 8 | Tutorial piloto | pendente |
| 9 | Remoção do robô e dos componentes legados (após aprovação) | pendente |
