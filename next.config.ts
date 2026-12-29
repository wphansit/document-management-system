import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  serverExternalPackages: ["@electric-sql/pglite", "pg", "unpdf", "bcryptjs", "@vercel/blob"],
};

export default nextConfig;
