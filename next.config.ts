import type { NextConfig } from 'next';
import { resolve } from 'path';

const mongoosePath = resolve('./node_modules/mongoose');

const nextConfig: NextConfig = {
    basePath: '/eats',
    env: {
        NEXT_PUBLIC_BASE_PATH: '/eats',
    },
    outputFileTracingRoot: resolve('..'),
    transpilePackages: ['@iam/shared-types', '@iam/db', '@iam/ui'],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'iameric-bucket.s3.us-west-1.amazonaws.com',
                pathname: '/**',
            },
        ],
    },
    serverExternalPackages: ['mongoose', 'jose', 'sharp'],
    async headers() {
        return [
            {
                source: '/_next/static/:path*',
                headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
            },
            {
                source: '/_next/data/:path*',
                headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
            },
            {
                source: '/:path*',
                headers: [
                    { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
                    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
                    { key: 'Content-Security-Policy', value: "connect-src 'self' wss: ws: https: http:" },
                ],
            },
        ];
    },
    experimental: {
        serverActions: { bodySizeLimit: '10mb' },
    },
    webpack: (config, { isServer }) => {
        if (isServer) {
            const existingExternals = Array.isArray(config.externals)
                ? config.externals
                : config.externals ? [config.externals] : [];
            config.externals = [
                ({ request }: { request?: string }, callback: (err?: null, result?: string) => void) => {
                    if (request === 'mongoose') { callback(null, `commonjs ${mongoosePath}`); return; }
                    callback();
                },
                ...existingExternals,
            ];
        }
        if (!isServer) {
            config.resolve.alias = {
                ...config.resolve.alias,
                '@/app/lib/mongoose': false,
            };
            config.resolve.fallback = {
                ...config.resolve.fallback,
                fs: false, net: false, tls: false, crypto: false,
                child_process: false, mongoose: false,
            };
            config.module.rules.push({ test: /\.html$/, loader: 'ignore-loader' });
        }
        return config;
    },
};

export default nextConfig;
