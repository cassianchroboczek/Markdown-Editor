/* PDF-Export mit Auswahlfenster (Seitenzahlen ja/nein) */

const exportDialog = document.getElementById('export-dialog');
const pageNumbersOption = document.getElementById('opt-page-numbers');

// Vorschau zeigt Seitenzahlen passend zum Haken im Export-Fenster
function applyPageNumbers() {
  pagesEl.classList.toggle('with-page-numbers', pageNumbersOption.checked);
}

pageNumbersOption.addEventListener('change', applyPageNumbers);

document.getElementById('btn-pdf').addEventListener('click', () => {
  exportDialog.showModal();
});

// returnValue = value des geklickten Buttons ("export" oder "cancel")
exportDialog.addEventListener('close', () => {
  if (exportDialog.returnValue !== 'export') return;
  render();
  window.print(); // Im Druckdialog "Als PDF sichern" wählen
});

applyPageNumbers();
