import { posix as path } from 'node:path';

export const markdown = /\.(?:mdx?|markdown)$/i;
export const artifact = /\.(?:html?|csv|tsv|pdf|xlsx?|docx?|pptx?|ipynb|rst|adoc|jsonl?|xml|txt|ya?ml)$/i;

function local(from, href) {
  if (href?.startsWith('#')) return { to: from, fragment: href.slice(1) };
  if (!href || /^(?:[a-z][\w+.-]*:|\/\/|\?)/i.test(href)) return;
  const [file, fragment] = href.split('#', 2);
  let name;
  try {
    name = decodeURIComponent(file.split('?')[0]);
  } catch {
    name = file;
  }
  const to = path.normalize(name.startsWith('/') ? name.slice(1) : path.join(path.dirname(from), name));
  return { to: to.replace(/\/$/, ''), fragment };
}

const root = 'https://repository.invalid';
function htmlBase(from, text) {
  if (!/\.html?$/i.test(from)) return;
  const href = /<base\b[^>]*?\shref\s*=\s*["']([^"']*)["']/i.exec(text.replace(/<!--[\s\S]*?-->/g, ''))?.[1];
  if (!href) return;
  const page = new URL(from.split('/').map(encodeURIComponent).join('/'), root);
  if (URL.canParse(href, page)) return new URL(href, page);
}

// A static subset of Markdown. Keep source locations and ignore fenced examples.
export function links(from, text) {
  const base = htmlBase(from, text);
  const definitions = new Map();
  const refs = [];
  const found = [];
  const id = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();
  let fence;
  let line = 0;
  function add(href, at = line, kind) {
    if (base && URL.canParse(href, base)) {
      const url = new URL(href, base);
      if (url.origin !== root) return;
      href = url.pathname + url.hash;
    }
    const target = local(from, href);
    if (target) found.push({ from, line: at, ...target, kind });
  }
  for (let raw of text.split(/\r?\n/)) {
    line++;
    if (markdown.test(from)) {
      const marker = /^\s*(\x60{3,}|~{3,})/.exec(raw)?.[1];
      if (fence) {
        if (marker?.startsWith(fence) && marker === raw.trim()) fence = undefined;
        continue;
      }
      if (marker) { fence = marker; continue; }

      raw = raw.replace(/(\x60+).*?\1/g, 'code');
      const def = /^\s*\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))/.exec(raw);
      if (def) {
        definitions.set(id(def[1]), def[2] ?? def[3]);
        continue;
      }
      // An instruction import is a real edge even in a one-line host entry.
      const imported = /^\s*@([^\s]+\.(?:mdx?|markdown))\s*$/i.exec(raw);
      if (imported) add(imported[1], line, 'import');
      const inline = /\[[^\]]*\]\(\s*(?:<([^>]+)>|((?:\\[()]|[^\s()\\]|\([^()]*\))+))(?:\s+["'][^"']*["'])?\s*\)/g;
      raw = raw.replace(inline, (_, angle, plain) => {
        add((angle ?? plain).replace(/\\([()])/g, '$1'));
        return '';
      });
      for (const match of raw.matchAll(/\[([^\]]+)\](?:\[([^\]]*)\])?/g)) {
        refs.push({ id: id(match[2] || match[1]), line });
      }
    }
    for (const m of raw.matchAll(/<(?:a|link|img|script|iframe)\b[^>]*?\s(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
      add(m[1]);
    }
  }
  for (const ref of refs) add(definitions.get(ref.id), ref.line);
  return found;
}

// Literal uses are leads for inspection. Keep ambiguous basenames and scan patterns separate.
export function consumers(from, text, byName) {
  const result = [];
  let line = 0;
  for (const raw of text.split(/\r?\n/)) {
    line++;
    if (!/\.(?:mdx?|markdown|html?|csv|tsv|pdf|xlsx?|docx?|pptx?|ipynb|rst|adoc|jsonl?|xml|txt|ya?ml)\b/i.test(raw)) continue;
    if (/(?:[*?]|\.(?:endsWith|includes)\s*\()[^'"\x60\n]*['"\x60]?\.(?:mdx?|markdown)\b/i.test(raw)) {
      result.push({ from, line, kind: 'pattern' });
    }
    // Include unquoted paths in shell scripts, CI and build manifests.
    const tokens = /(['"\x60])([^'"\x60\n]+)\1|(?:^|[\s=:(])([\w./-]+\.(?:mdx?|markdown))(?=$|[\s;,)\]]|\.(?:\s|$))/giu;
    const seen = new Set();
    for (const m of raw.matchAll(tokens)) {
      const value = (m[2] ?? m[3]).replaceAll('\\', '/').split(/[?#]/)[0];
      if (seen.has(value)) continue;
      seen.add(value);
      if (!value || /[:*$]/.test(value)) continue;
      const candidates = byName.get(path.basename(value));
      if (!candidates) {
        // A generated asset can connect a producer and a reader without a tracked output.
        if (markdown.test(value) && path.extname(value)) {
          result.push({ from, line, kind: 'unresolved', name: value });
        }
        continue;
      }
      const roots = [path.normalize(value.replace(/^\//, '')), path.join(path.dirname(from), value)];
      const matches = candidates.filter((name) => roots.includes(name));
      if (!value.includes('/') && candidates.length > 1) {
        result.push({ from, line, kind: 'basename', name: value, candidates });
      } else if (matches.length) {
        for (const to of matches) result.push({ from, line, kind: 'literal', to });
      } else if (candidates.length === 1 && !value.includes('/')) {
        result.push({ from, line, kind: 'basename', name: value, candidates });
      }
    }
  }
  return result;
}
