// A self-contained copy for opening with file://. Keep the normal Vite build
// separate so deployed pages can cache shared assets.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const result = await build({
  root, configFile: false, publicDir: false, plugins: [react()],
  build: {
    write: false, cssCodeSplit: false, assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      input: join(root, 'src/main.tsx'),
      output: { format: 'iife', inlineDynamicImports: true },
    },
  },
})
const js = result.output.filter(item => item.type === 'chunk')
const css = result.output.find(item => item.fileName.endsWith('.css'))
if (js.length !== 1 || !css || result.output.length !== 2) throw new Error('Unexpected external dependencies in offline build')
const template = await readFile(join(root, 'index.html'), 'utf8')
const html = template.replace(/<script type="module">[\s\S]*?<\/script>/, () => '<style>' + css.source + '</style>')
  .replace('<script type="module" src="/src/main.tsx"></script>', () => '<script>' + js[0].code.replace(/<\/script/gi,'<\\/script') + '</script>')
if (html.includes('src="/src/') || !html.includes('<style>')) throw new Error('Cannot inject offline application into index.html')
await writeFile(join(root,'比奇堡保卫战.html'), html)
console.log('比奇堡保卫战.html', Math.round(Buffer.byteLength(html) / 1024), 'KiB')
