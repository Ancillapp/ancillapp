import { html } from 'lit';
import { until } from 'lit/directives/until.js';
import { MagazineViewer } from './magazine-viewer.component';
import { load } from '../../helpers/directives';
import { MagazineType } from '../../models/magazine';
import { t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/error-box/error-box.component';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/share-fab/share-fab.component';

export default function template(this: MagazineViewer) {
  const magazineType =
    this.type === MagazineType.ANCILLA_DOMINI
      ? 'Ancilla Domini'
      : '#sempreconnessi';
  return html`
    <top-app-bar>
      <mdui-button-icon
        slot="icon"
        href="${this.localizeHref('magazines', this.type || '')}"
      >
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`back`)}"
          name="arrowBack"
        ></ancillapp-icon>
      </mdui-button-icon>
      <span slot="title">
        ${until(
          this._magazinePromise.then(
            ({ name }) => name,
            () => magazineType,
          ),
          this.localize(t`loading`),
        )}
      </span>
    </top-app-bar>

    ${load(
      this._magazinePromise,
      ({ link, name }) => html`
        <iframe
          src="${this.active
            ? `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(
                link,
              )}`
            : ''}"
          referrerpolicy="no-referrer"
          allow="fullscreen"
          title="${magazineType} - ${name}"
        ></iframe>

        <share-fab
          title="${magazineType} - ${name}"
          text="${this.localize(t`shareMagazineText ${magazineType}`)}"
          url="${window.location.href}"
        ></share-fab>
      `,
      (error) => html`
        <div class="error-container">
          <error-box .error="${error}"></error-box>
        </div>
      `,
    )}
  `;
}
