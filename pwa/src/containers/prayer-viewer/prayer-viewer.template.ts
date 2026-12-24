import { html, nothing } from 'lit';
import { when } from 'lit/directives/when.js';
import { PrayerViewer } from './prayer-viewer.component';
import { renderPrayer } from '../../helpers/directives';
import { MessageDescriptor } from '@lingui/core';
import { msg, t } from '@lingui/core/macro';
import { Prayer } from '../../models/prayer';

import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import 'mdui/components/tabs/tabs.js';
import 'mdui/components/tabs/tab.js';
import 'mdui/components/snackbar.js';
import '../../components/top-app-bar/top-app-bar.component.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/share-fab/share-fab.component';
import '../../components/loading-spinner/loading-spinner.component';
import('../../components/error-box/error-box.component');

const languagesTranslationMap: Record<
  keyof Prayer['title'],
  MessageDescriptor
> = {
  it: msg`italian`,
  la: msg`latin`,
  de: msg`german`,
  en: msg`english`,
  pt: msg`portuguese`,
};

export default function template(this: PrayerViewer) {
  const language = this._displayedLanguage;

  return html`
    <top-app-bar
      .title="${this._prayerStatus.data?.title[language] ||
      (this._prayerStatus.error
        ? this.localize(t`prayers`)
        : this.localize(t`loading`))}"
    >
      <mdui-button-icon slot="icon" @click="${this._goToPrayersPage}">
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`back`)}"
          name="arrowBack"
        ></ancillapp-icon>
      </mdui-button-icon>
      ${when(
        this._prayerLanguages.length > 1,
        () => html`
          <mdui-tabs
            slot="trailing"
            value="${language}"
            role="group"
            aria-label="${this.localize(t`language`)}"
            @change="${this._handlePrayerLanguageChange}"
          >
            ${this._prayerLanguages.map(
              (prayerLanguage) => html`
                <mdui-tab value="${prayerLanguage}">
                  ${this.localize(languagesTranslationMap[prayerLanguage])}
                </mdui-tab>
              `,
            )}
          </mdui-tabs>
        `,
      )}
    </top-app-bar>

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
          ${language in this._prayerStatus.data!.content
            ? renderPrayer(this._prayerStatus.data!.content[language]!)
            : nothing}
        </mdui-card>

        <share-fab
          title="${this._prayerStatus.data!.title[language] ?? ''}"
          text="${this.localize(t`sharePrayerText`)}"
          url="${window.location.href}"
        ></share-fab>
      `,
    )}

    <mdui-snackbar ?open="${this._prayerStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
