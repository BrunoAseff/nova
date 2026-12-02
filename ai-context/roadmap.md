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

## 5. Sons · `pendente`

- Rever a qualidade dos sons ambiente; alguns são ruins.
- Corrigir a demora para começar a tocar: hoje vêm por streaming do `utfs.io`, com um `new Audio()` criado só no play, sem preload.
- **Causa principal, achada no setup:** os sons ambiente são WAV sem compressão, de 22MB a **459MB** (Rain tem 459MB, Ocean Waves 161MB; ~830MB no total). Um loop curto em Opus/AAC deve ficar abaixo de 1–2MB cada. Os originais estão em `media/legacy/ambient-sounds/`.
- Os alarmes são `.wav` de 0,25 a 1,5MB cada (4,6MB no total). Converter para um formato comprimido.
- Fazer loop sem "gap" no som ambiente.
- **Alarme do pomodoro:** a escolha do som e das repetições existe nos dados de cada espaço (`widgets.pomodoro.alarm`), mas a interface nova não tem onde escolher; hoje toca sempre o "Calming". Rever o conjunto (Rooster e Retro Game não combinam com um app calmo), e só então pôr a escolha no painel, com prévia ao tocar.

## 6. Performance · `pendente`

- ~~Carregamento dos backgrounds~~ **feito**: AVIF em 1280/1920/2560 com WebP de reserva via `srcset`, prévia de ~24 px por foto, pré-carga dos fundos dos outros espaços depois que a cena assenta. Gerado por `pnpm backgrounds` a partir de `media/backgrounds/`.
- Reduzir o `public/` de 20MB (vídeo da landing, wavs, etc.).
- Tamanho do bundle: há 4 libs de ícones (lucide, phosphor-react, @phosphor-icons, tabler/react-icons) mais ~25 ícones próprios, e `framer-motion` e `motion` instalados ao mesmo tempo.
- Revisar re-renders (o contexto gigante atual re-renderiza tudo).

## 7. Logo nova · `pendente`

A logo atual (`public/logo.svg`) será descartada. É uma identidade nova do zero, feita mais para o final, quando paleta e tipografia (item 3) já estiverem definidos.

- Logo, favicon, ícones do app (PWA, se entrar no item 6) e imagem de compartilhamento (Open Graph).
- Trocar `public/logo.svg` e as referências no `index.html`.
- **Ícones próprios** (adiados do item 3): só depois da logo, derivados da identidade nova. Até lá fica o Lucide. A primeira tentativa foi rejeitada por ser fechada, simétrica e pesada (ver `03b`, passo 2). O próximo conjunto precisa manter a fluidez do Lucide: formas abertas, gesto e espaço vazio.

## 8. Limpeza e qualidade · `pendente`

- Dependências mortas ou usadas uma única vez (axios, immer, ts-prune…).
- Restos de debug: `console.log`, `public/test.svg`, migration `test`, origem de Codespaces no `next.config.js`.
- Lint, format e CI atualizados para a nova stack.
- README e prints novos para o portfólio.

## 9. Revisão das features · `pendente`

Uma conversa, não uma implementação: o item 3 é só design, e as features atuais ficam como estão até aqui.

- Repensar o quanto as features atuais são úteis, uma por uma.
- **Lembretes:** valem a pena? Se sim, desse jeito? Qual o valor dos tipos ("Mindset", "Challenge" etc.) para quem usa?
- Levantar outras features que façam sentido para um app de foco calmo.
