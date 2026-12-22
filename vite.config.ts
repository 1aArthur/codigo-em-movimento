import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
import vercel from './vercel.json';

const documents = ['trilha-30-dias.md', 'trilha-100-dias.md'];
export default defineConfig({
  plugins: [solid(), {
    name: 'preserve-course-guides',
    async writeBundle(options) {
      await Promise.all(documents.map((file) => copyFile(file, resolve(options.dir ?? 'dist', file))));
    },
  }],
  build: {
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: { input: { app: 'index.html', frame: 'motion-frame.html' } },
  },
  // Preview exercises the same document-specific policies as deployment.
  preview: { headers: {} },
  appType: 'mpa',
  define: { __POLICY_VERSION__: JSON.stringify(vercel.headers.length) },
});
