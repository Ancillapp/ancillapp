import { html, nothing } from 'lit';
import { when } from 'lit/directives/when.js';
import { PrayerViewer } from './prayer-viewer.component';
import { renderPrayer } from '../../helpers/directives';
import { t } from '@lingui/core/macro';
import { Prayer } from '../../models/prayer';

import '@material/mwc-snackbar';
import 'mdui/components/top-app-bar/top-app-bar.js';
import 'mdui/components/top-app-bar/top-app-bar-title.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import 'mdui/components/tabs/tabs.js';
import 'mdui/components/tabs/tab.js';
import '../../components/top-app-bar/top-app-bar.component.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/share-fab/share-fab.component';
import('../../components/error-box/error-box.component');

const languagesTranslationMap: Record<keyof Prayer['title'], string> = {
  it: t`italian`,
  la: t`latin`,
  de: t`german`,
  en: t`english`,
  pt: t`portuguese`,
};

export default function template(this: PrayerViewer) {
  return html`
    <!-- <mdui-top-app-bar
      scroll-behavior="hide"
      .scrollTarget="${this.scrollTarget}"
    >
      <mdui-button-icon
        @click="${this._goToPrayersPage}"
        aria-label="${this.localize(t`back`)}"
      >
        <ancillapp-icon name="arrowBack"></ancillapp-icon>
      </mdui-button-icon>
      <mdui-top-app-bar-title>
        ${this._prayerStatus.data?.title[this._selectedPrayerLanguage] ||
    this.localize(t`loading`)}
      </mdui-top-app-bar-title>
      ${this._prayerLanguages.length > 1
      ? html`
          <mdui-tabs
            value="${this._selectedPrayerLanguage}"
            @change="${this._handlePrayerLanguageChange}"
          >
            ${this._prayerLanguages.map(
              (language) => html`
                <mdui-tab value="${language}">
                  ${languagesTranslationMap[language]}
                </mdui-tab>
              `,
            )}
          </mdui-tabs>
        `
      : html`${nothing}`}
    </mdui-top-app-bar> -->

    ${when(
      this._prayerStatus.loading ||
        (this._prayerStatus.refreshing && !this._prayerStatus.data?.content),
      () => html`
        <div class="loading-container">
          <loading-spinner></loading-spinner>
        </div>
      `,
    )}
    ${when(
      this._prayerStatus.error && !this._prayerStatus.data?.content,
      () => html`
        <div class="error-container">
          <error-box .error="${this._prayerStatus.error!}"></error-box>
        </div>
      `,
    )}
    ${when(
      this._prayerStatus.data?.content,
      () => html`
        <mdui-card
          class="${this._prayerLanguages.length > 1 ? 'multilanguage' : ''}"
        >
          ${this._selectedPrayerLanguage in this._prayerStatus.data!.content
            ? renderPrayer(
                this._prayerStatus.data!.content[this._selectedPrayerLanguage]!,
              )
            : nothing}
        </mdui-card>

        <share-fab
          title="${this._prayerStatus.data!.title[
            this._selectedPrayerLanguage
          ] ?? ''}"
          text="${this.localize(t`sharePrayerText`)}"
          url="${window.location.href}"
        ></share-fab>
      `,
    )}

    <mwc-snackbar
      leading
      ?open="${this._prayerStatus.refreshing}"
      labelText="${this.localize(t`syncInProgress`)}"
    ></mwc-snackbar>
  `;
}
