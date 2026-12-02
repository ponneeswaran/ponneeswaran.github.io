import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build a fully static site into `out/` so GitHub Pages can host it.
  output: "export",
  // Emit /about/index.html instead of /about.html, which GitHub Pages serves cleanly.
  trailingSlash: true,
  // The image optimizer needs a server; static hosting serves images as-is.
  images: { unoptimized: true },
};

export default nextConfig;
