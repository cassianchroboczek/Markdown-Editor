/* Sync-Scroll: Editor und Vorschau scrollen prozentual gemeinsam */

const syncButton = document.getElementById('btn-sync');
const syncPanes = [document.getElementById('editor'), document.getElementById('preview')];

let syncEnabled = true; // startet immer eingeschaltet

// Position, die wir zuletzt selbst gesetzt haben. Das dadurch ausgelöste
// Scroll-Event der anderen Seite wird ignoriert, sonst schaukeln sich beide hoch.
const expectedTop = new Map();

function scrollRatio(el) {
  const max = el.scrollHeight - el.clientHeight;
  return max > 0 ? el.scrollTop / max : 0;
}

function syncFrom(source) {
  const target = syncPanes.find((el) => el !== source);
  const top = scrollRatio(source) * (target.scrollHeight - target.clientHeight);
  expectedTop.set(target, top);
  target.scrollTop = top;
}

syncPanes.forEach((pane) => {
  pane.addEventListener('scroll', () => {
    if (!syncEnabled) return;
    const expected = expectedTop.get(pane);
    expectedTop.delete(pane);
    if (expected !== undefined && Math.abs(pane.scrollTop - expected) < 2) return;
    syncFrom(pane);
  });
});

syncButton.addEventListener('click', () => {
  syncEnabled = !syncEnabled;
  syncButton.setAttribute('aria-pressed', syncEnabled);
  if (syncEnabled) syncFrom(syncPanes[0]); // beim Einschalten Vorschau an Editor angleichen
});
