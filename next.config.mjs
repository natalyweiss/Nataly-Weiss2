import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the project root so the bundler doesn't mis-infer it from parent folders.
  turbopack: { root: __dirname },

  // Ship the /data JSON files alongside the API functions if this app is ever
  // deployed to a serverless host.
  outputFileTracingIncludes: {
    "/api/chat": ["./data/**/*"],
    "/api/knowledge": ["./data/**/*"],
    "/api/inventory": ["./data/**/*"],
    "/api/config": ["./data/**/*"],
  },
};

export default nextConfig;
