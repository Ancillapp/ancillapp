import { html } from 'lit';
import { until } from 'lit/directives/until.js';
import { MagazinesIndex } from './magazines-index.component';
import { t } from '@lingui/core/macro';
import { MagazineType } from '../../models/magazine';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/loading-spinner/loading-spinner.component';

export default function template(this: MagazinesIndex) {
  return html`
    <top-app-bar .title="${this.localize(t`magazines`)}">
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

    <div class="magazines-container">
      ${[
        {
          type: MagazineType.ANCILLA_DOMINI,
          promise: this._latestAncillaDominiPromise,
        },
        {
          type: MagazineType.SEMPRECONNESSI,
          promise: this._latestSempreconnessiPromise,
        },
      ].map(({ type, promise }) => {
        const magazineType =
          type === MagazineType.ANCILLA_DOMINI
            ? 'Ancilla Domini'
            : '#sempreconnessi';

        return html`
          <a
            href="${this.localizeHref('magazines', type)}"
            title="${magazineType}"
            aria-label="${magazineType}"
            class="magazine"
          >
            <figure>
              ${until(
                promise.then(
                  ({ thumbnail }) => html`
                    <img
                      src="${thumbnail}"
                      alt="${magazineType}"
                      width="340"
                      height="480"
                      loading="lazy"
                    />
                  `,
                ),
                html`
                  <div class="magazine-loading-container">
                    <loading-spinner></loading-spinner>
                  </div>
                `,
              )}
              <figcaption>${magazineType}</figcaption>
            </figure>
          </a>
        `;
      })}
    </div>
  `;
}
