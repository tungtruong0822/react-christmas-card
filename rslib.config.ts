import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rslib/core';

// One bundle per format plus a single stylesheet (dist/index.css, exported as "react-holiday-card/style.css").
export default defineConfig({
  source: { entry: { index: './src/index.ts' }, tsconfigPath: './tsconfig.build.json' },
  lib: [
    { format: 'esm', syntax: 'es2018', dts: true },
    { format: 'cjs', syntax: 'es2018' },
  ],
  output: { target: 'web' },
  plugins: [pluginReact(), pluginSass()],
});
