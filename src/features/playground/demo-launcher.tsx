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
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (Demo) heading.current?.focus();
  }, [Demo]);

  async function launch() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const { default: LoadedDemo } = await demos[demo]();
      setDemo(() => LoadedDemo);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  if (Demo) {
    return (
      <div className="demo-interactive">
        <h3 className="demo-heading" tabIndex={-1} ref={heading}>{label}</h3>
        <Demo />
      </div>
    );
  }

  return (
    <div className="demo-launch">
      {hydrated && <button className="button" type="button" onClick={launch} aria-disabled={loading}>
        {loading ? "Loading…" : `Launch ${label}`}
      </button>}
      {failed && <p role="alert">The demo couldn’t load. Try again or reload this page.</p>}
      <noscript><p>The interactive controls require JavaScript. The example or rules above remain available.</p></noscript>
    </div>
  );
}
