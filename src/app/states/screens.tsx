import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { StateScreen, savedBackground } from "./StateScreen";

/** Ilustrações do Notioly (pack comprado), convertidas por `scripts/notioly-svg.py`. */
const lostTheWay = () => import("@/assets/illustrations/lost-way.svg?raw");
const teaByTheWindow = () => import("@/assets/illustrations/tea-by-window.svg?raw");

/** Qualquer endereço que não seja a raiz (o deploy devolve o app para todo caminho). */
export function NotFound() {
  return (
    <StateScreen
      background={savedBackground()}
      illustration={lostTheWay}
      title="Nothing here"
      action={
        <Button variant="primary" size="md" onClick={() => location.assign("/")}>
          Back to Nova
        </Button>
      }
    >
      This page doesn't exist.
    </StateScreen>
  );
}

function CrashScreen() {
  return (
    <StateScreen
      background={savedBackground()}
      illustration={teaByTheWindow}
      title="Something went wrong"
      action={
        <Button variant="primary" size="md" onClick={() => location.reload()}>
          Reload
        </Button>
      }
    >
      Your spaces are safe. Reload to continue.
    </StateScreen>
  );
}

/** Erro de renderização em qualquer lugar do app: troca a tela branca por um aviso calmo. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    return this.state.crashed ? <CrashScreen /> : this.props.children;
  }
}
