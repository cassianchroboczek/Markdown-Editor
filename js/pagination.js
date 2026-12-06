/* Verteilt das gerenderte HTML auf A4-Seiten */

const pagesEl = document.getElementById('pages');
const previewEl = document.getElementById('preview');

// Legt eine leere A4-Seite an und gibt den Inhaltsbereich zurück
function newPage() {
  const page = document.createElement('div');
  page.className = 'page';
  const body = document.createElement('div');
  body.className = 'markdown-body';
  page.appendChild(body);

  // Seitenzahl (sichtbar nur, wenn #pages die Klasse "with-page-numbers" hat)
  const number = document.createElement('span');
  number.className = 'page-number';
  number.textContent = pagesEl.children.length + 1;
  page.appendChild(number);

  pagesEl.appendChild(page);
  return body;
}

const overflows = (body) => body.scrollHeight > body.clientHeight + 1;
const isHeading = (el) => /^H[1-6]$/.test(el.tagName);

// onImageLoad: wird aufgerufen, wenn ein Bild nachlädt (Höhe ändert sich -> neu umbrechen)
function paginate(html, onImageLoad) {
  const source = document.createElement('div');
  source.innerHTML = html;
  source.querySelectorAll('pre code').forEach((el) => hljs.highlightElement(el));

  pagesEl.style.zoom = 1; // ungezoomt messen
  pagesEl.innerHTML = '';
  let body = newPage();

  // Block für Block einfügen, bis die Seite überläuft
  for (const node of [...source.children]) {
    if (node.classList.contains('page-break')) {
      body = newPage();
      continue;
    }

    body.appendChild(node);
    // Ein einzelner Block, der größer als eine Seite ist, bleibt stehen (wird abgeschnitten)
    if (!overflows(body) || body.children.length === 1) continue;

    // Passt nicht mehr -> auf neue Seite, Überschriften direkt davor mitnehmen
    const moving = [node];
    node.remove();
    while (body.children.length > 1 && isHeading(body.lastElementChild)) {
      moving.unshift(body.lastElementChild);
      body.lastElementChild.remove();
    }
    body = newPage();
    moving.forEach((el) => body.appendChild(el));
  }

  pagesEl.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', onImageLoad, { once: true });
  });

  fitToPane();
}

// Seiten verkleinern, wenn die Vorschau schmaler als A4 ist
function fitToPane() {
  const available = previewEl.clientWidth - 48; // 2 x 24px Padding
  const pageWidth = pagesEl.offsetWidth;
  pagesEl.style.zoom = Math.min(1, available / pageWidth);
}
