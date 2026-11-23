import { readFile, writeFile } from 'node:fs/promises';

const base = new URL('../dist/', import.meta.url);
const [output = 'Robos_Lab.html'] = process.argv.slice(2);
const built = await readFile(new URL('index.html', base), 'utf8');
const script = /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/;
const stylesheet = /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/;
const paths = [script, stylesheet].map(pattern => built.match(pattern)?.[1]?.replace(/^\//, ''));
if (paths.some(path => !path)) throw new Error('The Vite build must contain a script and stylesheet.');
const [js, css] = await Promise.all(paths.map(path => readFile(new URL(path, base), 'utf8')));
await writeFile(output, built.replace(script, () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>').replace(stylesheet, () => '<style>' + css + '</style>'));
