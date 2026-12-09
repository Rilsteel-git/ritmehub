import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  // Prototype HTML templates are read from disk at request time; include them in the server trace.
  outputFileTracingIncludes: { '/*': ['./legacy/**/*'] },
}

export default nextConfig
