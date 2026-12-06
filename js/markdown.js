/* Markdown -> HTML (nutzt die Bibliothek "marked") */

const PAGE_BREAK = '<!-- pagebreak -->';

// Erkennt "<!-- pagebreak -->" oder "\pagebreak" auf einer eigenen Zeile
const PAGE_BREAK_LINE = /^\s*(<!-{2}\s*pagebreak\s*-{2}>|\\pagebreak)\s*$/i;

marked.setOptions({
  gfm: true,
  breaks: true // einfacher Zeilenumbruch im Text = Zeilenumbruch in der Vorschau
});

function toHtml(md) {
  // Seitenumbruch-Marker in ein <div> umwandeln, das pagination.js erkennt.
  // Innerhalb von ```-Codeblöcken wird nichts ersetzt.
  let inCode = false;
  const lines = md.split('\n').map((line) => {
    if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
    if (!inCode && PAGE_BREAK_LINE.test(line)) {
      return '\n<div class="page-break"></div>\n';
    }
    return line;
  });
  return marked.parse(lines.join('\n'));
}
