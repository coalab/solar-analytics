export type Activity = {
  id: string; icon: string; name: string; unit: string; cost: number; note: string;
  color: "peach" | "sky" | "mint" | "purple" | "pink" | "yellow";
  compare?: boolean;
};
export type RegionalRow = { region: string; hour: number | string; mwh: number | string | null };
export type RegionalSummary = { region: string; values: (number | null)[]; hours: number; total: number };
export const activities: Activity[];
export function mwhToKwh(mwh: number): number;
export function summarizeRegions(rows: RegionalRow[]): RegionalSummary[];
export function countActivity(energy: number, item: Activity): number;
export function cartEnergy(cart: Record<string,number>): number;
