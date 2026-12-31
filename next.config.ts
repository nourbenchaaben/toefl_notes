import type { NextConfig } from "next";

const isGitHubPagesBuild = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isGitHubPagesBuild ? "export" : undefined,
  basePath: isGitHubPagesBuild ? "/toefl_notes" : undefined,
  assetPrefix: isGitHubPagesBuild ? "/toefl_notes/" : undefined,
  trailingSlash: isGitHubPagesBuild ? true : undefined,
  images: {
    unoptimized: isGitHubPagesBuild,
  },
};

export default nextConfig;
