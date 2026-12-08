/* Editor, Buttons und Speichern */

const editor = document.getElementById('editor');

const STORAGE_KEY = 'md-editor-text';
const ORIENTATION_KEY = 'md-editor-landscape';

const landscapeButton = document.getElementById('btn-landscape');
const pageStyle = document.getElementById('page-style');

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

// Hoch- oder Querformat für das ganze Dokument (Vorschau + PDF)
function setLandscape(on) {
  document.documentElement.classList.toggle('landscape', on);
  landscapeButton.setAttribute('aria-pressed', on);
  // @page lässt sich nicht per Klasse umschalten, daher direkt setzen
  pageStyle.textContent = `@page { size: A4 ${on ? 'landscape' : 'portrait'}; margin: 0; }`;
  localStorage.setItem(ORIENTATION_KEY, on);
}

function toggleLandscape() {
  setLandscape(landscapeButton.getAttribute('aria-pressed') !== 'true');
  render(); // Seiten haben neue Maße -> neu umbrechen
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
landscapeButton.addEventListener('click', toggleLandscape);

/* ---------- Start ---------- */
editor.value = localStorage.getItem(STORAGE_KEY) ?? SAMPLE;
setLandscape(localStorage.getItem(ORIENTATION_KEY) === 'true');
render();
