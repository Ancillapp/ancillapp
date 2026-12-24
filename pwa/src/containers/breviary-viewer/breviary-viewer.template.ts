import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import {
  BreviaryViewer,
  localizedPrayerToKeyMap,
} from './breviary-viewer.component';
import { load } from '../../helpers/directives';
import { formatDateToISODay, toLocalTimeZone } from '../../helpers/utils';
import { prayersTranslations } from '../breviary-index/breviary-index.template';
import { t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';

export default function template(this: BreviaryViewer) {
  const [prayer, date = formatDateToISODay(new Date())] =
    this.query!.split('/');

  return html`
    <top-app-bar
      .title="${`${this.localize(
        prayersTranslations[
          localizedPrayerToKeyMap[prayer] as keyof typeof prayersTranslations
        ],
      )} - ${toLocalTimeZone(new Date(date)).toLocaleDateString(this.locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })}`}"
    >
      <mdui-button-icon slot="icon" href="${this.localizeHref('breviary')}">
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`back`)}"
          name="arrowBack"
        ></ancillapp-icon>
      </mdui-button-icon>
    </top-app-bar>

    ${load(
      this._breviaryPromise,
      (content) => html`<section>${unsafeHTML(content)}</section>`,
      (error) => html`${error.message}`,
    )}
  `;
}
