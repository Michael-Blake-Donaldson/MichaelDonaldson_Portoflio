"use client";

import { useState } from "react";

export function AisleToggle({ openResult, sealedResult }: { openResult: string; sealedResult: string }) {
  const [announcement, setAnnouncement] = useState("");

  return (
    <>
      <input className="aisle-toggle" type="checkbox" id="seal-aisle"
        onChange={(event) => setAnnouncement(event.currentTarget.checked ? sealedResult : openResult)} />
      <label htmlFor="seal-aisle">Seal the aisle</label>
      <p className="sr-only aisle-announcement" role="status">{announcement}</p>
    </>
  );
}
