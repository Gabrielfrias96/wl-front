import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "@aws-amplifygen3/db-js"],
};

export default nextConfig;
