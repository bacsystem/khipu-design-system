import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo versions its own CLAUDE.md (agent team context). Next 16.3+ would otherwise insert its managed block into
  // it whenever `next dev` runs under a coding agent. The pointer to the bundled docs lives in CLAUDE.md instead.
  agentRules: false,
  // Las rutas de la demo anterior (#321): los enlaces guardados siguen llegando.
  async redirects() {
    return [
      { source: "/ejemplo", destination: "/", permanent: true },
      { source: "/ejemplo/series", destination: "/ejemplos/series", permanent: true },
    ];
  },
  // Since 16.5 `next dev` also writes a managed upgrade block to AGENTS.md, which `agentRules` does not cover. The repo
  // does not use AGENTS.md; upgrades are tracked with `npm audit`. Next 15 does not know this key: the assertion keeps
  // the demo type-checking there.
  experimental: { agentUpgrade: false } as NextConfig["experimental"],
};

export default nextConfig;
