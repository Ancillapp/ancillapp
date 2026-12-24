import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { MagazinesList } from './magazines-list.component';
import {
  MagazineFrequency,
  MagazineLanguage,
  MagazineType,
} from '../../models/magazine';
import { toLocalTimeZone } from '../../helpers/utils';
import { t } from '@lingui/core/macro';

import 'mdui/components/button.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/error-box/error-box.component';
import '../../components/loading-spinner/loading-spinner.component';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/unobtrusive-notification/unobtrusive-notification.component';

const frequencyToMonthsNumber: Record<MagazineFrequency, number> = {
  [MagazineFrequency.BIMONTHLY]: 2,
  [MagazineFrequency.QUARTERLY]: 3,
  [MagazineFrequency.SPECIAL]: 0,
};

const magazineLanguageToFlag: Record<MagazineLanguage, string> = {
  [MagazineLanguage.ITALIAN]: '🇮🇹',
  [MagazineLanguage.GERMAN]: '🇩🇪',
  [MagazineLanguage.PORTUGUESE]: '🇧🇷',
};

const computeIntervalEnd = (frequency: MagazineFrequency, from: Date) => {
  const to = new Date(from);
  const monthsNumber = frequencyToMonthsNumber[frequency];
  to.setMonth(to.getMonth() + monthsNumber - 1);
  return to;
};

const getMagazineDateDescription = (
  frequency: MagazineFrequency,
  isoDate: string,
  locale: string,
) => {
  const parsedDate = toLocalTimeZone(new Date(isoDate));
  if (frequency === MagazineFrequency.SPECIAL) {
    const date = parsedDate.toLocaleDateString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    return t`magazineSpecial ${date}`;
  }
  const toDate = computeIntervalEnd(frequency, parsedDate);
  const year = parsedDate.toLocaleDateString(locale, { year: 'numeric' });
  const fromMonth = parsedDate.toLocaleDateString(locale, { month: 'long' });
  const toMonth = toDate.toLocaleDateString(locale, { month: 'long' });
  return `${fromMonth}-${toMonth} ${year}`;
};

export default function template(this: MagazinesList) {
  const magazineType =
    this.type === MagazineType.ANCILLA_DOMINI
      ? 'Ancilla Domini'
      : '#sempreconnessi';

  return html`
    <top-app-bar .title="${magazineType}">
      <mdui-button-icon slot="icon" href="${this.localizeHref('magazines')}">
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`back`)}"
          name="arrowBack"
        ></ancillapp-icon>
      </mdui-button-icon>
    </top-app-bar>

    <unobtrusive-notification
      icon="magazinesActive"
      color="magazines"
      ?hidden="${!this._needUserNotificationsPermission}"
    >
      ${this.localize(t`newMagazineNotification ${magazineType}`)}
      <mdui-button
        slot="actions"
        variant="text"
        @click="${() => this._updateNotificationsPermission('never')}"
      >
        ${this.localize(t`dontAskAnymore`)}
      </mdui-button>
      <mdui-button
        slot="actions"
        variant="text"
        @click="${() => this._updateNotificationsPermission('no')}"
      >
        ${this.localize(t`noThanks`)}
      </mdui-button>
      <mdui-button
        slot="actions"
        variant="filled"
        @click="${() => this._updateNotificationsPermission('yes')}"
      >
        ${this.localize(t`sure`)}
      </mdui-button>
    </unobtrusive-notification>

    ${this._magazinesStatus.error && !this._magazinesStatus.data?.length
      ? html`
          <div class="error-container">
            <error-box .error="${this._magazinesStatus.error}"></error-box>
          </div>
        `
      : this._magazinesStatus.loading || !this._magazinesStatus.data
        ? html`
            <div class="loading-container">
              <loading-spinner></loading-spinner>
            </div>
          `
        : html`
            <div class="magazines-container">
              ${this._magazinesStatus.data.length < 1
                ? html`<p>${this.localize(t`noResults`)}</p>`
                : html`${nothing}`}
              ${repeat(
                this._displayedMagazines,
                ({ code }) => `${this.type}/${code}`,
                ({
                  type,
                  language,
                  code,
                  name,
                  frequency,
                  date,
                  thumbnail,
                }) => html`
                  <a
                    href="${this.localizeHref('magazines', type, code)}"
                    title="${magazineType} - ${name}"
                    class="magazine"
                  >
                    <figure>
                      <img
                        src="${thumbnail}"
                        alt="${magazineType} - ${name}"
                        width="340"
                        height="480"
                        loading="lazy"
                      />
                      <figcaption>
                        <div class="title">
                          ${language === this.locale
                            ? ''
                            : `${magazineLanguageToFlag[language]} `}${name}
                        </div>
                        <div class="subtitle">
                          ${getMagazineDateDescription(
                            frequency,
                            date,
                            this.locale,
                          )}
                        </div>
                      </figcaption>
                    </figure>
                  </a>
                `,
              )}
            </div>
          `}

    <mdui-snackbar ?open="${this._magazinesStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
