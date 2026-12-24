import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { when } from 'lit/directives/when.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { PrayersList } from './prayers-list.component';
import { t } from '@lingui/core/macro';
import { getPrayerDisplayedTitle } from '../../helpers/prayers';

import 'mdui/components/button-icon.js';
import 'mdui/components/button.js';
import 'mdui/components/card.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/unobtrusive-notification/unobtrusive-notification.component.js';
import '../../components/error-box/error-box.component.js';
import '../../components/loading-spinner/loading-spinner.component';

export default function template(this: PrayersList) {
  return html`
    <top-app-bar>
      <mdui-button-icon
        slot="icon"
        ?hidden="${!this._searching && !this.showMenuButton}"
        @click="${this._searching
          ? this._stopSearching
          : () => this.dispatchEvent(new CustomEvent('menutoggle'))}"
      >
        <ancillapp-icon
          role="img"
          aria-label="${this._searching
            ? this.localize(t`back`)
            : this.localize(t`menu`)}"
          name="${this._searching ? 'arrowBack' : 'menu'}"
        ></ancillapp-icon>
      </mdui-button-icon>
      ${when(
        this._searching,
        () => html`
          <input
            id="search-input"
            slot="title"
            type="search"
            placeholder="${this.localize(t`search`)}"
            .value="${this._searchTerm}"
            @keydown="${this._handleSearchKeyDown}"
            @input="${this._handleSearch}"
            autofocus
            aria-label="${this.localize(t`search`)}"
          />
        `,
        () => html`
          <span slot="title">${this.localize(t`prayers`)}</span>
          <mdui-button-icon @click="${this._startSearching}">
            <ancillapp-icon
              role="img"
              aria-label="${this.localize(t`search`)}"
              name="search"
            ></ancillapp-icon>
          </mdui-button-icon>
        `,
      )}
    </top-app-bar>

    ${when(
      this._needPrayersDownloadPermission && this._prayersStatus.data?.length,
      () => html`
        <unobtrusive-notification icon="prayersActive" color="prayers">
          ${this.localize(t`prayersDownload`)}
          <mdui-button
            slot="actions"
            variant="text"
            @click="${() => this._updatePrayersDownloadPermission('never')}"
            ?disabled="${this._downloadingPrayers}"
          >
            ${this.localize(t`dontAskAnymore`)}
          </mdui-button>
          <mdui-button
            slot="actions"
            variant="text"
            @click="${() => this._updatePrayersDownloadPermission('no')}"
            ?disabled="${this._downloadingPrayers}"
          >
            ${this.localize(t`noThanks`)}
          </mdui-button>
          <mdui-button
            slot="actions"
            variant="filled"
            @click="${() => this._updatePrayersDownloadPermission('yes')}"
            ?loading="${this._downloadingPrayers}"
          >
            ${this.localize(t`sure`)}
          </mdui-button>
        </unobtrusive-notification>
      `,
    )}
    ${when(
      this._prayersStatus.loading,
      () => html`
        <div class="loading-container">
          <loading-spinner></loading-spinner>
        </div>
      `,
    )}
    ${when(
      this._prayersStatus.error && !this._prayersStatus.data?.length,
      () => html`
        <div class="error-container">
          <error-box .error="${this._prayersStatus.error!}"></error-box>
        </div>
      `,
    )}
    ${when(
      !this._prayersStatus.loading && this._prayersStatus.data,
      () => html`
        <div class="prayers-container">
          ${when(
            this._displayedPrayers?.length === 0,
            () => html`<p>${this.localize(t`noResults`)}</p>`,
          )}
          ${repeat(
            this._displayedPrayers ?? [],
            ({ slug }) => slug,
            (prayer) => html`
              <mdui-card
                clickable
                href="${this.localizeHref('prayers', prayer.slug)}"
                class="prayer"
                @click="${this._handlePrayerClick}"
              >
                <div class="image">${unsafeHTML(prayer.image)}</div>
                <div class="title">
                  ${getPrayerDisplayedTitle(
                    prayer,
                    this._userLanguagesPriorityArray,
                  )}
                </div>
              </mdui-card>
            `,
          )}
        </div>
      `,
    )}

    <mdui-snackbar ?open="${this._prayersStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
