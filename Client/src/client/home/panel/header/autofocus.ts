// The panel is a dialog, and as it opens the browser focuses the element in it marked autofocus, so the pressed button takes the focus rather than the first. React 19 only calls focus() on mount and never writes the attribute in the browser, so the ref sets it.
const autofocus = ({ pressed }: { pressed: boolean }) => {
  return (button: HTMLButtonElement | null) => {
    if (!button) {
      return;
    }

    button.autofocus = pressed;
  };
};

export { autofocus };
