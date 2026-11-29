import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // androidtv-remote loads .proto files relative to its own files, so it must not be bundled.
  serverExternalPackages: ["androidtv-remote"],
  // Allow the dev server to be opened from a phone on the local network.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
};

export default nextConfig;
