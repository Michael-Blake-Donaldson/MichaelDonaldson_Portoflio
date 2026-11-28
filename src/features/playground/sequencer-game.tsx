"use client";

import { useEffect, useRef, useState } from "react";
import { gridMilliseconds, quantizePattern, recordedHits, stepCount } from "./sequencer-model";

const defaultSteps = recordedHits.map(() => 0);

export default function SequencerGame() {
  const [steps, setSteps] = useState(defaultSteps);
  const [result, setResult] = useState<ReturnType<typeof quantizePattern>>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => () => {
    if (audio.current) void audio.current.close().catch(() => undefined);
    audio.current = null;
  }, []);

  async function play(times: readonly number[]) {
    stop();
    if (typeof AudioContext === "undefined") {
      setAudioMessage("Audio is unavailable in this browser. The timing report still shows every hit.");
      return;
    }

    let startedContext: AudioContext | undefined;
    try {
      const context = new AudioContext();
      startedContext = context;
      audio.current = context;
      await context.resume();
      if (audio.current !== context) return;
      const start = context.currentTime + 0.05;
      const last = times.indexOf(Math.max(...times));
      times.forEach((offset, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const onset = start + offset / 1000;
        oscillator.frequency.value = index === 0 ? 330 : 520;
        gain.gain.setValueAtTime(0.12, onset);
        gain.gain.exponentialRampToValueAtTime(0.001, onset + 0.05);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(onset);
        oscillator.stop(onset + 0.06);
        if (index === last) oscillator.onended = () => { if (audio.current === context) stop(); };
      });
    } catch {
      if (startedContext && audio.current !== startedContext) return;
      stop();
      setAudioMessage("Audio playback failed. The timing report is still available.");
    }
  }

  function stop() {
    if (audio.current) void audio.current.close().catch(() => undefined);
    audio.current = null;
    setAudioMessage("");
  }

  return (
    <div className="demo-workbench">
      <div className="demo-controls">
        <div className="challenge-roster">
          {recordedHits.map((time, index) => (
            <label className="demo-field challenge-choice" key={time}>
              Hit at {time} ms
              <select value={steps[index]} onChange={(event) => {
                const step = Number(event.target.value);
                setSteps(steps.map((value, item) => item === index ? step : value));
                setResult(null);
              }}>
                {Array.from({ length: stepCount }, (_, step) => (
                  <option value={step} key={step}>Step {step + 1} · {step * gridMilliseconds} ms</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="demo-actions">
          <button className="button" type="button" onClick={() => setResult(quantizePattern(recordedHits, steps))}>Check timing</button>
          <button className="demo-button" type="button" onClick={() => { stop(); setSteps(defaultSteps); setResult(null); }}>Reset pattern</button>
        </div>
        <div className="demo-actions">
          <button className="demo-button" type="button" onClick={() => void play(recordedHits)}>Play original</button>
          <button className="demo-button" type="button" onClick={() => void play(steps.map((step) => step * gridMilliseconds))}>Play your pattern</button>
          <button className="demo-button" type="button" onClick={stop}>Stop audio</button>
        </div>
        {audioMessage && <p role="alert">{audioMessage}</p>}
      </div>
      <div className="challenge-report">
        <h4>Timing report</h4>
        <p role="status">{result ? `${result.matched} of ${recordedHits.length} hits on the nearest step.` : "Match every hit to its closest grid step and check the timing."}</p>
        {result && (
          <ol className="challenge-breakdown" role="list">
            {result.events.map(({ original, selectedTime, correction, nearest }) => (
              <li key={original}>
                <strong>{original} ms → {selectedTime} ms</strong>
                <p>{correction > 0 && "+"}{correction} ms · nearest step {nearest + 1}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
