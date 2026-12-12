import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo versions its own CLAUDE.md (agent team context). Next 16.3+ would otherwise insert its managed block into
  // it whenever `next dev` runs under a coding agent. The pointer to the bundled docs lives in CLAUDE.md instead.
  agentRules: false,
};

export default nextConfig;
