const roles = ["Lead", "Flex", "Support"] as const;
const slots = ["Thu", "Fri", "Sat"] as const;

export const players: readonly { name: string; role: typeof roles[number]; slots: (typeof slots[number])[]; fit: number }[] = [
  { name: "Mira", role: "Lead", slots: ["Thu", "Sat"], fit: 8 },
  { name: "Nico", role: "Lead", slots: ["Fri"], fit: 10 },
  { name: "Jules", role: "Flex", slots: ["Thu", "Fri"], fit: 7 },
  { name: "Rue", role: "Flex", slots: ["Fri", "Sat"], fit: 9 },
  { name: "Vale", role: "Support", slots: ["Thu"], fit: 9 },
  { name: "Ellis", role: "Support", slots: ["Sat"], fit: 6 },
];

export function scoreSquad(selection: readonly number[]) {
  if (selection.length !== 3 || new Set(selection).size !== 3) return null;
  if (Array.from(selection).some((index) => !Number.isInteger(index) || !players[index])) return null;

  const roster = selection.map((index) => players[index]);
  const missingRoles = roles.filter((role) => !roster.some((player) => player.role === role));
  const sharedSlots = slots.filter((slot) => roster.every((player) => player.slots.includes(slot)));
  const rolePoints = (roles.length - missingRoles.length) * 20;
  const schedulePoints = sharedSlots.length * 15;
  const fitPoints = roster.reduce((total, player) => total + player.fit, 0);

  return {
    eligible: !missingRoles.length && sharedSlots.length > 0,
    missingRoles,
    sharedSlots,
    rolePoints,
    schedulePoints,
    fitPoints,
    score: rolePoints + schedulePoints + fitPoints,
  };
}

export function bestSquadScore() {
  let best = 0;
  for (let first = 0; first < players.length; first += 1) {
    for (let second = first + 1; second < players.length; second += 1) {
      for (let third = second + 1; third < players.length; third += 1) {
        const result = scoreSquad([first, second, third]);
        if (result?.eligible) best = Math.max(best, result.score);
      }
    }
  }
  return best;
}
