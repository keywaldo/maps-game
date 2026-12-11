let timer: number | undefined;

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
