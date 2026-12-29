import type { NextConfig } from "next";

// 정적 파일(out/)로 내보내 어느 호스팅에서도 서비스한다.
const nextConfig: NextConfig = { output: "export", trailingSlash: true };

export default nextConfig;
