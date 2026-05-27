import { defineConfig } from 'tsup';

export default defineConfig((options) => ({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: !options.watch,
  clean: true,
  external: ['react', 'react-dom', 'framer-motion'],
}));
