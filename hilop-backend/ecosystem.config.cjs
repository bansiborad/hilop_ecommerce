/** PM2 process file — run from hilop-backend after `npm run build` */
module.exports = {
  apps: [
    {
      name: 'hilop-api',
      script: 'dist/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
    },
  ],
};
