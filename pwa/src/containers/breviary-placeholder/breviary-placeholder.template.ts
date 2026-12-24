import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { BreviaryPlaceholder } from './breviary-placeholder.component';
import { t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
// import '../../components/date-input/date-input.component';

export default function template(this: BreviaryPlaceholder) {
  return html`
    <top-app-bar .title="${this.localize(t`breviary`)}">
      <mdui-button-icon
        slot="icon"
        ?hidden="${!this.showMenuButton}"
        @click="${() => this.dispatchEvent(new CustomEvent('menutoggle'))}"
      >
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`menu`)}"
          name="menu"
        ></ancillapp-icon>
      </mdui-button-icon>
    </top-app-bar>

    <section>
      <h2>${this.localize(t`breviaryUnavailable`)}</h2>
      <p>${unsafeHTML(this.localize(t`breviaryAlternative`))}</p>
    </section>
  `;
}
