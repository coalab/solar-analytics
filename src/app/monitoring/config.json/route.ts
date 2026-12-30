// 모니터링 화면이 읽는 공개 설정. 빌드할 때 대시보드와 같은 환경변수로 /monitoring/config.json을 만든다.
import { validateConnection } from "../../../../public/monitoring/source.mjs";

export const dynamic = "force-static";

export function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  try {
    // service role 같은 비공개 키는 여기서 거부되어 파일에 담기지 않는다.
    validateConnection(url, key);
    return Response.json({ url, key });
  } catch {
    return Response.json({});
  }
}
