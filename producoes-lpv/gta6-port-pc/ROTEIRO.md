# LPV · GTA 6 no PC: o que existe de verdade (roteiro para aprovação)

- Formato: 1080×1920, 30 fps, mini-documentário (estilo do teste visual `visual-tests/gta6-port-teaser`).
- Narração: Gemini TTS `gemini-2.5-flash-preview-tts`, voz **Sadaltager**, pt-BR, gerada **por cena**.
- Texto da narração: ~390 palavras → estimativa de **2:10 a 2:30** (a duração final segue a voz; nada será acelerado).
- Pesquisa: 04/12/2026. Legenda de confiabilidade usada na tela:
  **COMPROVADO** (fonte primária) · **SEGUNDO [veículo]** (reportagem) · **ALEGAÇÃO** · **NÃO CONFIRMADO**.

---

## Cena 1 — Gancho (~9 s)

**Narração:** "GTA 6 já está rodando no PC. Mas não do jeito que você imagina. Não existe versão oficial para computador. O que existe é outra coisa."

**Na tela:** "GTA 6 NO PC?" → "JÁ RODA…" → carimbo "NÃO É UM PORT" · chip "Sem versão oficial para PC".
**Imagem:** aviso DMCA real (Leonida) desfocado ao fundo, zoom lento.
**Fontes:** ausência de versão oficial — Take-Two/Rockstar sem anúncio de PC (PC Gamer, "No GTA 6 PC release date announced"; ghacks 05/05/2026).

## Cena 2 — Contexto (~10 s)

**Narração:** "O jogo saiu em 19 de novembro, só para PlayStation 5 e Xbox Series. Segundo a Take-Two, a Rockstar começa pelos consoles. O PC fica para depois."

**Na tela:** cartão de data "19 NOV 2026 · PS5 + XBOX SERIES X|S" · citação "Você é julgado por servir o público principal" — Strauss Zelnick, CEO da Take-Two (Bloomberg, mai/2026) · manchete PC Gamer.
**Fontes:** lançamento em 19/11/2026 (Kotaku, VGC, IBTimes); citação de Zelnick (Bloomberg via ghacks/Wccftech/PC Gamer).

## Cena 3 — O vazamento (~11 s)

**Narração:** "Mas um dia depois, arquivos de uma versão de Xbox Series foram distribuídos ilegalmente. A data está nos avisos da própria Take-Two ao GitHub. Reportagens atribuem o vazamento ao grupo Cyberleek."

**Na tela:** captura do aviso DMCA com marca-texto em *"On November 20, 2026, stolen game files from an Xbox Series build of Grand Theft Auto VI were publicly distributed"* · cartão "20 NOV 2026 · build de Xbox Series vazada" (COMPROVADO) · cartão "Cyberleek · ~209 GB · versão 1.0.2.1" com selo "SEGUNDO REPORTAGENS · NÃO CONFIRMADO PELA ROCKSTAR".
**Fontes:** aviso DMCA 24/11/2026 (github/dmca); versão 1.0.2.1 citada no aviso de 01/12 (AnyXboxX); Cyberleek/209 GB — Notebookcheck, KeenGamer, GBAtemp.

## Cena 4 — A corrida dos projetos (~13 s)

**Narração:** "No dia seguinte, já havia projetos tentando rodar essa build no PC. O Leonida se dizia uma recompilação nativa para PC. O VIctory, uma tentativa de rodar GTA 6 no PC. E dele nasceram milhares de forks."

**Na tela:** linha do tempo 20/11 → 21/11 · cartões "LEONIDA — *'Native PC Recompilation Of The Xbox Version'*" e "VICTORY — *'An attempt at running GTA VI on PC'*" (trechos marcados nas capturas) · árvore de forks com **nomes reais** listados no aviso (VIctory-NVIDIA, VIctory-AMD, VIctory-Linux, VIctory-macOS, victory-rtx5060…) · contador "≈ 2,7 mil repositórios só na rede do VIctory".
**Fontes:** avisos DMCA 24/11 (Leonida, aberto "the following day") e 01/12 (VIctory: rede de 2.7k, lista de espelhos).

## Cena 5 — Até onde chegaram (~13 s)

**Narração:** "E até onde chegaram? A própria Take-Two fala em uma build de PC funcional. Mas os relatos da comunidade descrevem desempenho baixo e instável, texturas faltando e áudio quebrado. Nada disso passou por um teste independente."

**Na tela:** marca-texto em *"an unauthorized, functioning PC build"* e no commit *"Run Grand Theft Auto VI from first boot into the world"* (COMPROVADO: é o que a Take-Two afirma) · painel "RELATOS DA COMUNIDADE": "desempenho baixo/instável · texturas faltando · áudio quebrado" com selo "SEM TESTE INDEPENDENTE".
**Fontes:** aviso DMCA 01/12 (VIctory); relatos — pesquisa LPV, windowsforum, rastreadores da comunidade. **Sem números de FPS** (nenhum tem verificação independente).

## Cena 6 — Por que isso não é um port (~20 s)

**Narração:** "Só que isso não é um port. O jogo foi feito para o hardware do Xbox. Rodar no PC exige traduzir o código do processador, converter os gráficos para DirectX 12 ou Vulkan e imitar o sistema do console. Um projeto só traduzia o que aquele jogo, naquela versão, precisava. Outro admitia: a inicialização completa não estava verificada."

**Na tela:** diagrama animado "BUILD DE XBOX → [1 CPU: traduzir o código] [2 GPU: shaders → DirectX 12 / Vulkan] [3 SISTEMA: imitar serviços do console] → PC" · glossário curto "Recompilação = converter o programa do console para rodar no PC" · comparação "PORT OFICIAL: código-fonte, otimizado e testado para PC" × "RECOMPILAÇÃO: executável de console traduzido, uma versão" · trechos marcados: *"specialised on one build… version 1.0.2.1, and only translates what that game needs"*, *"Full-game startup is unverified"*, *"loader, runtime services, Direct3D 12 renderer and shader recompiler"*.
**Fontes:** avisos DMCA 01/12 (AnyXboxX), 03/12 (Xbox2Windows, kelvaroq); shaders RDNA 2 → Vulkan/DX12 (Notebookcheck).

## Cena 7 — E pelo PlayStation 5? (~9 s)

**Narração:** "E pelo PlayStation 5? Builds de PS5 também vazaram. Mas os emuladores ainda engatinham, e não há prova de GTA 6 jogável por esse caminho."

**Na tela:** marca-texto em *"proprietary Xbox and PlayStation 5 builds"* · cartão "VIA PS5: nenhuma demonstração jogável verificada" · manchete Wccftech *"…Don't Expect To Run GTA 6"*.
**Fontes:** aviso DMCA 01/12 (VIctory); Wccftech; TweakTown (vídeo de cena via KyTyPS5, sem gameplay, não verificado).

## Cena 8 — A reação da Take-Two (~13 s)

**Narração:** "A resposta da Take-Two veio rápido: 22 avisos DMCA ao GitHub em dez dias, e mais de 13 mil repositórios removidos. Só o aviso contra o Leonida derrubou 3.007 de uma vez. Hoje, é isso que aparece."

**Na tela:** contadores "22 avisos · 24/11 → 03/12" e "13.000+ repositórios" · leque de capturas reais dos avisos · marca-texto "network of 3,007 repositories" · painel de status (verificado 04/12/2026): Marvisak/VIctory, ZigZagBoi1/ScarlettPort, fxceless/victory-fork, LooperSalty/AnyXboxX, R0Y00/Xbox2Windows → **"451 · Repository unavailable due to DMCA takedown"**.
**Fontes:** 22 avisos em github/dmca (soma das redes informadas pelo GitHub ≈ 13.890; alguns valores vêm arredondados como "k"; 1 dos 22 é um remake do minigame de fliperama do jogo); verificação HTTP própria em 04/12/2026.

## Cena 9 — O risco real (~12 s)

**Narração:** "Fora do GitHub, as versões circulam sem nenhuma garantia. E os golpistas aproveitam: a Bitdefender achou um falso cliente de GTA 6 para PC que instalava um programa para roubar senhas, contas e criptomoedas."

**Na tela:** manchete Bitdefender *"Fake GTA VI PC client spreads malware through a ClickFix attack"* · cartão "ALVOS: senhas do navegador · contas de jogos · carteiras de cripto" · aviso "Não existe GTA 6 oficial para PC". **Sem** instruções, links ou nomes de sites de download.
**Fontes:** Bitdefender (20/11/2026); repacks em torrent — TweakTown, windowsforum.

## Cena 10 — Fato × alegação (~13 s)

**Narração:** "Separando os fatos: a build vazou e foi recompilada, isso é comprovado. Desempenho jogável é só alegação. E a data oficial do PC não existe: a GamesBeat fala no início de 2027, com fontes anônimas, sem confirmação da Rockstar."

**Na tela:** três colunas — **COMPROVADO**: vazamento da build de Xbox; recompilações rodando; +13 mil repositórios removidos · **ALEGAÇÃO**: desempenho jogável (ex.: manchete TweakTown "66 FPS em 4K com DLSS", projeto não lançado) · **NÃO CONFIRMADO**: PC no 1º trimestre de 2027 (GamesBeat, 13/10/2026, 4 fontes anônimas).
**Fontes:** avisos DMCA; TweakTown; GamesBeat.

## Cena 11 — Conclusão (~11 s)

**Narração:** "Resumindo: GTA 6 roda no PC, mas como uma build vazada, instável e ilegal. Não é um port completo. Para jogar no computador com segurança, o caminho ainda é esperar a Rockstar."

**Na tela:** "RODA? Sim, como build vazada" · "PORT COMPLETO? Não" · "SEGURO? Não" · fechamento "Espere o anúncio oficial da Rockstar" + marca LPV.

---

## Imagens: o que dá e o que não dá para usar

- **Usadas (reais):** capturas dos avisos DMCA (texto puro em raw.githubusercontent.com), checagem de status dos repositórios no GitHub, manchetes reproduzidas como texto (veículo + título, sem imitar o layout do site).
- **Indisponíveis nesta rede:** imagens oficiais da Rockstar, capturas das páginas de notícias, YouTube, Wikipedia (proxy bloqueia). **Nenhuma imagem do jogo será usada**, e nenhuma imagem genérica será apresentada como GTA 6 no PC.
- Para incluir arte oficial e capturas de matérias, seria preciso liberar `www.rockstargames.com`, `media.rockstargames.com` e os sites das matérias na rede do ambiente.

## Diferenças em relação ao resumo da pesquisa anterior

- "Mais de 10 mil repositórios" → os avisos somam **≈ 13,9 mil** (22 avisos, 24/11–03/12).
- "12–30 FPS": não há verificação independente; o vídeo **não cita números de FPS** como fato.
- PS5: confirmado — nenhuma demonstração jogável verificada.
