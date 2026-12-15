module.exports = {
  apps: [
    {
      name: 'iam-eats',
      script: 'npx',
      args: 'tsx server.ts',
      interpreter: 'none',
      env: {
        NODE_ENV: 'development',
        PORT: 3003,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3003,
        NEXT_PUBLIC_APP_URL: 'https://iameric.me',
      },
      max_memory_restart: '1024M',
    },
  ],
}
