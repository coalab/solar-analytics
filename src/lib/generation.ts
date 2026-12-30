import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key) : null;

export type Row = { region: string; hour: number; mwh: number };
export type State = { notice: string } | { date: string; data: Row[] };

export async function loadGeneration(requested: string): Promise<State> {
  if (!db) return { notice: "Supabase 설정이 필요합니다. README를 확인하세요." };
  const table = () => db.from("regional_generation");
  let date = /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : "";
  if (!date) {
    const latest = await table().select("trade_date").order("trade_date", { ascending: false }).limit(1);
    if (latest.error) return { notice: "데이터를 불러오지 못했습니다." };
    date = latest.data[0]?.trade_date ?? "";
  }
  if (!date) return { notice: "아직 수집된 데이터가 없습니다." };
  const { data, error } = await table().select("region,hour,mwh").eq("trade_date", date);
  return error ? { notice: "데이터를 불러오지 못했습니다." } : { date, data: data as Row[] };
}

