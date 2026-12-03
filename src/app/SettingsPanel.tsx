import * as Dialog from "@radix-ui/react-dialog";
import { Moon, Pencil, Plus, Sun, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ElasticSlider } from "@/components/arc/elastic-slider/elastic-slider";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { List, Row, SectionTitle } from "@/components/ui/List";
import { Reveal } from "@/components/ui/Reveal";
import { Sheet } from "@/components/ui/Sheet";
import { Tabs } from "@/components/ui/Tabs";
import { Toggle } from "@/components/ui/Toggle";
import { useRovingGroup } from "@/components/ui/useRovingGroup";
import { getBackground } from "@/content/backgrounds";
import { breathingTechniques } from "@/content/breathing";
import { ALARM_ICON, SPACE_ICON } from "@/content/icons";
import { alarmSounds } from "@/content/sounds";
import { spaceIcons } from "@/content/space-icons";
import { PLACED_WIDGET_LABEL, type PlacedWidget } from "@/content/widgets";
import { usePhraseEditRequest } from "@/features/quote/editRequest";
import { previewAlarm } from "@/lib/audio/alarm";
import { calm, duration, ease } from "@/lib/motion";
import { askForNotifications, notificationsBlocked, notificationsSupported } from "@/lib/notify";
import { useLayoutMode } from "@/lib/useLayoutMode";
import { cn } from "@/lib/utils";
import { useAttentionStore } from "@/stores/attention";
import { usePreferencesStore } from "@/stores/preferences";
import { useRemindersStore } from "@/stores/reminders";
import { MAX_SPACE_NAME_LENGTH, MAX_SPACES, useActiveSpace, useSpacesStore } from "@/stores/spaces";
import { AtmospherePicker } from "./AtmospherePicker";
import { BackgroundPicker } from "./BackgroundPicker";

type Tab = "space" | "spaces" | "look";

/**
 * Opções que só existem quando a linha de cima está ligada: entram e saem abrindo espaço,
 * sem pular. Dentro de um widget, ficam no bloco dele (ver `.widget-group`).
 */
function Nested({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <Reveal>
          <div className="nested-wrap pb-3">
            <div className="nested flex flex-col">{children}</div>
          </div>
        </Reveal>
      )}
    </AnimatePresence>
  );
}

/**
 * O nome do widget no topo do bloco dele. O nome e as próprias opções explicam; o painel
 * não ganha parágrafos de ajuda (a simplicidade é parte do Nova).
 */
function widgetName(id: PlacedWidget) {
  return { label: <span className="font-medium">{PLACED_WIDGET_LABEL[id]}</span> };
}

/**
 * As frases da pessoa, só para ler. Elas se escrevem na tela, onde aparecem: clicar numa
 * fecha o painel e abre o editor no widget, já nela; sem nenhuma, "Add a phrase" faz o
 * mesmo com uma em branco.
 */
function PhraseList() {
  const reminders = useRemindersStore((s) => s.reminders);
  const phrases = reminders.filter((r) => r.text.trim());
  const edit = (id: string | null) => {
    useAttentionStore.getState().setPanelOpen(false);
    // Depois que o painel sai: o foco que ele devolve ao fechar não rouba o do editor.
    window.setTimeout(() => usePhraseEditRequest.getState().ask(id), 400);
  };

  // Frases e "Add a phrase" são itens da mesma largura das abas de cima, com as bordas
  // alinhadas a elas (o fundo do hover também); o texto tem o recuo de dentro das abas.
  const item =
    "group/phrase flex min-h-10 w-full items-center gap-2 rounded-ui-field px-3 text-left text-[0.875rem] transition-colors hover:bg-[var(--fill-hover)]";

  return (
    <div className="flex flex-col pt-2 pb-1">
      {phrases.map((phrase) => (
        <button
          key={phrase.id}
          type="button"
          onClick={() => edit(phrase.id)}
          className={cn(item, "text-ink-2 hover:text-ink")}
        >
          <span className="min-w-0 truncate">{phrase.text}</span>
          <Pencil
            aria-hidden="true"
            className="size-3.5 shrink-0 text-ink-3 opacity-0 transition-opacity group-hover/phrase:opacity-100 group-focus-visible/phrase:opacity-100 [@media(hover:none)]:opacity-100"
          />
        </button>
      ))}
      {phrases.length === 0 && (
        <button type="button" onClick={() => edit(null)} className={cn(item, "text-ink")}>
          <Plus aria-hidden="true" className="size-4 shrink-0 text-ink-2" />
          Add a phrase
        </button>
      )}
    </div>
  );
}

function SpaceTab({ focusName }: { focusName: boolean }) {
  const space = useActiveSpace();
  const compact = useLayoutMode() !== "grid";
  const { setPanelOpen, setArranging } = useAttentionStore.getState();
  const { updateWidget, renameSpace, setSpaceIcon, setBackground } = useSpacesStore.getState();
  const [name, setName] = useState(space.name);
  const nameRef = useRef<HTMLInputElement>(null);
  const w = space.widgets;
  const atmosphere = usePreferencesStore((s) => s.atmosphere);
  const rovingIcon = useRovingGroup(
    spaceIcons,
    space.icon,
    (icon) => setSpaceIcon(space.id, icon),
    {
      columns: 8,
    },
  );

  useEffect(() => setName(space.name), [space.name]);
  useEffect(() => {
    if (focusName) nameRef.current?.select();
  }, [focusName]);

  const commitName = () => {
    if (!name.trim()) setName(space.name);
    else renameSpace(space.id, name);
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        {/* Na Nocturne e na Étude o campo fala por si (sem rótulo em cima). */}
        <SectionTitle className="name-title">Name</SectionTitle>
        <input
          ref={nameRef}
          value={name}
          maxLength={MAX_SPACE_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          aria-label="Space name"
          className="space-name -mx-3 h-11 rounded-ui-field bg-transparent px-3 text-xl font-medium text-ink transition-colors duration-200 outline-none hover:bg-[var(--fill-hover)] focus-visible:bg-[var(--fill-hover)] focus-visible:shadow-none"
        />
        <div className="grid grid-cols-8 gap-1" role="radiogroup" aria-label="Space icon">
          {spaceIcons.map((icon) => {
            const Icon = SPACE_ICON[icon];
            const selected = icon === space.icon;
            return (
              // biome-ignore lint/a11y/useSemanticElements: opção visual de um radiogroup (padrão ARIA)
              <button
                key={icon}
                {...rovingIcon(icon)}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={icon}
                onClick={() => setSpaceIcon(space.id, icon)}
                className={cn(
                  "icon-option grid aspect-square w-full max-w-10 place-items-center rounded-ui-field transition-[background-color,color,box-shadow] duration-200",
                  selected
                    ? "bg-accent-soft text-accent"
                    : "text-ink-2 hover:bg-[var(--fill-hover)] hover:text-ink",
                )}
              >
                <Icon className="size-[1.15rem]" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <BackgroundPicker
          value={space.backgroundId}
          onChange={(id) => setBackground(space.id, id)}
        />
      </div>

      <div>
        <SectionTitle>Shown in this space</SectionTitle>
        <List>
          <div className="widget-group">
            <Row control {...widgetName("clock")}>
              <Toggle
                label="Show clock"
                checked={w.clock.visible}
                onChange={(visible) => updateWidget(space.id, "clock", { visible })}
              />
            </Row>
            <Nested show={w.clock.visible}>
              <Row control label="24-hour time">
                <Toggle
                  label="24-hour time"
                  checked={w.clock.format === "24h"}
                  onChange={(on) => updateWidget(space.id, "clock", { format: on ? "24h" : "12h" })}
                />
              </Row>
            </Nested>
          </div>

          <div className="widget-group">
            <Row control {...widgetName("pomodoro")}>
              <Toggle
                label="Show focus timer"
                checked={w.pomodoro.visible}
                onChange={(visible) => updateWidget(space.id, "pomodoro", { visible })}
              />
            </Row>
            <Nested show={w.pomodoro.visible}>
              <div className="panel-slider pt-1 pb-2">
                <ElasticSlider
                  label="Focus length"
                  min={5}
                  max={90}
                  step={5}
                  value={w.pomodoro.focusMin}
                  onValueCommit={(focusMin) => updateWidget(space.id, "pomodoro", { focusMin })}
                  format={(v) => `${Math.round(v)} min`}
                  // Étude: a duração é uma régua, com meia hora, uma hora e uma hora e meia.
                  marks={
                    atmosphere === "etude"
                      ? // Uma marca a cada 5 minutos; número só nas horas redondas.
                        Array.from({ length: 18 }, (_, i) => (i + 1) * 5).map((value) => ({
                          value,
                          label: [5, 30, 60, 90].includes(value) ? String(value) : undefined,
                        }))
                      : undefined
                  }
                />
              </div>
              <Row control label="Start next phase automatically">
                <Toggle
                  label="Start next phase automatically"
                  checked={w.pomodoro.autoStart}
                  onChange={(autoStart) => updateWidget(space.id, "pomodoro", { autoStart })}
                />
              </Row>
              <Row control label="Alarm">
                <Toggle
                  label="Play an alarm when a phase ends"
                  checked={w.pomodoro.alarm.enabled}
                  onChange={(enabled) =>
                    updateWidget(space.id, "pomodoro", {
                      alarm: { ...w.pomodoro.alarm, enabled },
                    })
                  }
                />
              </Row>
              <Nested show={w.pomodoro.alarm.enabled}>
                <AlarmPicker spaceId={space.id} />
              </Nested>
              <NotifyRow />
            </Nested>
          </div>

          <div className="widget-group">
            <Row control {...widgetName("breathing")}>
              <Toggle
                label="Show breathing guide"
                checked={w.breathing.visible}
                onChange={(visible) => updateWidget(space.id, "breathing", { visible })}
              />
            </Row>
            <Nested show={w.breathing.visible}>
              <Tabs
                label="Breathing technique"
                size="sm"
                full
                className="choice-tabs"
                value={w.breathing.technique}
                onChange={(technique) => updateWidget(space.id, "breathing", { technique })}
                options={breathingTechniques.map((t) => ({
                  value: t.id,
                  label: t.short,
                  detail: t.purpose,
                }))}
              />
            </Nested>
          </div>

          {/* As frases se editam na tela, onde aparecem: aqui só a escolha. */}
          <div className="widget-group">
            <Row control {...widgetName("quote")}>
              <Toggle
                label="Show inspiring quotes"
                checked={w.quote.visible}
                onChange={(visible) => updateWidget(space.id, "quote", { visible })}
              />
            </Row>
            <Nested show={w.quote.visible}>
              <Tabs
                label="What the quote shows"
                size="sm"
                full
                className="choice-tabs"
                value={w.quote.source}
                onChange={(source) => updateWidget(space.id, "quote", { source })}
                options={[
                  { value: "quotes", label: "Daily quote" },
                  { value: "mine", label: "My phrases" },
                  { value: "both", label: "Both" },
                ]}
              />
              <AnimatePresence initial={false}>
                {w.quote.source !== "quotes" && (
                  <Reveal key="phrases">
                    <PhraseList />
                  </Reveal>
                )}
              </AnimatePresence>
            </Nested>
          </div>

          {/* No celular, "arrumar" sai do dock e fica aqui: a ordem e o tamanho na coluna. */}
          {compact && (
            <Row label="Order and size" hint="How widgets stack on this phone">
              <Button
                size="sm"
                onClick={() => {
                  setPanelOpen(false);
                  setArranging(true);
                }}
              >
                Arrange
              </Button>
            </Row>
          )}
        </List>
      </div>
    </div>
  );
}

/** Som do alarme (com prévia ao escolher) e quantas vezes toca. */
/**
 * Notificação no fim de cada fase. Vale para todos os espaços (é do navegador, não do
 * espaço). Ligar pede a permissão na hora; se o navegador bloqueou, diz onde destravar.
 */
function NotifyRow() {
  const enabled = usePreferencesStore((s) => s.notifyPhaseEnd);
  const setEnabled = usePreferencesStore((s) => s.setNotifyPhaseEnd);
  const [blocked, setBlocked] = useState(notificationsBlocked);
  if (!notificationsSupported()) return null;
  return (
    <Row
      control
      label="Notification"
      hint={blocked ? "Blocked in your browser's site settings" : undefined}
    >
      <Toggle
        label="Notify when a phase ends"
        checked={enabled && !blocked}
        onChange={async (on) => {
          if (!on) return setEnabled(false);
          const allowed = await askForNotifications();
          setBlocked(notificationsBlocked());
          setEnabled(allowed);
        }}
      />
    </Row>
  );
}

function AlarmPicker({ spaceId }: { spaceId: string }) {
  const alarm = useActiveSpace().widgets.pomodoro.alarm;
  const { updateWidget } = useSpacesStore.getState();
  const set = (patch: Partial<typeof alarm>) =>
    updateWidget(spaceId, "pomodoro", { alarm: { ...alarm, ...patch } });
  const choose = (soundId: typeof alarm.soundId) => {
    set({ soundId });
    previewAlarm(soundId);
  };
  const roving = useRovingGroup(
    alarmSounds.map((s) => s.id),
    alarm.soundId,
    choose,
    { columns: 4 },
  );

  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="grid grid-cols-4 gap-1" role="radiogroup" aria-label="Alarm sound">
        {alarmSounds.map((sound) => {
          const Icon = ALARM_ICON[sound.id];
          const selected = sound.id === alarm.soundId;
          return (
            // biome-ignore lint/a11y/useSemanticElements: opção visual de um radiogroup (padrão ARIA)
            <button
              key={sound.id}
              {...roving(sound.id)}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(sound.id)}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1.5 rounded-ui-field px-1 text-[0.75rem] leading-tight transition-[background-color,color] duration-200",
                selected
                  ? "bg-accent-soft text-accent"
                  : "text-ink-2 hover:bg-[var(--fill-hover)] hover:text-ink",
              )}
            >
              <Icon className="size-[1.1rem]" aria-hidden="true" />
              {sound.name}
            </button>
          );
        })}
      </div>
      <Tabs
        label="Times the alarm plays"
        size="sm"
        full
        className="choice-tabs"
        value={String(alarm.repeat) as "1" | "2" | "3"}
        onChange={(value) => set({ repeat: Number(value) })}
        options={[
          { value: "1", label: "Once" },
          { value: "2", label: "Twice" },
          { value: "3", label: "3 times" },
        ]}
      />
    </div>
  );
}

function SpacesTab({ onCreated }: { onCreated: () => void }) {
  const spaces = useSpacesStore((s) => s.spaces);
  const activeSpaceId = useSpacesStore((s) => s.activeSpaceId);
  const atmosphere = usePreferencesStore((s) => s.atmosphere);
  const { setActiveSpace, deleteSpace, createSpace, resetSpaces } = useSpacesStore.getState();

  return (
    <div className="flex flex-col gap-7">
      <div>
        <SectionTitle>Your spaces</SectionTitle>
        {/* Sem divisórias: o espaço atual é a linha preenchida; a lixeira fica sempre à
            vista, discreta, numa coluna própria no fim da linha. A linha é a mesma nas
            três atmosferas; muda o que abre a linha (o ícone na Haze, a foto do espaço
            num círculo na Nocturne, num retângulo na Étude) e a marca do atual. */}
        <div className="space-list mt-1 flex flex-col">
          <AnimatePresence initial={false}>
            {spaces.map((space) => {
              const Icon = SPACE_ICON[space.icon];
              const active = space.id === activeSpaceId;
              return (
                <Reveal key={space.id}>
                  <div className="flex items-center gap-1 pb-1">
                    <button
                      type="button"
                      onClick={() => setActiveSpace(space.id)}
                      aria-current={active}
                      className={cn(
                        "flex h-11 flex-1 items-center gap-3 rounded-ui-field px-3 text-left text-[0.9375rem] transition-colors duration-200",
                        atmosphere !== "haze" && "pl-2",
                        atmosphere === "nocturne" && "font-display text-[1.0625rem]",
                        active
                          ? "bg-accent-soft font-medium text-ink"
                          : "text-ink hover:bg-[var(--fill-hover)]",
                      )}
                    >
                      {atmosphere === "haze" ? (
                        <Icon
                          className={cn("size-[1.1rem]", active ? "text-accent" : "text-ink-3")}
                          aria-hidden="true"
                        />
                      ) : (
                        <img
                          src={getBackground(space.backgroundId).thumb}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={cn(
                            "shrink-0 object-cover",
                            atmosphere === "nocturne"
                              ? "size-7 rounded-full"
                              : "h-7 w-10 rounded-[0.3125rem]",
                          )}
                        />
                      )}
                      <span className="flex-1 truncate">{space.name}</span>
                      <AnimatePresence initial={false}>
                        {active && (
                          <motion.span
                            initial={{ opacity: 0, x: 4 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 4 }}
                            transition={{ duration: duration.quick, ease: ease.out }}
                            className={cn(
                              "font-sans text-[0.75rem] font-medium text-accent",
                              // Étude: uma etiqueta, como a de uma ficha.
                              atmosphere === "etude" &&
                                "rounded-[0.25rem] bg-accent px-1.5 py-0.5 text-accent-ink",
                            )}
                          >
                            {atmosphere === "etude" ? "Now" : "Current"}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                    {spaces.length > 1 ? (
                      <ConfirmButton
                        variant="ghost"
                        size="sm"
                        icon
                        aria-label={`Delete ${space.name}`}
                        confirmLabel="Delete"
                        className="text-ink-3 data-[asking=true]:text-danger"
                        onConfirm={() => deleteSpace(space.id)}
                      >
                        <Trash2 />
                      </ConfirmButton>
                    ) : (
                      <span className="size-8 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </Reveal>
              );
            })}
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Button
            variant="secondary"
            disabled={spaces.length >= MAX_SPACES}
            onClick={() => {
              const id = createSpace("New space");
              if (id) {
                setActiveSpace(id);
                onCreated();
              }
            }}
          >
            <Plus />
            New space
          </Button>
          {atmosphere === "etude" ? (
            // A capacidade como medidor de vagas.
            <span
              className="flex items-center gap-[3px]"
              role="img"
              aria-label={`${spaces.length} of ${MAX_SPACES} spaces`}
            >
              {Array.from({ length: MAX_SPACES }, (_, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: vagas fixas
                  key={i}
                  className={cn(
                    "h-3 w-1.5 rounded-[1.5px] transition-colors duration-300",
                    i < spaces.length ? "bg-accent" : "bg-[var(--fill-active)]",
                  )}
                />
              ))}
              <span className="ml-2 text-[0.8125rem] text-ink-3 tabular-nums">
                {spaces.length}/{MAX_SPACES}
              </span>
            </span>
          ) : (
            <span className="text-[0.8125rem] text-ink-3">
              {spaces.length} of {MAX_SPACES}
            </span>
          )}
        </div>
      </div>

      <div>
        <List>
          {/* Sem explicação: o botão pede confirmação ("Restore?") antes de apagar. */}
          <Row label="Restore default spaces">
            <ConfirmButton
              size="sm"
              confirmLabel="Restore?"
              onConfirm={resetSpaces}
              aria-label="Restore default spaces"
            >
              Restore
            </ConfirmButton>
          </Row>
        </List>
      </div>
    </div>
  );
}

function LookTab() {
  const theme = usePreferencesStore((s) => s.theme);
  const reduceTransparency = usePreferencesStore((s) => s.reduceTransparency);
  const { setTheme, setReduceTransparency } = usePreferencesStore.getState();
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <SectionTitle>Atmosphere</SectionTitle>
        <AtmospherePicker />
      </div>
      <div className="flex flex-col gap-2">
        <SectionTitle>Appearance</SectionTitle>
        <Tabs
          label="Appearance"
          full
          value={theme}
          onChange={setTheme}
          className="choice-tabs"
          options={[
            { value: "light", label: "Light", icon: <Sun aria-hidden="true" /> },
            { value: "dark", label: "Dark", icon: <Moon aria-hidden="true" /> },
          ]}
        />
      </div>
      <div className="flex flex-col gap-2">
        <List>
          <Row control label="Reduce transparency" hint="Solid surfaces instead of glass">
            <Toggle
              label="Reduce transparency"
              checked={reduceTransparency}
              onChange={setReduceTransparency}
            />
          </Row>
        </List>
      </div>
    </div>
  );
}

/** L4 · Painel. Um por vez; a cena recua atrás dele. No celular, sobe de baixo (Sheet). */
export function SettingsPanel() {
  const open = useAttentionStore((s) => s.panelOpen);
  const setPanelOpen = useAttentionStore((s) => s.setPanelOpen);
  const [tab, setTab] = useState<Tab>("space");
  const [focusName, setFocusName] = useState(false);
  const compact = useLayoutMode() !== "grid";

  const header = (
    <>
      <div className={cn("flex items-center justify-between px-6 pb-4", compact ? "pt-1" : "pt-5")}>
        <Dialog.Title className="panel-title text-lg font-medium text-ink">Settings</Dialog.Title>
        <Dialog.Close asChild>
          <Button variant="ghost" icon size="sm" aria-label="Close settings">
            <X />
          </Button>
        </Dialog.Close>
      </div>
      <div className="px-6 pb-2">
        <Tabs
          label="Settings section"
          full
          className="panel-tabs"
          value={tab}
          onChange={(next) => {
            setTab(next);
            // O foco no nome é só logo depois de criar um espaço; ao trocar de
            // aba e voltar, ele não deve voltar a selecionar o campo.
            setFocusName(false);
          }}
          options={[
            { value: "space", label: "This space" },
            { value: "spaces", label: "Spaces" },
            { value: "look", label: "Look" },
          ]}
        />
      </div>
    </>
  );

  const body = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: duration.quick + 0.04, ease: ease.out }}
      >
        {tab === "space" && <SpaceTab focusName={focusName} />}
        {tab === "spaces" && (
          <SpacesTab
            onCreated={() => {
              setTab("space");
              setFocusName(true);
            }}
          />
        )}
        {tab === "look" && <LookTab />}
      </motion.div>
    </AnimatePresence>
  );

  if (compact) {
    return (
      <Sheet
        open={open}
        onOpenChange={setPanelOpen}
        title="Settings"
        header={header}
        onCloseAutoFocus={() => setFocusName(false)}
      >
        <div className="px-6 pt-5 pb-8">{body}</div>
      </Sheet>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setPanelOpen}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-30 bg-[oklch(12%_0.02_280/0.22)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              aria-describedby={undefined}
              onCloseAutoFocus={() => setFocusName(false)}
              // O foco entra no próprio painel (o teclado começa dentro dele), não no "X":
              // senão o botão de fechar abria sempre com o anel de foco aceso.
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
              }}
            >
              <motion.div
                data-keep-awake
                tabIndex={-1}
                className="panel glass glass-strong fixed top-3 right-3 bottom-3 z-40 flex w-[min(25rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-ui-panel outline-none"
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{
                  opacity: 0,
                  x: 32,
                  transition: { duration: duration.base, ease: ease.out },
                }}
                transition={calm}
              >
                {header}
                <div className="relative min-h-0 flex-1 [scrollbar-gutter:stable_both-edges] overflow-x-hidden overflow-y-auto px-6 pt-5 pb-8">
                  {body}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
