import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Prefer this app’s folder when multiple lockfiles exist higher in the tree (e.g. user home).
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
