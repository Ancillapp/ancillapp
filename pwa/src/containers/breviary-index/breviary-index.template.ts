import { html } from 'lit';
import { until } from 'lit/directives/until.js';
import { BreviaryIndex } from './breviary-index.component';
import { msg, t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/date-input/date-input.component';

import { toLocalTimeZone } from '../../helpers/utils';

export const prayersTranslations = {
  invitatory: msg`invitatory`,
  matins: msg`matins`,
  lauds: msg`lauds`,
  terce: msg`terce`,
  sext: msg`sext`,
  none: msg`none`,
  vespers: msg`vespers`,
  compline: msg`compline`,
};

export default function template(this: BreviaryIndex) {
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
      <date-input
        label="${this.localize(t`date`)}"
        .value="${toLocalTimeZone(new Date(this._date))}"
        @change="${this._handleDateChange}"
      ></date-input>
      ${until(
        this._titlePromise,
        html`<h2>${this.localize(t`loading`)?.toUpperCase()}</h2>`,
      )}
      <ul>
        ${(
          [
            'invitatory',
            'matins',
            'lauds',
            'terce',
            'sext',
            'none',
            'vespers',
            'compline',
          ] as (keyof typeof prayersTranslations)[]
        ).map(
          (prayer) => html`
            <li>
              <a href="${this.localizeHref('breviary', prayer, this._date)}">
                <span>${this.localize(prayersTranslations[prayer])}</span>
              </a>
            </li>
          `,
        )}
      </ul>
    </section>
  `;
}
