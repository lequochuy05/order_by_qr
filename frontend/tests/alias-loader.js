import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(__dirname, '../src');

const ALIAS_MAP = [
  ['@app', path.join(SRC_ROOT, 'app')],
  ['@pages', path.join(SRC_ROOT, 'pages')],
  ['@widgets', path.join(SRC_ROOT, 'widgets')],
  ['@features', path.join(SRC_ROOT, 'features')],
  ['@entities', path.join(SRC_ROOT, 'entities')],
  ['@shared', path.join(SRC_ROOT, 'shared')],
  ['@', SRC_ROOT],
];

const resolveFilePath = (candidatePath) => {
  if (fs.existsSync(candidatePath)) {
    const stat = fs.statSync(candidatePath);
    if (stat.isFile()) return candidatePath;
    if (stat.isDirectory()) {
      for (const indexName of ['index.js', 'index.jsx']) {
        const indexPath = path.join(candidatePath, indexName);
        if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
          return indexPath;
        }
      }
    }
  }
  for (const ext of ['.js', '.jsx']) {
    const withExt = `${candidatePath}${ext}`;
    if (fs.existsSync(withExt) && fs.statSync(withExt).isFile()) {
      return withExt;
    }
  }
  return null;
};

export function resolve(specifier, context, nextResolve) {
  for (const [alias, targetRoot] of ALIAS_MAP) {
    if (specifier === alias || specifier.startsWith(`${alias}/`)) {
      const relativeSubpath = specifier === alias ? '' : specifier.slice(alias.length + 1);
      const resolvedPath = resolveFilePath(path.join(targetRoot, relativeSubpath));
      if (resolvedPath) {
        return {
          url: pathToFileURL(resolvedPath).href,
          shortCircuit: true,
        };
      }
    }
  }
  return nextResolve(specifier, context);
}

export function load(url, context, nextLoad) {
  if (url.endsWith('.jsx')) {
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default function ComponentStub() { return null; }\n',
    };
  }
  if (url.endsWith('.css')) {
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default {};\n',
    };
  }
  return nextLoad(url, context);
}
