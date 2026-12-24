import { html } from 'lit';
import { DateInput } from './date-input.component';
import { accessibleName } from '../../helpers/accessible-name';
import { formatDateToISODay } from '../../helpers/utils';

import 'mdui/components/text-field.js';

export default function template(this: DateInput) {
  return html`
    <mdui-text-field
      type="date"
      variant="outlined"
      label="${this.label}"
      ${accessibleName(this.label)}
      .value="${this.value && isFinite(this.value.valueOf())
        ? formatDateToISODay(this.value)
        : ''}"
      min="${this.min}"
      max="${this.max}"
      @input="${this._handleDateChange}"
      @change="${
        // MDUI's change event crosses the shadow root, so it'd be confused with ours
        (event: Event) => event.stopPropagation()
      }"
    ></mdui-text-field>
  `;
}
