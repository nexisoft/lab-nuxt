// cms/next.config.mjs
import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Small self-contained server for the Docker image (M8).
  output: 'standalone',
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
