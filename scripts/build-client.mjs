import fs from 'node:fs/promises';
import path from 'node:path';
import autoprefixer from 'autoprefixer';
import esbuild from 'esbuild';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';

const isWatch = process.argv.includes('--watch');
const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

async function buildCss() {
  const cssIn = await fs.readFile(path.join(rootDir, 'src', 'index.css'), 'utf8');
  const result = await postcss([tailwindcss('./tailwind.config.cjs'), autoprefixer]).process(cssIn, {
    from: path.join(rootDir, 'src', 'index.css'),
    to: path.join(assetsDir, 'tailwind.css'),
  });
  await fs.mkdir(assetsDir, { recursive: true });
  await fs.writeFile(path.join(assetsDir, 'tailwind.css'), result.css, 'utf8');
}

async function writeHtml() {
  const rawHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
  const prodHtml = rawHtml
    .replace('</head>', '    <link rel="stylesheet" href="/assets/tailwind.css" />\n  </head>')
    .replace(
      '<script type="module" src="/src/main.tsx"></script>',
      '<script type="module" src="/assets/index.js"></script>'
    );
  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(path.join(distDir, 'index.html'), prodHtml, 'utf8');
}

async function copyPublic() {
  const pubDir = path.join(rootDir, 'public');
  try {
    await fs.cp(pubDir, distDir, { recursive: true });
  } catch {
    // no public dir
  }
}

async function main() {
  await buildCss();
  await writeHtml();
  await copyPublic();

  const ctx = await esbuild.context({
    entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
    bundle: true,
    format: 'esm',
    minify: !isWatch,
    sourcemap: isWatch,
    outfile: path.join(assetsDir, 'index.js'),
    jsx: 'automatic',
    define: {
      'process.env.NODE_ENV': JSON.stringify(isWatch ? 'development' : 'production'),
    },
  });

  if (isWatch) {
    await ctx.watch();
    console.log('Client watcher active -> dist/assets/index.js');
  } else {
    await ctx.rebuild();
    await ctx.dispose();
    console.log('Client built cleanly -> dist/');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
