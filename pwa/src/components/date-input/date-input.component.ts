import { LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { dateConverter } from '../../helpers/converters';
import { toLocalTimeZone } from '../../helpers/utils';
import type { TextField } from 'mdui';

import sharedStyles from '../../shared.styles.scss';
import styles from './date-input.styles.scss';
import template from './date-input.template';

@customElement('date-input')
export class DateInput extends LitElement {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ type: String, reflect: true })
  public label = '';

  @property({ converter: dateConverter, reflect: true })
  public value: Date | null = null;

  @property({ type: String, reflect: true })
  public min = '1900-01-01';

  @property({ type: String, reflect: true })
  public max = '2100-12-31';

  protected _handleDateChange({ target }: InputEvent) {
    const { value } = target as TextField;
    if (!value) {
      return;
    }
    const detailAsDate = toLocalTimeZone(new Date(value));
    if (!isFinite(detailAsDate.getTime())) {
      return;
    }
    if (detailAsDate.getTime() === this.value?.getTime()) {
      return;
    }
    this.value = detailAsDate;
    this.dispatchEvent(new CustomEvent('change', { detail: detailAsDate }));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'date-input': DateInput;
  }
}
