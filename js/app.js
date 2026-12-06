/* Editor, Buttons und Speichern */

const editor = document.getElementById('editor');

const STORAGE_KEY = 'md-editor-text';

const SAMPLE = `# Willkommen

Links schreiben, rechts die **A4-Vorschau** sehen.
Ein einfacher Zeilenumbruch wird übernommen.

## Seitenumbruch

Die Vorschau bricht automatisch auf A4-Seiten um.
Einen manuellen Umbruch erzwingst du mit dem Button oben oder mit \`${PAGE_BREAK}\` auf einer eigenen Zeile.

- Listen
- **Fett**, *kursiv*, \`Code\`

> Zitat

| Spalte A | Spalte B |
|----------|----------|
| 1        | 2        |

${PAGE_BREAK}

# Seite 2

\`\`\`js
console.log('Hallo Welt');
\`\`\`
`;

/* ---------- Rendern ---------- */
// Kurz warten, damit nicht bei jedem Tastendruck neu umgebrochen wird
let timer;
function scheduleRender() {
  clearTimeout(timer);
  timer = setTimeout(render, 150);
}

function render() {
  localStorage.setItem(STORAGE_KEY, editor.value);
  paginate(toHtml(editor.value), scheduleRender);

  // Erste Überschrift = Seitentitel = Dateiname beim PDF-Export
  const h1 = pagesEl.querySelector('h1');
  document.title = h1 ? h1.textContent : 'Markdown Editor';
}

/* ---------- Aktionen ---------- */
function insertPageBreak() {
  const { selectionStart: s, selectionEnd: e, value } = editor;
  const text = `\n\n${PAGE_BREAK}\n\n`;
  editor.value = value.slice(0, s) + text + value.slice(e);
  editor.selectionStart = editor.selectionEnd = s + text.length;
  editor.focus();
  render();
}

function exportPdf() {
  render();
  window.print(); // Im Druckdialog "Als PDF sichern" wählen
}

// Tab-Taste fügt Einrückung ein statt den Fokus zu wechseln
editor.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Tab') return;
  ev.preventDefault();
  editor.setRangeText('  ', editor.selectionStart, editor.selectionEnd, 'end');
  scheduleRender();
});

editor.addEventListener('input', scheduleRender);
window.addEventListener('resize', fitToPane);
document.getElementById('btn-break').addEventListener('click', insertPageBreak);
document.getElementById('btn-pdf').addEventListener('click', exportPdf);

/* ---------- Start ---------- */
editor.value = localStorage.getItem(STORAGE_KEY) ?? SAMPLE;
render();
