import { html } from 'lit';
import { choose } from 'lit/directives/choose.js';
import { t } from '@lingui/core/macro';
import { ErrorBox } from './error-box.component';

import 'mdui/components/button.js';
import '../unobtrusive-notification/unobtrusive-notification.component';

export default function template(this: ErrorBox) {
  return html`
    <unobtrusive-notification icon="error" color="tertiary">
      ${choose(
        this.error.message,
        [['Failed to fetch', () => this.localize(t`offlineError`)]],
        () => this.localize(t`unexpectedError`),
      )}
      <mdui-button
        slot="actions"
        variant="filled"
        @click="${() => window.location.reload()}"
      >
        ${this.localize(t`tryAgain`)}
      </mdui-button>
    </unobtrusive-notification>
  `;
}
