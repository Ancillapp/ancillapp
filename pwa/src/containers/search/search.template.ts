import { html } from 'lit';
import { SearchPage } from './search.component';
import { t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
import './search-content.component';

export default function template(this: SearchPage) {
  return html`
    <top-app-bar .title="${this.localize(t`search`)}">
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

    <search-content></search-content>
  `;
}
