// A keyboard event only produces a draft. The explicit Save button in
// the notebook is the only way to write to storage.
export type Editor = ((initial: string, limit: number) => Promise<string | undefined>) & {
  cancel?: () => void;
};

export function nativeEditor(sdk: any): Editor | undefined {
  const observes = (event: string) =>
    typeof sdk?.['onKeyboard' + event] === 'function' &&
    typeof sdk['offKeyboard' + event] === 'function';
  if (!sdk?.showKeyboard || (!observes('Complete') && !observes('Confirm'))) return;
  let cancel: (() => void) | undefined;
  const edit: Editor = (initial, limit) =>
    new Promise((resolve, reject) => {
      cancel?.();
      let finished = false,
        value = initial;
      const subscriptions: (() => void)[] = [];
      const input = (event?: { value?: string }) => {
        if (typeof event?.value === 'string') value = event.value;
      };
      const finish = (event?: { value?: string }, failed = false) => {
        if (finished) return;
        finished = true;
        input(event);
        cancel = undefined;
        for (const off of subscriptions) {
          try {
            off();
          } catch {}
        }
        if (failed) reject(Error('KEYBOARD_UNAVAILABLE'));
        else resolve(value);
      };
      const failed = () => finish(undefined, true);
      const subscribe = (event: string, handler: (event: { value?: string }) => void) => {
        if (!observes(event)) return;
        subscriptions.push(() => sdk['offKeyboard' + event](handler)?.catch?.(() => {}));
        sdk['onKeyboard' + event](handler)?.catch?.(failed);
      };
      cancel = () => {
        finish();
        try {
          sdk.hideKeyboard?.({})?.catch?.(() => {});
        } catch {}
      };
      try {
        subscribe('Input', input);
        subscribe('Confirm', finish);
        subscribe('Complete', finish);
        sdk
          .showKeyboard({
            defaultValue: initial,
            maxLength: limit * 2,
            multiple: true,
            confirmHold: false,
            confirmType: 'done',
            fail: failed,
          })
          ?.catch?.(failed);
      } catch {
        failed();
      }
    });
  edit.cancel = () => cancel?.();
  return edit;
}
