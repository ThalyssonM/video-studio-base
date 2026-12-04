# Mascote professor da LPV

Documento normativo sobre o **único personagem** da LPV. Complementa
[`docs/DIRECAO_TUTORIAIS.md`](DIRECAO_TUTORIAIS.md).

> **Status do design: AGUARDANDO APROVAÇÃO.**
> O mascote ainda não existe no código. Antes de qualquer integração em cenas ou
> produções, a composição `MascotModelSheet` (vistas, expressões e gestos, lado a lado
> com a referência) precisa ser aprovada. Até lá, nenhuma produção usa o mascote.

## Referência oficial

- Arquivo: [`references/mascote/professor.png`](../references/mascote/professor.png)
  (474×474, SHA-256 `a5e715d21b5ee0df582758df01040476b8976192d7d968982211ed0bdf16f574`).
- **A imagem é a fonte da verdade.** Este documento descreve o que se vê nela; se houver
  divergência, vale a imagem.
- O arquivo de referência não é editado, recortado nem redesenhado.

## Personalidade

Um **pequeno professor fofo** que acompanha o espectador durante o aprendizado.

- Simpático, carismático, curioso e encorajador.
- Reage ao que acontece na tela: se anima com resultados, se surpreende com funções
  interessantes, observa com atenção as demonstrações.
- Acompanha, não apresenta: **a gravação de tela é sempre o foco**. O mascote dá ritmo
  e personalidade, mas nunca domina o quadro.

## Anatomia (como na referência)

| Parte | Descrição |
| --- | --- |
| **Cabeça-corpo** | Um único **cubo**, um pouco mais alto que largo, com arestas levemente arredondadas. Não há pescoço nem tronco separado. |
| **Rosto** | Na face frontal do cubo: olhos `>` (à esquerda) e `<` (à direita), do ponto de vista do espectador; traços pretos finos, sem boca, sem nariz, sem sobrancelhas. |
| **Capelo** | Chapéu de formatura preto/grafite: calota sobre o topo do cubo e placa quadrada fina, mais larga que o cubo, levemente inclinada. |
| **Borla** | Cordão e borla **cinza-prateados**, pendurados na borda direita da placa (do ponto de vista do espectador). |
| **Braços** | Dois blocos retangulares achatados, presos nas laterais do cubo, sem mãos ou dedos. Na referência, o braço à esquerda do espectador acena e o outro fica abaixado. |
| **Pernas** | Dois blocos curtos e retangulares sob o cubo, com um pequeno vão entre eles. |
| **Pés** | Blocos que avançam um pouco para a frente na base das pernas. |
| **Material** | Fosco, aspecto de argila ou plástico macio, iluminação suave de estúdio, sombras suaves. |

### Proporções (aproximadas)

Medidas tomadas na imagem de referência, em relação à largura frontal do cubo (**L**).
Servem de ponto de partida para o modelo; a folha de modelo confirma cada valor contra a
imagem.

| Medida | Valor aproximado |
| --- | --- |
| Cubo: largura × altura × profundidade | 1,0 L × 1,05 L × 0,9 L |
| Altura das pernas (sem os pés) | ≈ 0,35 L |
| Largura de cada perna / vão entre elas | ≈ 0,2 L / ≈ 0,05 L |
| Avanço dos pés à frente das pernas | ≈ 0,15 L |
| Comprimento / largura dos braços | ≈ 0,55 L / ≈ 0,18 L |
| Placa do capelo (largura) | ≈ 1,3 L |
| Altura dos olhos (a partir do topo do cubo) | ≈ 0,4 L |
| Distância entre os olhos | ≈ 0,45 L |
| Tamanho de cada olho | ≈ 0,12 L |
| Altura total (pés ao topo do capelo) | ≈ 1,75 L |

### Cores

Amostradas na referência (médias de regiões iluminadas e sombreadas). No modelo 3D, a cor
base é a da face iluminada; as variações vêm da iluminação, não de tintas diferentes.

| Parte | Iluminada | Sombra |
| --- | --- | --- |
| Corpo, braços, pernas (terracota) | `#CC7C54` | `#7B3421` |
| Capelo | `#3D3D40` | `#1C1718` |
| Borla | `#737176` (cinza-prateado) | — |
| Olhos | `#130100` (quase preto) | — |

Os tokens serão criados em `src/config/theme.ts` (`mascot*`) na etapa 3. São cores do
personagem, não da interface (ver `docs/DIRECAO_TUTORIAIS.md`).

## Regras de preservação

- Preservar **rigorosamente** o design da referência.
- **Não** modificar o formato cúbico, as cores, o rosto, o capelo, a borla ou as proporções.
- **Não** criar versões alternativas (roupas, acessórios, estilos, versões “chibi”,
  2D simplificado etc.).
- **Não** deformar: sem *squash and stretch*, sem esticar, achatar ou dobrar o cubo.
  Todo movimento é de **corpo rígido**: o cubo gira e se desloca; braços, pernas e pés
  giram nas articulações.
- O capelo acompanha a cabeça rigidamente. A borla pode balançar levemente (movimento
  secundário), sem mudar de posição de origem.
- Nenhum outro personagem, avatar ou apresentador. O robô da direção antiga
  (`src/components/presenter/Robot.tsx`) não aparece em novas produções.

## Expressões

A expressão **padrão** é a da referência: `> <`. Ela é usada na maior parte do tempo.

Expressões alternativas são poucas e mantêm a **mesma linguagem visual**: traços pretos,
mesma espessura e mesma posição dos olhos, sem boca nem elementos novos. Propostas
(cada uma só entra no catálogo se aprovada na folha de modelo):

| Expressão | Olhos | Uso | Duração |
| --- | --- | --- | --- |
| **Padrão** | `> <` | Simpatia, explicação, comemoração | contínua |
| Piscar | `– –` | Piscada natural, olhos fechados de satisfação | 3–6 frames (piscada) |
| Surpresa | `o o` (círculos vazados) | Função interessante, resultado inesperado | 0,5–1,5 s |
| Atento | `• •` (pontos) | Observar uma demonstração acontecendo | enquanto observa |

A curiosidade é expressa pela **inclinação da cabeça**, não por um novo rosto.
A troca de expressão é instantânea ou com uma piscada intermediária; os olhos não se
deformam gradualmente de um desenho para outro.

## Catálogo de ações

Ações curtas, naturais e sincronizadas com a narração. Fora delas, o mascote fica em
`idle`. Nomes em inglês são os identificadores que serão usados no código.

| Ação | Quando usar | Duração | Descrição |
| --- | --- | --- | --- |
| `idle` | Sempre que não há outra ação | contínua | Respiração sutil (deslocamento vertical de poucos px), piscadas ocasionais, leve balanço |
| `point` | A narração cita um botão, campo ou comando | 0,8–1,5 s | Gira levemente em direção ao alvo e ergue o braço apontando para ele |
| `hop` | Uma tarefa foi concluída com sucesso | 0,5–0,8 s | Um ou dois pulinhos curtos, pousando no mesmo lugar |
| `tilt` | Explicação de algo curioso | 0,8–1,2 s | Inclina o corpo-cabeça 8–12° para um lado e volta |
| `surprised` | Função interessante aparece | 0,6–1,2 s | Pequeno recuo, braços se afastam, olhos `o o` |
| `wave` | Abertura ou despedida | 1–1,5 s | Aceno com um braço, como na referência |
| `cheer` | Resultado final apresentado | 0,8–1,2 s | Ergue os dois braços uma vez, discretamente, com `> <` |
| `watch` | Uma demonstração está acontecendo | contínua | Senta ou fica parado, virado para a tela, olhos `• •` |
| `encourage` | O espectador precisa acompanhar uma etapa | 0,6–1 s | Aceno curto de cabeça e braço em gesto de “vamos lá” |
| `peek` | Interação leve com um elemento gráfico | 0,8–1,5 s | Espia por trás de uma chamada ou empurra um selo para dentro do quadro, sem cobrir o conteúdo |

Regras de uso:

- **No máximo uma ação por frase** da narração; intervalo mínimo de ~2 s entre ações.
- A ação começa **2–4 frames antes** da palavra que a motiva (antecipação natural).
- Toda ação entra com mola (`THEME.motion.springPop`) e volta para `idle`.
- `point`, destaque e chamada apontam sempre para o **mesmo** elemento.
- Sem repetição mecânica: a mesma ação não aparece duas vezes seguidas no mesmo vídeo,
  salvo `point`.

## Posição e tamanho

- **Vertical:** vaga principal na base do quadro (y 1500–1920), altura do mascote entre
  **300 e 380 px** (≈ 16–20% do quadro). Vagas secundárias nos cantos inferiores do palco
  da tela, menores (≈ 240 px), para apontar de perto.
- **Horizontal** *(planejado)*: cantos inferiores, altura ≈ 240–280 px.
- **Nunca cobre o foco:** o retângulo do mascote não pode cruzar o retângulo do elemento
  em foco (zoom, destaque ou chamada), com margem mínima de 40 px. Quando o foco se
  aproxima da vaga, o mascote troca de vaga com um passo ou pulinho, ou sai do quadro.
- Pode sair do quadro em demonstrações densas; volta em `wave` ou `hop`.
- Sempre inteiro dentro do quadro quando visível (sem cortes no meio do corpo), exceto
  em entradas e saídas.

## Implementação planejada (etapa 3)

- Modelo **3D** montado com primitivas (caixas com arestas arredondadas) via
  `@remotion/three`, para reproduzir forma, volume e iluminação da referência e permitir
  poses paramétricas. Infraestrutura 3D de referência: tags `arquivo/scp-682` e
  `arquivo/scp-096` (não mesclar; apenas consultar).
- Componentes previstos em `src/components/mascot/` (modelo, olhos, poses, ações).
- Composição **`MascotModelSheet`** para aprovação, contendo:
  1. A referência e o modelo lado a lado, no mesmo ângulo da referência (¾ frontal);
  2. Vistas: frente, ¾, perfil, costas;
  3. Expressões: padrão e cada alternativa proposta;
  4. Gestos do catálogo, em poses-chave e em animação curta;
  5. O mascote em escala real sobre o layout vertical, com uma gravação de exemplo.
- Só após a aprovação: tokens `mascot*` definitivos, integração nas cenas e remoção do robô.

## Proibido

- Alterar qualquer elemento do design da referência.
- Criar outros personagens ou versões alternativas do mascote.
- Animações exageradas, longas ou repetitivas; *squash and stretch*.
- Cobrir informação da interface.
- Usar o mascote como apresentador em tela cheia ou como foco principal de uma cena de
  tutorial.
