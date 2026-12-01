// npm run build        -> dist/: the folder build, for shipping (itch.io, a website)
// npm run build:single -> dist-single/index.html: one file with everything
//                         inlined, which every check opens from disk
// Vitest reads the test block; Playwright has its own config.
import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execSync } from 'node:child_process';

// The test version shown on the start screen: the commit the build came from, a mark when the
// working tree has changes not committed yet, and the build's date and time (Recife).
function versao(): string {
  const git = (cmd: string) => { try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
  const commit = git('git rev-parse --short HEAD') || 'sem-git';
  const sujo = git('git status --porcelain -- src data index.html') ? '+mudanças' : '';
  const quando = new Date().toLocaleString('pt-BR', { timeZone: 'America/Recife', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `${commit}${sujo} · ${quando}`;
}

export default defineConfig(({ mode }) => mode === 'laboratorio2' ? {
  // npm run laboratorio2 -> dist-lab2/v2.html: o Laboratório v2 num arquivo só (abre sem servidor)
  root: 'tools/laboratorio', base: './', publicDir: false, plugins: [viteSingleFile()],
  build: { outDir: '../../dist-lab2', emptyOutDir: true, rolldownOptions: { input: 'tools/laboratorio/v2.html' } },
} : mode === 'laboratorio' ? {
  // npm run laboratorio -> dist-lab/: o Laboratório de Personagens (ferramenta, fora do jogo)
  root: 'tools/laboratorio', base: './', publicDir: false,
  build: { outDir: '../../dist-lab', emptyOutDir: true, assetsInlineLimit: 0, rolldownOptions: { input: { index: 'tools/laboratorio/index.html', v2: 'tools/laboratorio/v2.html' } } },
} : ({
  // Relative paths, so the build works from any folder, itch.io included.
  base: './',
  // Assets are imported in the code (new URL('../assets/x.png', import.meta.url)),
  // so Vite hashes them and the single file inlines them. A public folder would
  // not be inlined, so there is none.
  publicDir: false,
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  define: { __VERSAO__: JSON.stringify(versao()) },
  // The game's page only: other pages in the project (one-shots in prototypes/)
  // are not scanned for packages.
  optimizeDeps: { entries: ['index.html'] },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    emptyOutDir: true,
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
}));
