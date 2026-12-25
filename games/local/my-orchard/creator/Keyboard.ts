// Native IMEs return a draft. The H5 editor also has an explicit Save button.
export type Editor = ((
  initial: string,
  preview: (text: string) => void,
  reduced: boolean,
) => Promise<string | { text: string; save: true } | undefined>) & {
  overlay?: boolean;
  cancel?: () => void;
};

export function nativeEditor(sdk: any): Editor | undefined {
  const observes = (event: string) =>
    typeof sdk?.['onKeyboard' + event] === 'function' &&
    typeof sdk['offKeyboard' + event] === 'function';
  if (!sdk?.showKeyboard || (!observes('Complete') && !observes('Confirm'))) return;
  let cancel: (() => void) | undefined;
  const edit: Editor = (initial, preview) =>
    new Promise((resolve, reject) => {
      cancel?.();
      let finished = false,
        value = initial;
      const subscriptions: (() => void)[] = [];
      const input = (event?: { value?: string }) => {
        if (typeof event?.value === 'string') {
          value = event.value;
          preview(value);
        }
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
            maxLength: -1,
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
