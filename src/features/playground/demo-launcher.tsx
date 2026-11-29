"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentType } from "react";

const demos = {
  aris: () => import("./route-demo"),
  orbit: () => import("./orbit-demo"),
  squad: () => import("./squad-game"),
  relief: () => import("./relief-game"),
  sequencer: () => import("./sequencer-game"),
};
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function DemoLauncher({ demo, label }: { demo: keyof typeof demos; label: string }) {
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [Demo, setDemo] = useState<ComponentType | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const focusFrom = useRef<Element | null>(null);

  useEffect(() => {
    if (Demo && focusFrom.current && (document.activeElement === focusFrom.current || document.activeElement === document.body)) {
      heading.current?.focus();
    }
  }, [Demo]);

  async function launch(trigger: HTMLButtonElement) {
    if (loading) return;
    const startingFocus = document.activeElement;
    setLoading(true);
    setFailed(false);
    try {
      const { default: LoadedDemo } = await demos[demo]();
      const currentFocus = document.activeElement;
      const shouldMoveFocus = currentFocus === trigger || currentFocus === startingFocus;
      focusFrom.current = shouldMoveFocus ? currentFocus : null;
      if (!shouldMoveFocus) setReady(`The ${label} is ready.`);
      setDemo(() => LoadedDemo);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <p className="sr-only" aria-live="polite">{loading ? `Loading ${label}.` : ready}</p>
      {Demo ? (
        <div className="demo-interactive">
          <h3 className="demo-heading" tabIndex={-1} ref={heading}>{label}</h3>
          <Demo />
        </div>
      ) : (
        <div className="demo-launch">
          {hydrated && (
            <button className="button" type="button" onClick={(event) => void launch(event.currentTarget)} aria-disabled={loading}>
              {loading ? "Loading…" : `Launch ${label}`}
            </button>
          )}
          {failed && <p role="alert">The demo couldn’t load. Try again or reload this page.</p>}
          <noscript><p>The interactive controls require JavaScript. The example or rules above remain available.</p></noscript>
        </div>
      )}
    </div>
  );
}
