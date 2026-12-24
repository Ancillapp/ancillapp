import type { ReactiveElement } from 'lit';
import { ref } from 'lit/directives/ref.js';

const setAccessibleName = async (
  element: Pick<ReactiveElement, 'updateComplete' | 'renderRoot'>,
  name: string,
) => {
  await element.updateComplete;

  // The select contains a text field, which contains the actual input
  const textField = element.renderRoot.querySelector('mdui-text-field');

  if (textField) {
    await setAccessibleName(textField, name);
  } else {
    element.renderRoot.querySelector('input')?.setAttribute('aria-label', name);
  }
};

/**
 * Names the input inside an MDUI form control.
 * MDUI doesn't forward the `aria-label` of its elements to the input in their shadow root.
 */
export const accessibleName = (name: string) =>
  ref((element) => {
    if (element) {
      setAccessibleName(element as ReactiveElement, name);
    }
  });
