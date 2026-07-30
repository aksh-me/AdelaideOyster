import { withPayload } from '@payloadcms/next/withPayload'

/* Vercel sets VERCEL; most other CI sets CI. Either means: do not relocate the
   build output. */
const isCI = Boolean(process.env.VERCEL || process.env.CI)

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /* LOCAL builds write to their own directory. Sharing `.next` with a running
     dev server means `next build` deletes the chunks the dev server is still
     serving — the page then returns 200 with valid HTML but 404s on
     main-app.js, so React never hydrates and every client component silently
     does nothing. It looks like a component bug, not a build collision.

     CI must never do this. Vercel looks for `.next` by name and fails the
     deploy with "output directory .next was not found" if the build wrote
     somewhere else. There is no dev server on a build machine, so the problem
     the override solves cannot occur there anyway. */
  distDir: isCI ? '.next' : process.env.NEXT_DIST_DIR || '.next',
  images: {
    // Hero and editorial crops are served at large sizes; the raw bar cards are small.
    // Keeping the ladder tight avoids generating variants nothing requests.
    deviceSizes: [640, 828, 1080, 1200, 1920, 2560],
    imageSizes: [96, 160, 256, 384],
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    // GSAP and Lenis are imported in a single client provider; this keeps their
    // barrel imports from pulling the whole package into the shared chunk.
    optimizePackageImports: ['gsap', 'motion'],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
