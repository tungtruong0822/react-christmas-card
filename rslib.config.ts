import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rslib/core';

// One bundle per format plus a single stylesheet (dist/index.css, exported as "react-christmas-card/style.css").
export default defineConfig({
  source: { entry: { index: './src/index.ts' }, tsconfigPath: './tsconfig.build.json' },
  // 'use client' lets Next.js App Router server components render the card directly.
  lib: [
    { format: 'esm', syntax: 'es2018', dts: true, banner: { js: "'use client';" } },
    { format: 'cjs', syntax: 'es2018', banner: { js: "'use client';" } },
  ],
  output: { target: 'web' },
  plugins: [pluginReact(), pluginSass()],
});
