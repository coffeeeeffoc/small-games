import type { Editor } from './creator/Keyboard';

export function journalEditor(show: (dialog: HTMLDialogElement) => void): Editor {
  const dialog = document.querySelector<HTMLDialogElement>('#write-entry')!,
    field = dialog.querySelector('textarea')!,
    mirror = dialog.querySelector<HTMLElement>('.mirror')!,
    pen = dialog.querySelector<HTMLElement>('.nib')!,
    save = dialog.querySelector<HTMLButtonElement>('button[value=ok]')!;
  const edit: Editor = (initial, _preview, reduced) =>
    new Promise((resolve) => {
      const viewport = window.visualViewport;
      const marker = document.createElement('span');
      // Match the textarea's exact wrap point, including the next word and a
      // trailing newline. Keep the mirror inside the private editor only.
      marker.textContent = '\u200b';
      let frame = 0;
      function place() {
        frame = 0;
        if (!dialog.open) return;
        const i =
          field.selectionDirection === 'backward' ? field.selectionStart : field.selectionEnd;
        mirror.style.width = field.clientWidth + 'px';
        mirror.replaceChildren(field.value.slice(0, i), marker, field.value.slice(i));
        const x = marker.offsetLeft - field.scrollLeft,
          y = marker.offsetTop - field.scrollTop + marker.offsetHeight - 2;
        pen.hidden = y < 5 || y > field.clientHeight + 4 || !field.value;
        pen.style.left = x + 2 + 'px';
        pen.style.top = y + 'px';
        pen.classList.toggle('edge', x > field.clientWidth - 36);
      }
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(place);
      };
      const fit = () => {
        const height = viewport?.height || innerHeight;
        dialog.style.setProperty('--visible', height + 'px');
        dialog.style.setProperty(
          '--floor',
          Math.max(0, innerHeight - height - (viewport?.offsetTop || 0)) + 'px',
        );
        schedule();
      };
      const update = () => {
        save.disabled = !field.value.trim();
        schedule();
      };
      const write = () => {
        update();
        if (reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        pen.getAnimations?.().forEach((anim) => anim.cancel());
        pen.animate?.(
          [
            { transform: 'rotate(1deg)' },
            { transform: 'translate(-3px,2px) rotate(8deg)' },
            { transform: 'translate(2px,-3px) rotate(-6deg)' },
            { transform: 'none' },
          ],
          { duration: 260, easing: 'ease-out' },
        );
      };
      const listeners: [EventTarget, string, EventListener][] = [
        [field, 'scroll', schedule],
        [field, 'input', write],
        [field, 'keyup', schedule],
        [field, 'pointerup', schedule],
        [document, 'selectionchange', schedule],
        [window, 'resize', fit],
      ];
      if (viewport) listeners.push([viewport, 'resize', fit], [viewport, 'scroll', fit]);
      field.value = initial;
      dialog.returnValue = '';
      show(dialog);
      for (const [target, event, handler] of listeners) target.addEventListener(event, handler);
      dialog.onclose = () => {
        for (const [target, event, handler] of listeners)
          target.removeEventListener(event, handler);
        cancelAnimationFrame(frame);
        const text = field.value;
        // Backgrounding preserves an unsaved draft, but never writes it.
        resolve(
          dialog.returnValue === 'ok'
            ? { text, save: true }
            : dialog.returnValue === 'pause'
              ? text
              : undefined,
        );
        field.value = '';
        mirror.replaceChildren();
        pen.hidden = true;
        dialog.onclose = null;
      };
      fit();
      update();
      field.focus({ preventScroll: true });
    });
  edit.overlay = true;
  edit.cancel = () => {
    if (dialog.open) dialog.close('pause');
  };
  return edit;
}
