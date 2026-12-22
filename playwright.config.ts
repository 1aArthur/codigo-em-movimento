import { defineConfig } from '@playwright/test';

const remote = process.env.SMOKE_URL;
const local = 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './e2e',
  timeout: 20_000,
  workers: 2,
  use: { baseURL: remote || local, locale: 'pt-BR', browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: remote ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: local,
    reuseExistingServer: Boolean(process.env.CI) === false,
  },
});
