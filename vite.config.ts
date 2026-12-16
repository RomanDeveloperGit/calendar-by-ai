import path from 'node:path';

import { defineConfig } from 'vite';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';

export default defineConfig(({ command }) => {
  const isDev = command === 'serve';
  process.env.NODE_ENV = isDev ? 'development' : 'production';

  return {
    base: '//romandevelopergit',
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    css: {
      modules: {
        generateScopedName: isDev
          ? '[local]_[hash:base64:5]'
          : '[hash:base64:12]',
        localsConvention: 'camelCaseOnly',
      },
    },
    server: {
      port: process.env.PORT ? Number(process.env.PORT) : undefined,
      proxy: {
        '/api': {
          target: process.env.API_ORIGIN,
        },
      },
    },
    build: {
      sourcemap: true,
    },
    envDir: false,
  };
});
