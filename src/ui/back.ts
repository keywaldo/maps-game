/**
 * The phone's back button closes whatever is open on top (the journal, a
 * species page, an observation), instead of leaving the app.
 *
 * Each overlay adds a step to the browser history when it opens. Pressing
 * back takes that step away and we close the overlay. When an overlay is
 * closed some other way (its close button), we take its step away ourselves
 * so the history stays in line with what's on screen.
 */

const open: (() => void)[] = [];
/** Steps we removed ourselves, whose popstate we should ignore. */
let ours = 0;

// Reopened on a step an overlay left behind (say, after deleting the journal
// reloads the app): step back to where the app itself began.
const leftover = (history.state as { underfoot?: number } | null)?.underfoot;
if (typeof leftover === 'number' && leftover > 0) {
  ours++;
  history.go(-leftover);
}

window.addEventListener('popstate', () => {
  if (ours > 0) {
    ours--;
    return;
  }
  open.pop()?.();
});

/**
 * Call when an overlay opens, with the function that closes it. Returns a
 * function the overlay must call whenever it closes, however that happens.
 */
export function closeOnBack(close: () => void): () => void {
  const entry = () => close();
  open.push(entry);
  history.pushState({ underfoot: open.length }, '');
  return () => {
    const i = open.lastIndexOf(entry);
    if (i < 0) return; // closed by the back button: its step is already gone
    open.splice(i, 1);
    ours++;
    history.back();
  };
}
