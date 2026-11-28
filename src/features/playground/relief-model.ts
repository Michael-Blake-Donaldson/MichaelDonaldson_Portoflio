export const deliveries = [
  { name: "Clinic", kits: 4, travel: 3, deadline: 7 },
  { name: "Shelter", kits: 7, travel: 5, deadline: 7 },
  { name: "Supply depot", kits: 3, travel: 2, deadline: 12 },
] as const;

export const vehicles = {
  Van: { capacity: 4, extraTravel: 0 },
  Truck: { capacity: 8, extraTravel: 1 },
} as const;

export type Vehicle = keyof typeof vehicles;

export function simulateDispatch(order: readonly number[], assigned: readonly Vehicle[]) {
  if (order.length !== deliveries.length || assigned.length !== deliveries.length
    || new Set(order).size !== deliveries.length
    || Array.from(order).some((index) => !Number.isInteger(index) || !deliveries[index])
    || Array.from(assigned).some((vehicle) => !Object.hasOwn(vehicles, vehicle))) return null;

  const available = { Van: 0, Truck: 0 };
  let deliveredOnTime = 0;
  const events = order.map((index) => {
    const delivery = deliveries[index];
    const vehicle = assigned[index];
    const { capacity, extraTravel } = vehicles[vehicle];
    if (delivery.kits > capacity) return { name: delivery.name, vehicle, status: "over capacity" } as const;

    const departure = available[vehicle];
    const duration = delivery.travel + extraTravel;
    const arrival = departure + duration;
    const returns = arrival + duration;
    available[vehicle] = returns;
    const onTime = arrival <= delivery.deadline;
    if (onTime) deliveredOnTime += delivery.kits;
    return { name: delivery.name, vehicle, departure, arrival, returns, status: onTime ? "on time" : "late" } as const;
  });

  return { deliveredOnTime, events };
}
