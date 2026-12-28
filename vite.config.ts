import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
export default defineConfig({ base: '/sanctuary-forge/', plugins: [preact()], test: { environment: 'node' } });
