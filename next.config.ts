import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
    // Tailwind CSS v4 via its Turbopack loader (see Next.js docs: getting-started/css).
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'] },
    },
  },
  // Prototype HTML templates are read from disk at request time; include them in the server trace.
  outputFileTracingIncludes: { '/*': ['./legacy/**/*'] },
}

export default nextConfig
