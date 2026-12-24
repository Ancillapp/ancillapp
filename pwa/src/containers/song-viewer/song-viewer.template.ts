import { html } from 'lit';
import { when } from 'lit/directives/when.js';
import { SongViewer } from './song-viewer.component';
import { renderSong } from '../../helpers/directives';
import { getFormattedSongNumber } from '../../helpers/songs';
import { t } from '@lingui/core/macro';

import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/share-fab/share-fab.component';
import '../../components/loading-spinner/loading-spinner.component';
import('../../components/error-box/error-box.component');

export default function template(this: SongViewer) {
  return html`
    <top-app-bar
      .title="${this._songStatus.data
        ? `${getFormattedSongNumber(this._songStatus.data)}. ${
            this._songStatus.data.title
          }`
        : this._songStatus.error
          ? this.localize(t`songs`)
          : this.localize(t`loading`)}"
    >
      <mdui-button-icon slot="icon" @click="${this._goToSongsPage}">
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`back`)}"
          name="arrowBack"
        ></ancillapp-icon>
      </mdui-button-icon>
      <mdui-button-icon @click="${this._goToSearchPage}">
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`search`)}"
          name="search"
        ></ancillapp-icon>
      </mdui-button-icon>
    </top-app-bar>

    ${when(
      this._songStatus.loading ||
        (this._songStatus.refreshing && !this._songStatus.data?.content),
      () => html`
        <div class="loading-container">
          <loading-spinner></loading-spinner>
        </div>
      `,
    )}
    ${when(
      this._songStatus.error && !this._songStatus.data?.content,
      () => html`
        <div class="error-container">
          <error-box .error="${this._songStatus.error!}"></error-box>
        </div>
      `,
    )}
    ${when(
      this._songStatus.data?.content,
      () => html`
        <mdui-card>${renderSong(this._songStatus.data!.content)}</mdui-card>

        <share-fab
          title="${this._songStatus.data!.number}. ${this._songStatus.data!
            .title}"
          text="${this.localize(t`shareSongText`)}"
          url="${window.location.href}"
        ></share-fab>
      `,
    )}

    <mdui-snackbar ?open="${this._songStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
