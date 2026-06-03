import { html } from 'lit';
import { UnobtrusiveNotification } from './unobtrusive-notification.component';

import 'mdui/components/card.js';

export default function template(this: UnobtrusiveNotification) {
  return html`
    <mdui-card>
      <slot></slot>
      <div>
        <slot name="actions"></slot>
      </div>
    </mdui-card>
  `;
}
