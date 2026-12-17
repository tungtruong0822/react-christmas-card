import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginSass } from '@rsbuild/plugin-sass';

// Demo page: renders the card straight from ../src, so edits show up live.
export default defineConfig({
  source: { entry: { index: './demo/main.tsx' } },
  html: { title: 'react-christmas-card: animated Christmas card for React' },
  server: { port: 5180 },
  output: { distPath: { root: 'demo-dist' } },
  plugins: [pluginReact(), pluginSass()],
});
