export const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const refuse = (what: string): never => {
  throw new Error(`Markdown not supported: ${what.slice(0, 80)}`);
};

function inline(text: string): string {
  // Splitting by backticks leaves code in the odd places.
  const parts = text.split('`');
  if (parts.length % 2 === 0) refuse(text);
  const codes: string[] = [];
  const marked = parts.map((part, i) => (i % 2 === 0 ? part : `\u0000${codes.push(part) - 1}\u0000`)).join('');
  if (marked.includes('![')) refuse(text);
  const html = escapeHtml(marked)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, target: string) =>
      (/^https?:\/\/|^\.\.\/[a-z]+\/(?:\d{3}\/)?$/.test(target) ? `<a href="${target}">${label}</a>` : refuse(target)));
  if (html.includes('**')) refuse(text);
  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => `<code>${escapeHtml(codes[Number(i)])}</code>`);
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => inline(cell.trim()));

function table(rows: string[]): string {
  if (rows.length < 3 || !/^\|(\s*:?-+:?\s*\|)+$/.test(rows[1])) refuse(rows[0]);
  const head = cells(rows[0]).map((cell) => `<th scope="col">${cell}</th>`).join('');
  const body = rows.slice(2).map((row) => `<tr>${cells(row).map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('\n');
  return `<div class="table" tabindex="0"><table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${body}\n</tbody></table></div>`;
}

const KINDS = [
  { name: 'ul', starts: /^- / }, { name: 'ol', starts: /^\d+\. / }, { name: 'table', starts: /^\|/ },
] as const;
const kindOf = (line: string) => KINDS.find(({ starts }) => starts.test(line));

/** The Markdown of the reports, without their title. Anything else is an error, so that it never comes out wrong. */
export function toHtml(markdown: string): string {
  const lines = markdown.replaceAll('\r', '').split('\n');
  const out: string[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const kind = kindOf(line);
    if (line.trim() === '' || /^# /.test(line)) i++;
    else if (/^(>|\s|####)/.test(line)) refuse(line);
    else if (line.startsWith('```')) {
      const end = lines.indexOf('```', i + 1);
      if (end < 0) refuse(line);
      out.push(`<pre tabindex="0"><code>${escapeHtml(lines.slice(i + 1, end).join('\n'))}</code></pre>`);
      i = end + 1;
    } else if (line.startsWith('#')) {
      const [, marks, title] = /^(##+) (.+)$/.exec(line) ?? refuse(line);
      out.push(`<h${marks.length}>${inline(title)}</h${marks.length}>`);
      i++;
    } else if (kind) {
      const block: string[] = [];
      while (i < lines.length && kind.starts.test(lines[i])) block.push(lines[i++]);
      if (i < lines.length && /^\s+\S/.test(lines[i])) refuse(lines[i]);
      out.push(kind.name === 'table' ? table(block)
        : `<${kind.name}>\n${block.map((item) => `<li>${inline(item.replace(kind.starts, ''))}</li>`).join('\n')}\n</${kind.name}>`);
    } else {
      const block: string[] = [];
      while (i < lines.length && lines[i].trim() !== '' && !/^(#|```)/.test(lines[i]) && !kindOf(lines[i])) block.push(lines[i++]);
      out.push(`<p>${inline(block.join(' '))}</p>`);
    }
  }
  return out.join('\n');
}
