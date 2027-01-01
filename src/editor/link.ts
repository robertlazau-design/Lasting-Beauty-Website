/**
 * Marissa's private edit link: https://lasting-beautysalon.com/?edit=marissa
 * It lets her mark up the site and send Robert the list. It can't change the site itself.
 * Regular visitors never download the editor.
 */
const KEY = 'lb_editing';

/** True when this tab came in through the edit link (remembered while she moves between pages). */
export function isEditing(): boolean {
  const opened = new URLSearchParams(window.location.search).get('edit') === 'marissa';
  try {
    if (opened) sessionStorage.setItem(KEY, '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return opened;
  }
}

/** Back to the normal site. Her changes stay saved for next time. */
export function leaveEditing(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* storage is off, the address below is enough */
  }
  window.location.href = window.location.pathname;
}
