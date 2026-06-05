import { html, nothing } from 'lit';
import { UnobtrusiveNotification } from './unobtrusive-notification.component';

import 'mdui/components/card.js';
import '../../components/ancillapp-icon.component.js';

export default function template(this: UnobtrusiveNotification) {
  return html`
    <mdui-card>
      ${this.icon
        ? html`<ancillapp-icon name="${this.icon}"></ancillapp-icon>`
        : nothing}
      <slot></slot>
      <div>
        <slot name="actions"></slot>
      </div>
    </mdui-card>
  `;
}
