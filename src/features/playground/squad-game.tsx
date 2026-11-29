"use client";

import { useState } from "react";
import { bestSquadScore, players, scoreSquad } from "./squad-model";

const bestScore = bestSquadScore();

export default function SquadGame() {
  const [selection, setSelection] = useState<number[]>([]);
  const [result, setResult] = useState<ReturnType<typeof scoreSquad>>(null);

  function toggle(index: number) {
    setSelection((current) => {
      if (current.includes(index)) return current.filter((item) => item !== index);
      if (current.length === 3) return current;
      return [...current, index];
    });
    setResult(null);
  }

  return (
    <div className="demo-workbench">
      <div className="demo-controls">
        <fieldset className="demo-controls">
          <legend>Draft three players</legend>
          <div className="challenge-roster">
            {players.map((player, index) => (
              <label className="challenge-choice" key={player.name}>
                <input type="checkbox" checked={selection.includes(index)}
                  disabled={selection.length === 3 && !selection.includes(index)}
                  onChange={() => toggle(index)} />
                <span><strong>{player.name}</strong><br />{player.role} · {player.slots.join(", ")} · {player.fit} fit</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="demo-actions">
          <button className="button" type="button" disabled={selection.length !== 3} onClick={() => setResult(scoreSquad(selection))}>Score squad</button>
          <button className="demo-button" type="button" onClick={() => { setSelection([]); setResult(null); }}>Reset squad</button>
        </div>
      </div>
      <div className="challenge-report">
        <h4>Compatibility report</h4>
        <p role="status">{result
          ? result.eligible ? `Eligible squad. ${result.score} points; best possible ${bestScore}.` : "Ineligible squad. Review the missing roles and shared days."
          : `${selection.length} of 3 selected. Compare your draft against the best valid squad.`}</p>
        {result && (
          <dl className="challenge-breakdown">
            <div><dt>Missing roles</dt><dd>{result.missingRoles.join(", ") || "None"}</dd></div>
            <div><dt>Shared days</dt><dd>{result.sharedSlots.join(", ") || "None"}</dd></div>
            <div><dt>Score breakdown</dt><dd>{result.rolePoints} coverage + {result.schedulePoints} schedule + {result.fitPoints} fit</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}
