let timer: number | undefined;
const LATER = 'underfoot:notice';

/** Show a note once the page has reloaded. */
export function toastAfterReload(text: string): void {
  try {
    sessionStorage.setItem(LATER, text);
  } catch {
    // no session storage: skip the note
  }
}

/** Show a note left by toastAfterReload, if there is one. */
export function showPendingToast(): void {
  try {
    const text = sessionStorage.getItem(LATER);
    if (!text) return;
    sessionStorage.removeItem(LATER);
    toast(text, 4500);
  } catch {
    // no session storage
  }
}

/** A short handwritten note that slides in at the top of the screen. */
export function toast(text: string, ms = 3200): void {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add('show');
  window.clearTimeout(timer);
  timer = window.setTimeout(() => el!.classList.remove('show'), ms);
}
