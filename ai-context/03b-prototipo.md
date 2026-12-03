# 3b. Protótipo: segunda versão (26/11/2026)

A primeira versão (seção 9 de `03a`) foi reprovada pelo Bruno, com razão: lixeiras vermelhas, botões grudados e tortos, card dentro de card, scrollbar quebrada, claro ilegível, campos surgindo sem animação, animações travadas, nada com alma.

Este documento registra **o que deu errado, por quê, o padrão de qualidade adotado e o que mudou**.

## Diagnóstico (problema → causa)

| O que se via | Causa real |
|---|---|
| "Delete Home / Delete Focus..." em vermelho em toda linha | Ação destrutiva com o mesmo peso da ação principal, sempre visível. Usei o `HoldToConfirm` do Arc como estava, sem pensar na hierarquia. |
| Botões grudados, tortos, alturas diferentes | Componentes do Arc (CSS modules com métricas próprias) misturados com Tailwind, sem uma régua de alturas comum. |
| Card dentro de card, linhas pretas grossas | O segmented control do Arc tem fundo e borda próprios e ficava dentro do painel. A classe `border-subtle` não existia no tema, então a borda caía no `currentColor` (preto). |
| Scrollbar "bugada" | Painel longo demais (tudo numa coluna) e scrollbar nativa sem estilo sobre vidro. |
| Vidro quebrado, "efeitos bugados" | `filter` (blur) animado num ancestral do vidro: um ancestral com `filter` quebra o `backdrop-filter` dos filhos. |
| Claro "impossível de ver" | A Noite clara aplicava um véu cinza de 62% sobre a foto inteira. |
| Campos surgindo do nada | Renderização condicional sem `AnimatePresence`: o slider de duração aparecia e sumia de uma vez. |
| Animações travadas | O `SlotText` girava cada dígito como uma roleta. O resto eram transições CSS de opacidade. |
| "Texto torto" e o check solto | O `InlineEdit` do Arc, com ícone de confirmação, no lugar de um campo simples. |
| Dock minúsculo numa tela de 2000px | Tamanhos fixos em px, pensados para 1280px. |

**Causa de fundo:** montei peças prontas sem desenhar a composição, e verifiquei por screenshots reduzidos em vez de usar o app em tamanho real.

## Padrão de qualidade (vale daqui em diante)

Nada é mostrado antes de passar por tudo isto:

1. **Uma régua de alturas:** controles com 32, 40 ou 48px (`sm`, `md`, `lg`), e tudo numa linha usa a mesma.
2. **Nunca card dentro de card:** grupos usam linhas finas (`List`/`Row`). Opções de um item ficam agrupadas com ele, sem linha no meio.
3. **Destrutivo é discreto:** ícone fantasma que aparece no hover da linha e pede confirmação no próprio botão (`ConfirmButton`), sem diálogo e sem vermelho em repouso.
4. **Nada aparece ou some sem transição:** todo elemento condicional passa por `AnimatePresence` com os presets de `lib/motion.ts` (`reveal`, `calm`, `glide`).
5. **Sem `filter` acima de vidro:** transições de camadas que contêm vidro usam só opacidade, deslocamento e escala.
6. **Tamanho real:** testar a 1200×760 e a 1920×1000, nos dois temas, usando de verdade: clicar, digitar, criar, apagar, esperar o repouso.

## O que mudou

- **Escopo:** só a Névoa, em claro e escuro, bem feita. A Noite e o Caderno voltam depois, em cima de uma base aprovada.
- **Primitivas próprias** em `components/ui/`:
  - `Button`, com variantes e régua de alturas;
  - `Tabs`, com o indicador deslizando por mola;
  - `Toggle`;
  - `List`/`Row`;
  - `Digits`, onde cada dígito sobe e assenta com desfoque e só os que mudam se mexem;
  - `ConfirmButton`, que pede confirmação no próprio botão.
- **Do Arc ficaram só três peças de comportamento complexo:** `Popover`, `Tooltip` e `ElasticSlider`. O painel virou Radix Dialog com Motion.
- **Tokens semânticos novos:**
  - em `atmospheres.css`: `--ink` (3 níveis), `--hairline`, `--fill-*`, `--glass-*` e `--accent*`;
  - os tokens do Arc passaram a ser derivados desses;
  - no escuro, o vidro tem saturação baixa, para não puxar o vermelho da foto.
- **Escala fluida:** `html { font-size: clamp(15px, 0.5vw + 8.5px, 18px) }`, para o app crescer em monitores grandes.
- **Dock:**
  - os espaços têm ícone e nome;
  - som: play/pause num clique, popover com grade de sons e volume, barras animadas enquanto toca;
  - claro/escuro com troca de ícone animada e acesso às configurações;
  - some em repouso só com opacidade e deslocamento.
- **Pomodoro:**
  - dígitos animados e campo de tarefa simples;
  - controles: botão principal largo, e pular/reiniciar como ícones da mesma altura, com reiniciar em dois toques;
  - ao recolher, o vidro e os controles esmaecem no lugar e os números não se mexem.
- **Respiração:** um orbe de vidro mais translúcido, com brilho no topo e um toque de lavanda; o rótulo e a contagem ficam dentro dele.
- **Painel de configurações:**
  - três abas (Este espaço, Espaços, Aparência), cada uma cabendo na tela, e o conteúdo entra suavemente ao trocar de aba;
  - nome e ícone do espaço editáveis, widgets com opções que abrem animadas embaixo de cada um;
  - criar um espaço vai direto para o nome selecionado, com um ícone ainda não usado;
  - apagar um espaço fica no hover e pede confirmação.
- **Dev:** editar um store recarrega a página. O HMR criava uma segunda cópia do store, e parte do app ficava ligada à antiga.

## Fluxos verificados no navegador (1200×760 e 1920×1000)

- Repouso e retorno: o dock some e volta; o pomodoro recolhe e expande.
- Pomodoro: iniciar, pausar, recolher (claro e escuro), pular e reiniciar com confirmação.
- Som: abrir o popover, escolher um som (toca), barras animando, pausar.
- Configurações:
  - abrir, trocar de aba, ligar e desligar widgets (as opções abrem e fecham animadas);
  - criar um espaço, nomear, apagar com confirmação;
  - alternar claro e escuro.
- Troca de espaço pelo dock e pelos atalhos 1, 2 e 3.

## O que ainda falta (honestamente)

- **Celular:** a composição de coluna e o bottom sheet não existem ainda.
- **Contraste:** remedir com os fundos definitivos (item 4).
- **Bundle:** 192KB gzip. Otimizar no item 6.
- **Halo sobre fundos claros:** o `.on-scene` vira uma mancha escura em gradientes claros (item 4).

## Status e próximos passos

**26/11/2026:** o Bruno aprovou a direção ("agora sim temos um protótipo... não é perfeito, mas é uma boa direção"). O item 3 continua em cima desta base, nesta ordem:

1. **Polimento e teclado:** os ajustes finos que o Bruno apontar ao usar, e setas navegando dentro de abas, sons e ícones (foco itinerante).
2. ↪ **Ícones próprios: adiados para o item 7 (logo)** (26/11/2026). Desenhei 28 ícones (linha 1.6, um tom "névoa" translúcido) e uma revisão deles, mas lado a lado o Lucide ficou mais fluido e mais próximo da estética buscada:
   - o Lucide sugere com formas abertas e gesto (vento na chuva, pássaro em movimento, concha em espiral);
   - os meus eram silhuetas fechadas, simétricas e preenchidas, pesadas para uma interface de vidro;
   - um conjunto próprio só faz sentido derivado de uma identidade, que ainda não existe.

   **Decisão:** o app volta exatamente ao Lucide de antes (traço 1.6, 20px na grade de sons; 28px ficou grande demais com o Lucide). Os desenhos rejeitados estão guardados localmente em `.icon-work/rejected-v1/` (fora do git), como referência do que não fazer.
3. ✅ **Widgets que faltam** (26/11/2026):
   - **Fundo por espaço:** faixa de miniaturas em "Este espaço", com rolagem horizontal pela roda, setas e um anel de acento que desliza até a escolhida.
     - A cena faz um crossfade lento (0,9s) e só mostra a foto nova depois que ela carregou.
     - Só vira base uma foto que terminou de entrar, então trocar rápido nunca deixa a cena vazia.
     - Em dev, a faixa usa os 33 fundos do v1, em `media/legacy/` (fora do git), com miniaturas de 320×200. O item 4 troca o catálogo e a interface fica igual.
   - **Lembretes:** uma frase sua por vez, direto na cena (L1), com o tipo num rótulo pequeno.
     - Troca devagar a cada fase do pomodoro ou a cada 10 minutos.
     - No hover aparecem "próximo" e "editar", em pílulas de vidro (texto branco solto some em fotos claras).
     - Editar abre a lista ali mesmo, num popover: o texto se edita no lugar, os tipos abrem na linha em uso e apagar pede confirmação. Os vazios saem quando o popover fecha.
     - Nas configurações fica só mostrar ou esconder, com a contagem de lembretes.
     - Sem posição configurável, como a citação e o relógio: a composição decide.
   - **Achado nos testes:** em fundos claros (gradientes rosa e pastel), o halo escuro atrás do texto da cena (`.on-scene`) vira uma mancha. Isso entra no item 4, junto com a medição de contraste nos fundos definitivos.
   - **Revisão do Bruno (26/11/2026), corrigido:**
     - **Vidro que demorava a borrar** (dock, pomodoro): no Chrome, um ancestral com opacidade < 1 vira "backdrop root" e o `backdrop-filter` dos filhos para de ver a foto até a animação acabar. Agora os contêineres animam variáveis (`--space-fade`, `--item-fade`, `--self-fade`) e só as folhas (`.fade`: o vidro e o texto) aplicam a opacidade. A regra do padrão de qualidade "sem filter acima de vidro" vale também para opacidade.
     - **Fundos:** a faixa lateral (rolagem escondida) virou uma grade de 3 colunas, rolando com o painel. Fechada mostra duas linhas e um "Show all"; abre sozinha se a escolhida estiver mais para baixo.
     - **Anéis de foco cortados:** o `Reveal` (componente novo) só corta o conteúdo enquanto anima; parado, o overflow fica visível. O popover de lembretes ganhou folga em volta da lista.
     - **Sombra atrás dos textos da cena:** o halo escuro saiu. No lugar entrou a tinta adaptativa (`lib/sceneTone.ts`): mede a foto atrás de cada texto e escolhe tinta clara, tinta escura ou clara com uma sombra difusa mais forte, para fundos mistos.
     - Os 8 ícones de espaço ficam numa grade de 8 colunas e não quebram linha com a barra de rolagem.
   - **Layout livre com grade magnética** (aprovado e implementado em 26/11/2026). Substitui as 5 zonas, cujas animações eram ruins: as linhas da grade eram compartilhadas, um canto mexia no outro, e trocar de zona remontava o widget.
     - **Modelo:** cada widget tem `place` (um cruzamento de uma grade 12 × 8, em frações da área útil) e `size` (S/M/L). A âncora vem do terço em que o ponto cai: perto da direita, o widget se prende pela borda direita e o texto se alinha à direita. Os dados antigos migram na v2 do store (`position` → `place`), com teste.
     - **Palco** (`app/Stage.tsx`): posição absoluta, então nada empurra nada. Toda mudança de lugar (arrastar, setas, reset, achar lugar livre) passa por um só FLIP: mede onde estava e onde ficou, e uma mola leva a diferença a zero. Entrada e saída esmaecem e escalam no lugar. Medido no navegador: ao desligar a respiração, os outros widgets não mexeram nem um pixel.
     - **Sem sobreposição:** quem aparece ou cresce em cima de outro vai para o lugar livre mais próximo e, se não couber, diminui um tamanho. Ao abrir, um dado antigo sobreposto se resolve (o que vem depois na ordem cede).
     - **Modo de arranjar** (botão no dock ou `E`; sai com `Esc`, `E` ou "Done"):
       - aparecem uma grade de pontos e um contorno em cada widget;
       - arrastar mostra onde o widget vai cair (contorno em acento) e as guias quando ele se alinha a outro ou ao centro;
       - Tab escolhe um widget, as setas movem uma casa e Shift move três;
       - no hover aparecem os tamanhos S/M/L;
       - a barra com "Reset" e "Done" fica no lugar do dock, que some, então nunca cobre um widget.
     - **Grade pura e testada** (`app/layout/grid.ts`): âncora, retângulo, encaixe, lugar livre e passo do teclado.
     - **Bug achado e corrigido:** o `<main>` tinha `overflow: hidden`, e ao focar algo perto da borda o navegador rolava o app inteiro para o lado. Agora é `overflow: clip`.
     - **Limites conhecidos:**
       - numa janela bem menor, widgets podem se sobrepor (as posições escalam, mas o app não empurra ninguém sozinho fora dos casos acima);
       - arrastar ainda não funciona no celular, que é o próximo passo (coluna e bottom sheet).
   - **Duas revisões do Bruno sobre o layout livre (26/11/2026), corrigidas e medidas quadro a quadro:**
     - **Balanço ao soltar:** o FLIP usava `MotionValue.set`, que registra velocidade. Um salto de centenas de px em zero segundos virava uma velocidade enorme herdada pela mola. Agora usa `jump`.
     - **Botões de dentro voando ao soltar** (o "Start focus", o indicador S/M/L): a animação de `layout` do Motion mede a página, então ver o widget mudar de lugar animava cada filho. `layoutRoot` não resolveu. Agora nada dentro do palco usa `layout`:
       - `Tabs` mede o botão escolhido e desliza o fundo;
       - `ConfirmButton` anima só a largura;
       - o botão principal do pomodoro não precisa animar.
       - Medido: o botão ficou a 154,266 px do vidro em todos os quadros do arrasto.
     - **Trocar o tamanho escorregava de baixo para cima:** o FLIP comparava retângulos, e o canto superior esquerdo muda quando o tamanho muda. Agora compara o ponto da grade (calculado com o tamanho atual), e a troca de tamanho cresce a partir da âncora com uma escala de 0,45s. Medido: o centro ficou parado durante toda a troca.
     - **Reset amontoava widgets:** cada espaço tem um lugar inicial próprio para cada widget, inclusive os desligados. A regra "ninguém em cima de ninguém" vale sempre: depois de um reset, ao redimensionar a janela (o palco renderiza de novo) e com dado antigo.
     - **Switch:**
       - desliza com CSS (`translate-x`), sem a animação de `layout` (que pulava com a linha ao lado abrindo) e sem a mola em `rem`;
       - a linha inteira é um `<label>`, então clicar no texto liga e desliga.
     - **Painel:**
       - fundos fechados por padrão, com "Show all" como link ao lado do título e a escolhida sempre à vista;
       - na lista de espaços, o atual fica preenchido e diz "Current", e a lixeira fica sempre visível numa coluna própria, com "Delete" em vermelho ao confirmar;
       - "Restore default spaces" virou uma linha com explicação e botão;
       - o campo de nome não volta a ser selecionado ao trocar de aba;
       - o `Reveal` não corta mais quando abre sem animação (era o canto reto das linhas).
     - **Barra do modo de arranjar:** mais espaço, texto secundário legível e as teclas desenhadas como teclas.
     - **Tinta da cena:** mede de novo assim que o tema muda (observa o `data-theme`).
     - **Fundos por espaço:** já eram individuais, mas todos começavam iguais. No protótipo, Focus e Relax já começam com fundos próprios.
   - **Terceira revisão do Bruno (26/11/2026), corrigida:**
     - **Troca de tamanho padronizada:** a escala da rodada anterior só servia para o relógio. Os outros widgets não mantêm a proporção entre S, M e L (o lembrete cresce 26% na largura e 6% na altura, porque o rótulo e os botões não crescem), então qualquer escala única encolhia um lado antes de crescer, ou pulava. Agora o tamanho é contínuo (`lib/widgetSize.ts`): o palco põe `--k` (0 = S, 1 = M, 2 = L) em cada widget e anima o número, e cada medida do widget é interpolada a partir dele (`sized(s, m, l)`). O layout de verdade vai de um tamanho ao outro, a partir da âncora. O tamanho final é medido antes da animação, para a regra de sobreposição. Medido: lembrete 145 → 146 → 152 → 184 px, citação 500 → 468 → 433 → 330 px, com o canto da âncora parado.
     - **Tamanhos de um widget roubando o clique do vizinho:** apagados, os S/M/L continuavam clicáveis por cima do widget de baixo. Agora não pegam clique enquanto invisíveis, aparecem só com o mouse em cima ou com foco de teclado (clicar num tamanho não os deixa abertos), e o widget sob o mouse fica por cima dos outros.
     - **"Delete" e a lixeira voando:** o ícone que saía ficava preso à borda esquerda do botão, que andava enquanto ele crescia. Agora os dois rótulos ficam empilhados e centrados e trocam com um esmaecer de CSS. A largura é lida com `offsetWidth` no clique e aplicada direto no elemento (um `width: auto` em linha deixava o botão de ícone estreito).
     - **Switch:** anima mesmo com "reduzir movimento" (o sistema do Bruno está com as animações desligadas no GNOME), porque é um deslize curto no lugar. A linha deixou de ser um `<label>`: um <label> em volta de um <button> repassa o clique sozinho, o que varia entre navegadores e pode acionar o switch duas vezes (ele piscava entre ligado e desligado). Agora a linha repassa o clique de forma explícita, só quando ele não caiu num controle. Medido com cliques reais: uma troca por clique no botão, na bolinha e no texto.
     - **Switch piscando (causa achada):** gravei quadro a quadro, por screencast do DevTools, uma janela do Chrome com GPU e os dados do Bruno (tema escuro), clicando de verdade. Em cerca de 1 a cada 5 cliques (13 em 72), no quadro em que a transição termina o switch reaparecia por um quadro no estado anterior. O estilo calculado da página, lido no mesmo quadro, nunca voltava: o defeito é do desenho. O Chrome roda transições de `background-color` na GPU, e ao devolver o valor final às vezes desenha a cor inicial. A cor de "ligado" virou uma camada que esmaece por opacidade. Depois: 0 em 32. Dar ao switch uma camada própria (`will-change`) não resolvia, e o Chrome sem GPU (headless) não mostrava o defeito.
     - **Outras transições de cor de fundo** (ícones do espaço, linhas da lista de espaços trocando o espaço e a cena, hover de botão): gravadas do mesmo jeito, 12 trocas cada, nenhuma piscou. Ficaram como estão.
     - **Lembretes nas configurações:** saiu a frase "edit on the screen", que explicava um caminho em vez de oferecer um. A lista editável no painel foi testada e descartada (o editor do popover, espalhado numa lista de configurações, não deixava claro onde um lembrete começa e termina). Ficou só a contagem ("2 reminders", ou "None yet"), sempre visível: como a citação, o painel liga e desliga e os lembretes se editam na tela, onde aparecem.
     - **Animações dos lembretes (widget e editor):**
       - a fileira "próximo / editar" aparecia e sumia sem animar: o primeiro lembrete (ou o último apagado) fazia o widget, e o popover ancorado nele, pular 44px. Agora entra e sai abrindo a altura (`Reveal`);
       - a troca de frase deixava a célula com a altura da maior das duas até o fim e depois pulava. Agora a frase que sai deixa o fluxo (`popLayout`) e a altura anima (`AutoHeight`, novo, que escreve a altura direto no elemento no instante da medida; com MotionValue o primeiro quadro saía com a altura nova inteira);
       - no editor, o tipo e as opções de tipo trocavam por cima um do outro (`popLayout`); agora fecham e abrem a altura juntos;
       - a lista só rola (e mostra barra) quando o conteúdo parado passa do limite; antes a barra piscava com o que sobrava por um instante durante as animações.
       - Nada é cortado dos lados durante as animações: `AutoHeight` e `Reveal` cortam só na vertical (`overflow-y: clip`; `hidden` cortava dos dois lados, e o "Add a reminder" saía cortado à direita). A fileira de botões abre o espaço sem cortar (`Reveal clip={false}`): o botão esmaece inteiro no lugar.
       - Medido na tela (gravação da GPU): o popover desce 78 → 84 → 93 → 103 → … → 136 px ao digitar o primeiro lembrete e sobe 136 → 132 → 122 → … → 78 ao apagar o último, sem voltar nem pular.
     - **Regressão corrigida na mesma rodada:** ao deixar os S/M/L sem clique enquanto invisíveis, o vão de 8px entre o contorno e eles perdia o hover, e os tamanhos sumiam no caminho do mouse. O vão agora é padding dos próprios tamanhos. Testado com o mouse andando em passos curtos até os botões, nos dois lados (embaixo do lembrete, em cima do relógio), e com cliques seguidos.
4. **Celular** (aprovado e implementado em 27/11/2026):
   - **Antes, medido a 375×812:** o dock tinha 603px e jogava som, tema, arrumar e configurações para fora da tela; o pomodoro L tinha 450px e passava 37px de cada lado; a grade espremida empilhava tudo na metade de cima.
   - **Composição** (`app/CompactStage.tsx`, `lib/useLayoutMode.ts`): coluna em pé, linha deitado (ver 03a). O tamanho troca animando o `--k` por CSS (registrado com `@property`). A largura máxima vem de `--fit: 100cqw`: `100%` desabava dentro de widgets que tomam a largura do conteúdo (o orbe virava 88px).
   - **Ordem do celular à parte:** `space.compact` (ordem e tamanhos), store v3. Regras puras e testadas em `app/layout/compact.ts`.
   - **Dock compacto** (263px): o espaço atual abre a lista de espaços num sheet, o som toca e pausa e abre a escolha do som num sheet, e as configurações. Tema e arrumar ficam nas configurações.
   - **Sheets** (`components/ui/Sheet.tsx`, sobre o Dialog do Radix): configurações, espaços, som, editor de lembretes e arrumar sobem de baixo, até 88% da altura, e fecham arrastando a alça para baixo.
   - **Arrumar no celular:** uma lista; arrastar pela alça reordena, e cada linha tem S/M/L. Reset limpa o layout do celular.
   - **Toque:** os botões do lembrete aparecem quando a tela está acordada (não há hover).
   - **Achado e corrigido:** os dígitos do pomodoro L quebravam em duas linhas ("25:0" / "0") na coluna; agora encolhem para caber e nunca quebram. O relógio também.
   - **Medido:** a 375×812 e a 320×640 nada passa da largura; deitado (812×375) os dois widgets cabem acima do dock; reordenar, tamanho, Reset e o deslize funcionaram com o mouse do navegador; no computador, nada mudou (grade, dock completo, pomodoro L 450×341).
   - **Bordas da coluna:** a rolagem acabava 24px abaixo do topo (a margem do palco), e o widget era cortado por uma linha reta no meio da cena. Agora a coluna rola até a borda da tela (as margens ficam dentro dela), e o widget que sai pelo alto ou chega no dock esmaece conforme sobra menos dele à vista (`--edge-fade`, aplicado pelas folhas `.fade`). Sem máscara de gradiente: uma máscara num ancestral apagaria o desfoque do vidro.
   - **Limites:** o deslize não mostra o próximo espaço vindo junto com o dedo (troca ao soltar, com o esmaecer de sempre); tablets em pé (640px ou mais) usam a grade.
5. **Outras atmosferas** (feitas, 30/11/2026; aguardando a aprovação do Bruno). Nomes em inglês, como o app: **Haze** (a Névoa), **Nocturne** (a Noite) e **Étude** (o Caderno), da música: peças de clima e de estudo.
   - **Base (feita):** os componentes passaram a ler tudo o que uma atmosfera muda.
     - Cantos: `rounded-ui-control`, `-field`, `-card` e `-panel`, a partir de `--shape-*`. O que é redondo por natureza (bolinha do switch, orbe, pontos) continua redondo.
     - Material por papel: vidro dos controles, superfície do instrumento (`.glass-instrument`, pode virar só um fio), painel (`.glass-strong`), orbe (`--orb-*`) e textura (`--glass-texture`: grão de papel, quadriculado).
     - Fontes: `--font-glance` (relógio, timer) e `--font-display` (citação, lembretes), carregadas só quando a atmosfera é escolhida.
     - Movimento: `lib/motion.ts` lê o caráter da atmosfera (fluido, seco, quieto): duração e desfoque.
     - A Haze virou a base (`:root`) e ficou igual: medido o raio do pomodoro (30px), botões, vidro e fontes. Só os ladrilhos de som e o campo do lembrete passaram ao canto das outras linhas (12px).
   - **Duas rodadas descartadas (27/11/2026):** seis variantes feitas trocando tokens (cor, fonte, canto) e depois a Haze recolorida com brilho, halo de luz e um plano de papel creme pautado. O Bruno reprovou as duas: sem identidade, e os padrões estão no catálogo de "slop" (https://impeccable.style/slop/).
   - **Terceira rodada, descartada (29/11/2026):** a foto inteira numa cor só (duotone do StandBy, gravura pontilhada da Low-tech Magazine) com papéis colados por cima. Reprovada: a Nocturne parecia jogo de terror e a Étude deixava a tela inutilizável. Lição: nunca filtrar nem destruir a cena; não aplicar uma referência ao pé da letra.
   - **Quarta rodada, aprovada (30/11/2026):** protótipo à parte (fora do app, mesmas cenas, 1440×900), seis direções, eliminadas pelo que aparecia na tela. Princípio: a cena e o lugar dos widgets são da pessoa; a atmosfera muda a tipografia, o material e a forma dos instrumentos. Descartadas: mudar o layout (tudo no pé da tela; grade suíça no canto), vidro fumê com anel dourado (cara de app de meditação), folha com régua (serifa igual à da Nocturne), Nocturne sem cartão (some em cena clara), crepúsculo com véu azul (lavava a foto).
     - **Nocturne**, para as horas tardias: EB Garamond (serifa de livro; antes Newsreader) nos números e frases, Inter Tight na interface; rótulos em caixa-alta espaçada. Material de tinta azul-noite (escuro) ou cinza-lua (claro), quase opaco, sem brilho no topo; cantos médios (22px no cartão). No escuro a foto desce para 60% e o botão principal é tinta, não cor; no claro a foto fica como está. Movimento quieto: só esmaece, 15% mais devagar.
     - **Étude**, para sessões de estudo: Schibsted Grotesk (grotesca de jornal) em tudo; superfícies opacas, sem vidro (branco de folha, não creme; grafite no escuro); verde de luminária de biblioteca só no tempo e na ação principal; cantos de 18px. O pomodoro vira a sessão de estudo (`instrument: "session"`): o assunto como título, o disco de tempo (`features/pomodoro/Dial.tsx`, o que falta como área, como os timers de sala de aula; o disco inteiro é a fase) ao lado dos números, e "Session 1 of 4". A data ganha a semana do ano (ISO). Movimento seco.
     - **Seletor** (`app/AtmospherePicker.tsx`): três ladrilhos pequenos lado a lado, só com o nome (sem frase: se precisa explicar, a miniatura falhou). Cada faixa é a foto deste espaço com o tratamento da atmosfera, no tema atual, e o pomodoro dela em miniatura, medido em `cqw` (a mesma composição em qualquer tamanho). As prévias usam os tokens reais: os seletores de `atmospheres.css` valem em qualquer elemento com `data-atmosphere` (por isso a Haze declara tudo o que as outras declaram).
     - **Linguagem dos componentes: tentada e desfeita (30/11/2026).** Abas sublinhadas, botões e interruptores de contorno na Nocturne, bloco de tinta nas abas da Étude e um mostrador com marcas na respiração da Étude. O Bruno reprovou: a Nocturne virou uma Haze piorada, a Étude ganhou cartão dentro de cartão, a respiração deixou de ser uma bolha e o texto saía dela, e as abas da Étude escura ficaram com texto ilegível. Voltou ao que foi aprovado no protótipo. A falha de processo: revisei em quadros reduzidos, não em recortes no tamanho real. Desde então, cada peça é conferida num recorte 1:1.
     - **Respiração:** sempre uma bolha que cresce e encolhe. Na Nocturne, entre duas órbitas finas (o fôlego vazio e o cheio); na Étude, no material dela, translúcido.
     - **Painel por atmosfera (30/11/2026).** A primeira versão (títulos de 21–34px, pesos 650 na Étude, abas soltas, sem fios nem superfícies, fundos em luas pequenas) foi reprovada: perdeu as qualidades básicas da Haze. A regra que ficou: a escala, o contraste a serviço da hierarquia, as superfícies (abas segmentadas, linha escolhida preenchida), os fios que agrupam e uma cor só para o escolhido são os da Haze; a atmosfera muda a letra, a cor e o material por cima. Medido: mesmos tamanhos, mesmo número de superfícies e fios em cada aba; contraste do texto secundário 5,4–5,6 (a Haze tem 3,9).
       - Nocturne: "Settings" e o nome do espaço na serifa (21–22px, porque a serifa fina parece menor); os espaços na serifa, abertos pela foto num círculo.
       - Étude: pesos médios descem para 460 (a Schibsted pesa mais que a Figtree no mesmo número); os espaços abertos pela foto num retângulo; a duração com a régua 5, 30, 60, 90.
       - Corrigido junto: o "X" do painel e do sheet abria com o anel de foco aceso; o anel da atmosfera escolhida era cortado na última coluna.
     - **Painel, forma própria (30/11/2026, aprovado):** Nocturne em páginas de tinta (grupos em blocos mais fundos, abas na serifa); Étude em fichas com contorno e teclas físicas (abas, ícones, Light/Dark e o dock), a escolhida afundada com uma luz verde acesa, como a do Caps Lock; régua com marca a cada 5 minutos.
     - **Tela principal (30/11/2026):** dock na linguagem de cada uma (faixa de tinta e serifa; painel de teclas com luz); respiração com bolha translúcida nas duas (órbitas na Nocturne; contorno de ficha e contagem em mostrador na Étude); pomodoro da Nocturne como página (o tempo em cima, a tarefa e os botões num bloco de tinta); botões do pomodoro da Étude como teclas; relógio da Étude mais leve (380).
     - **Em aberto (resolvido em 30/11, na rodada da tela principal):** a Nocturne ainda parece próxima demais da Haze na tela principal, e a Étude ainda não transmite o conceito de estudo fora do pomodoro.
     - **Sessão da Étude, refeita:** o disco à esquerda e, à direita, os números, a legenda e os botões, na altura do disco (antes o botão ficava sozinho embaixo, com vazios à direita).
     - **Rótulo da fase:** ao trocar (Focus, Short break), o que saía virava `absolute` em relação ao cartão e voava para o lado. Agora o que sai e o que entra dividem uma célula da grade, e a largura dela anda até a do novo (medida com ResizeObserver, porque a fonte pode chegar depois); medido quadro a quadro, a linha centrada desliza sem salto. O "· paused" saiu do rótulo: o botão "Resume" já diz isso.
     - **Troca** (`lib/atmosphere.ts`): baixa as fontes da nova e faz um crossfade da tela inteira (View Transitions, 520ms, o mesmo do tema); o palco não remonta. Sem suporte ou com "reduzir movimento", troca direto. O `index.html` aplica a atmosfera salva antes da primeira pintura (antes forçava o nome antigo), e o `main.tsx` espera até 0,5s pelas fontes dela.
     - **Achados e corrigidos:** o dois-pontos tabular da Schibsted abria um vão ("10 :37"); a serifa da Nocturne tem números mais altos que a caixa de 0,9 e as células do timer cortavam o topo no celular; o orbe da respiração virava um disco chapado no escuro; recolhida, a sessão deixava texto demais na cena (cabeçalho e legenda agora esmaecem).
     - **Medido:** contraste do texto terciário ≥ 5,0 nos dois temas das duas (a Haze tem 4,4); a Haze ficou idêntica (0 pixels no pomodoro e no lembrete; 16 pixels de antisserrilhado no canto do dock); celular em pé e deitado, painel, popovers, editor de lembretes, arrumar e "Reduce transparency" conferidos nos dois temas.
   - **Rodada da lua (30/11):**
     - **Nocturne, serifa:** EB Garamond no lugar da Newsreader, escolhida pelo Bruno depois de provar as seis no app. Não tem pesos abaixo de 400, então os números usam 400.
     - **Pomodoro da Nocturne com forma própria:** uma lua no topo mostra o que falta. Começa cheia, mingua durante o foco e cresce de volta na pausa. Embaixo dos números fica um verso em itálico ("Focus · 2 of 4"), e a tarefa é escrita numa linha de caderno. No claro, a parte acesa da lua é clara e o lado escuro leva a tinta. A variação com quatro luas pequenas, uma por sessão, foi descartada: no tamanho real elas viravam pontinhos.
     - **Repouso:** o pomodoro não recolhe mais. Com o timer correndo e o mouse parado, só o dock some; o vidro, a tarefa e os controles ficam.
     - **Étude:**
       - As teclas no escuro ganharam face mais clara que o painel, um fio de luz na quina de cima e a borda de baixo sólida.
       - O cabeçalho do pomodoro saiu da caixa alta.
       - O botão principal ocupa a largura da coluna.
       - As teclas de técnica da respiração têm a largura do nome e não vazam mais do painel.
     - **Slider:** o balão acompanha o arraste quando o dono só escuta o commit.
   - **Rodada da tela principal (30/11), aprovada; fecha o item 3:**
     - **Nocturne:**
       - A data traz a lua de hoje no fim da linha, com a fase real (`lib/moonPhase.ts`, com teste contra luas novas e cheias conhecidas). É a mesma `Moon` do pomodoro, e sobre cena clara a parte acesa fica clara.
       - A data é Garamond romana, um pouco maior: o itálico fino sumia sobre grama e céu.
       - O autor e o tipo do lembrete ficaram em itálico ("— Swami Vivekananda").
     - **Étude:**
       - Uma régua do dia embaixo da data (`features/clock/DayRuler.tsx`), no desenho da régua do painel: marca por hora, número a cada seis e o agora em verde. O número some quando o agora passa por cima.
       - A citação virou nota de rodapé, com a chamada ¹ e a fonte embaixo de um fio curto.
       - O tipo do lembrete tem a luz verde das teclas.
     - **Nas três atmosferas:** o tipo do lembrete saiu da caixa alta espaçada (estava no catálogo de slop).
     - **Fica para o item 4:** em cenas muito claras, a citação e o autor perdem legibilidade. Remedir o contraste e corrigir o halo com os fundos definitivos.
