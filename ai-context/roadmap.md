# Nova: roadmap da repaginada

Como funciona: quando o Bruno disser **"próximo"**, a gente começa a discutir o primeiro item com status `pendente`. Esse item passa para `em andamento`, e o anterior vai para `feito`. As decisões tomadas em cada item ficam anotadas logo abaixo dele.

Status: `pendente` · `em andamento` · `feito`

---

## 1. Fundação: nova stack, só frontend · `feito`

Recomeçar do zero, sem banco de dados e sem landing page (a raiz abre direto o app). Deploy na Cloudflare.

Plano detalhado: [01-fundacao.md](01-fundacao.md)

- Mover o código atual para uma pasta de referência (ex.: `legacy/`) e manter o mesmo `.git` e o mesmo remote.
- Escolher a stack nova. O Next.js deixa de fazer sentido sem backend (ex.: Vite + React, todas as dependências atualizadas).
- Definir o escopo sem backend. Saem Prisma, NextAuth, Resend, UploadThing, as rotas de API, as server actions, sign-in, verify-email e reset-password. Decidir o que acontece com a página de pricing e o plano "Supernova" (hoje existe só a migration `stripe`, sem nenhum código).
- Definir onde ficam os assets que hoje estão em `utfs.io` (UploadThing), já que essa conta deixa de existir. **Decidido:** vão junto com o deploy, em `src/assets/`; sem R2.
- Decidir o que acontece com landing, termos e privacidade (sem conta, a política de privacidade fica bem mais simples).

## 2. Arquitetura de estado e persistência · `feito`

Desenho e decisões: [02-estado.md](02-estado.md)

Hoje a mesma informação é gravada em três lugares, à mão: `setState`, depois `localStorage`, depois a fila de changes.

- Uma única fonte de verdade, com persistência automática (ex.: store com middleware de persist), versionamento e migração de schema.
- Remover o contexto gigante (`SpaceContext`, com ~30 campos), o Zustand duplicado do som ambiente e o reducer e o store de ciclos que coexistem.
- Modelo de dados limpo e aninhado por widget, com espaços que não dependem de IDs fixos 1, 2 e 3.
- Preservar o progresso local de quem já usa (migrar as chaves antigas do localStorage, se fizer sentido).

## 3. Design: de "edgy/neon" para calmo de verdade · `concluído`

Fundamentos (propósito, contextos, princípios, camadas, temas): [03a-fundamentos-de-design.md](03a-fundamentos-de-design.md). Primeira rodada de direções (pausada): [03-design.md](03-design.md)

A proposta era clean, calma e tranquila. Na prática, a UI usa pretos muito escuros e cores neon (o `--primary` é um ciano a 100% de saturação), e o pomodoro tem cara de "gamer".

- Nova paleta (claro e escuro), tipografia e tokens.
- Repensar os componentes principais: pomodoro, relógio, sidebar e tabs.
- Reduzir a quantidade de fontes (hoje são 5: inter, open, montserrat, delius, countdown).

**Fechado em 30/11/2026:** três atmosferas (Haze, Nocturne e Étude), cada uma com tipografia, material, forma e movimento próprios, no claro e no escuro, no computador e no celular. O histórico das rodadas está em [03b-prototipo.md](03b-prototipo.md).

## 4. Imagens e ilustrações · `em andamento`

- ~~Trocar os fundos gerados por IA~~ **feito**: 44 fotos do Pexels escolhidas pela atmosfera (licença Pexels, uso comercial livre). Decisão: seguir com fotos, não ilustrações. Créditos não aparecem no app (a licença não exige); o link de cada foto fica no catálogo.
- ~~Contraste do texto na cena~~ **conferido**: a tinta adaptativa (`sceneTone`) segura bem nas fotos mais claras (Garden Cafe, Cherry Canal, Log Cabin), nos dois temas.
- ~~Telas de estado~~ **feito**: página não encontrada (qualquer caminho além de `/`) e erro inesperado (error boundary no lugar da tela branca), com ilustrações do Notioly (pack comprado; zip em `media/`, só as usadas entram no repositório). `?crash` mostra a tela de erro no desenvolvimento.

## 5. Sons · `feito`

- ~~Tamanho, demora e loop~~ **feito**: `pnpm sounds` gera, dos originais em `media/sounds/`, Opus em WebM (0,8–1,5 MB) e AAC de reserva, com o volume igualado (os originais iam de -34 a -11 LUFS; agora -26 o ambiente, -18 o alarme). O som salvo pré-carrega ao abrir o app. O motor cruza duas vozes no fim do loop (sem corte), cruza ao trocar de som, entra e sai suave no play/pause, e o volume passa por Web Audio (funciona no iOS).
- ~~Qualidade dos sons~~ **feito**: catálogo novo escolhido de ouvido (Mixkit e Pixabay, licenças sem crédito, e um brown noise gerado por nós). 12 ambientes: Rain, Tropical Rain, Ocean Waves, Beach, River, Forest, Fireplace, Café, Underwater, Wind & Snow, Space, Brown Noise. 8 alarmes: Soft Bell, Achievement, Chimes, Bike Bell, Sleigh Bells, Gong, Harp, Rooster. Cada ambiente foi cortado onde o volume do fim bate com o do começo (emenda ≤ 2 dB); origem e corte em `media/sounds/sources.json`.
- ~~Alarme do pomodoro~~ **feito**: no painel, dentro do Pomodoro, liga e desliga o alarme, escolhe o som (com prévia ao clicar) e quantas vezes toca (1, 2 ou 3).

## 6. Performance · `feito`

- ~~Carregamento dos backgrounds~~ **feito**: AVIF em 1280/1920/2560 com WebP de reserva via `srcset`, prévia de ~24 px por foto, pré-carga dos fundos dos outros espaços depois que a cena assenta. Gerado por `pnpm backgrounds` a partir de `media/backgrounds/`.
- ~~`public/` de 20MB~~ **resolvido na v2**: hoje tem ~12KB (só ícones do app); fotos e sons são assets do Vite com hash.
- ~~Bundle~~ **feito**: uma lib de ícones só (lucide) e só `motion`. O painel de ajustes virou chunk separado (`lazy`), carregado quando abre. JS inicial ~236KB gz, dominado por react-dom, motion e zod.
- ~~Re-renders~~ **conferido**: com o Pomodoro rodando, só ele re-renderiza (1×/s); relógio, citação, dock e cena ficam parados.
- **Som**: a pré-carga do som salvo espera 4 s (não disputa banda com fundo e código) e é pulada em conexão lenta ou com economia de dados.
- Lighthouse (build de produção): mobile 91 (FCP 2,5 s, LCP 3,0 s, TBT ~0, CLS 0,004, 624KiB na carga), desktop 100 (FCP 0,5 s, LCP 0,7 s, 964KiB). O FCP mobile é limitado pelo JS inicial na rede 4G simulada.

## 7. Logo nova · `feito`

- ~~Logo~~ **feito**: uma logo por atmosfera, desenhadas à mão em SVG (grade de 32, sem IA generativa), escolhidas em duas rodadas de opções (`.icon-work/logo/`). Haze: **Lente** (dois círculos em tons diferentes, o encontro cheio). Nocturne: **Gibosa** (anel fino e a lua quase cheia pelo terminador). Étude: **Quadrante negativo** (quadrado cheio com um quarto de círculo recortado). Ficam em `public/logo/<atmosfera>.svg`, com a cor de acento de cada uma e versão clara/escura pelo `prefers-color-scheme` do próprio SVG.
- ~~Favicon~~ **feito**: troca com a atmosfera (script do `index.html` antes da pintura e `App.tsx` depois). O `public/logo.svg` antigo saiu.
- ~~README~~ **feito**: as três no topo.
- ~~Ícone e compartilhamento~~ **feito**, com o Haze (a atmosfera padrão): `public/apple-touch-icon.png` (180 px, Lente sobre lavanda clara) e `public/og.jpg` (1200×630, o app de verdade no Home com a logo), mais as tags Open Graph/Twitter no `index.html` apontando para `https://nova.brunoaseff2.workers.dev` (o `novaspaces.io` expirou; o app fica no endereço padrão da Cloudflare por enquanto).
- **Ícones próprios** (adiados do item 3): só depois da logo, derivados da identidade nova. Até lá fica o Lucide. A primeira tentativa foi rejeitada por ser fechada, simétrica e pesada (ver `03b`, passo 2). O próximo conjunto precisa manter a fluidez do Lucide: formas abertas, gesto e espaço vazio.

## 8. Limpeza e qualidade · `feito`

- ~~Dependências mortas~~ **feito**: o v2 já nasceu sem axios, immer, ts-prune e o resto do v1. Uma varredura com knip achou só `@testing-library/react` sem uso (removida) e exportações que só o próprio arquivo usava (viraram locais). O código do Arc (`src/components/arc/`) fica como veio.
- ~~Restos de debug~~ **feito**: o `public/test.svg`, a migration e o `next.config.js` eram do v1 e não existem no v2. Sem `console.log` no app (só nos scripts de build, de propósito).
- ~~Lint, format e CI~~ **feito**: Biome sem nenhum aviso (a regra `noDescendingSpecificity` foi desligada só no CSS, onde as sobreposições de atmosfera e tema são de propósito e mexem em propriedades diferentes). O CI (`.github/workflows/ci.yml`) roda lint, typecheck, testes e build em push para `main`/`v2` e em PR; `pnpm check` roda o mesmo localmente.
- ~~README e prints novos~~ **feito**: README de apresentação (o que é, por que, cada recurso, as três atmosferas, atalhos, créditos) com prints reais em `docs/readme/`; o setup ficou no fim.

## 9. Revisão das features · `feito`

Filtro combinado: só entra o que funciona sem a pessoa precisar mexer e não pede conta nem servidor. O Nova é um *lugar*, não uma ferramenta de produtividade.

- ~~Esconder a interface~~ **feito**: modo imersivo (botão no dock e tecla `F`). Mexer o mouse não traz os controles; só clique, toque ou `Esc` (o clique que acorda não aperta nada embaixo). Entra em tela cheia onde o navegador deixa (no iPhone, só esconde) e mostra uma vez como sair. A tela não apaga no modo imersivo nem com o pomodoro correndo (Screen Wake Lock). `lib/immersive.ts`.
- ~~Lembretes~~ **feito**: viraram "frases suas" dentro da citação. A citação ganhou `source`: `quotes` (a do dia), `mine` (as frases) ou `both` (alternando). Migração v3 → v4 do `nova:spaces`: quem mostrava os lembretes vê a citação com as frases no mesmo lugar e tamanho; quem mostrava os dois vê `both`. As frases continuam em `nova:reminders` e com os tipos (viram a legenda).
- ~~Notificação~~ **feito**: aviso do sistema no fim de cada fase, só com o Nova fora de vista. Desligado por padrão; ligar no painel (Pomodoro → Notification) pede a permissão. `lib/notify.ts`.
- ~~PWA~~ **feito**: `manifest.webmanifest`, ícones 192/512/maskable e `public/sw.js` escrito à mão (sem dependência): navegação rede-primeiro com o `/` de reserva, `/assets/*` cache-primeiro guardado ao usar, sons com Range passam direto. Abre offline depois da primeira visita. Só registra no build.
- Descartados: timer para desligar o som; lista de tarefas, estatísticas, sequência de dias, contas/sincronização, Spotify, clima.
- Ideia aceita para depois: misturar sons (dois ou três ambientes, cada um com seu volume).
