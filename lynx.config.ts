import { defineConfig } from '@lynx-js/rspeedy';
import { pluginReactLynx } from '@lynx-js/react-rsbuild-plugin';

export default defineConfig({
  plugins: [pluginReactLynx()],
  source: { entry: { main: './motion/main.tsx' } },
  environments: {
    web: { output: { distPath: { root: 'build/motion' }, assetPrefix: '/motion/' } },
  },
});
