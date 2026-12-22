const esbuild = require('esbuild');

const watch = process.argv.includes('--watch');
const test = process.argv.includes('--test');
const production = process.env.NODE_ENV === 'production';

/** @type {import('esbuild').BuildOptions} */
const sharedOptions = {
  bundle: true,
  minify: production,
  sourcemap: !production,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
};

async function main() {
  if (test) {
    await esbuild.build({
      ...sharedOptions,
      minify: false,
      sourcemap: false,
      entryPoints: ['src/core/skills.test.ts'],
      outfile: 'dist/core.test.js',
    });
    return;
  }

  const extensionCtx = await esbuild.context({
    ...sharedOptions,
    entryPoints: ['src/extension/extension.ts'],
    outfile: 'dist/extension.js',
    external: ['vscode'],
  });

  const cliCtx = await esbuild.context({
    ...sharedOptions,
    entryPoints: ['src/cli/index.ts'],
    outfile: 'dist/cli.js',
    banner: { js: '#!/usr/bin/env node' },
  });

  const apiCtx = await esbuild.context({
    ...sharedOptions,
    entryPoints: ['src/index.ts'],
    outfile: 'dist/index.js',
  });

  if (watch) {
    await Promise.all([extensionCtx.watch(), cliCtx.watch(), apiCtx.watch()]);
    console.log('[watch] Watching extension, CLI, and API entry points...');
  } else {
    await Promise.all([extensionCtx.rebuild(), cliCtx.rebuild(), apiCtx.rebuild()]);
    await Promise.all([extensionCtx.dispose(), cliCtx.dispose(), apiCtx.dispose()]);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
