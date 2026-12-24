import { html, nothing } from 'lit';
import { UpdateChecker } from './update-checker.component';
import { t } from '@lingui/core/macro';

import 'mdui/components/button.js';
import 'mdui/components/checkbox.js';
import 'mdui/components/dialog.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';

import { changelog } from '../../helpers/changelog';

export default function template(this: UpdateChecker) {
  return html`
    <mdui-snackbar
      auto-close-delay="0"
      ?open="${this._updateNotificationShown}"
    >
      <ancillapp-icon name="refresh"></ancillapp-icon>
      ${this.localize(t`updateAvailable`)}
      <mdui-button
        slot="action"
        variant="text"
        @click="${this._cancelUpdate}"
        ?disabled="${this._updatingApp}"
      >
        ${this.localize(t`ignore`)}
      </mdui-button>
      <mdui-button
        slot="action"
        variant="filled"
        @click="${this._updateApp}"
        ?loading="${this._updatingApp}"
      >
        ${this.localize(t`updateNow`)}
      </mdui-button>
    </mdui-snackbar>

    <mdui-dialog
      headline="v${changelog[this.locale].version} — ${Intl.DateTimeFormat(
        this.locale,
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        },
      ).format(new Date(changelog.en.date))}"
      close-on-esc
      close-on-overlay-click
      ?open="${this._changelogAvailable}"
      @close="${() => (this._changelogAvailable = false)}"
    >
      ${this._changelogAvailable
        ? html`
            <ul class="changelog-news">
              ${changelog[this.locale].news.map(
                (newsItem) => html`<li>${newsItem}</li>`,
              )}
            </ul>
            <a
              id="full-changelog-link"
              href="https://github.com/Ancillapp/ancillapp/blob/main/CHANGELOG${this
                .locale === 'en'
                ? ''
                : `.${this.locale}`}.md"
              rel="external nofollow"
              target="ancillapp-changelog"
            >
              ${this.localize(t`viewFullChangelog`)}
              <ancillapp-icon name="external"></ancillapp-icon>
            </a>
          `
        : nothing}
      <mdui-checkbox
        slot="action"
        ?checked="${this._dontShowChangelog}"
        @change="${this._handledontShowChangelogChange}"
      >
        ${this.localize(t`dontShowAnymore`)}
      </mdui-checkbox>
      <mdui-button
        slot="action"
        variant="text"
        @click="${() => (this._changelogAvailable = false)}"
      >
        ${this.localize(t`close`)}
      </mdui-button>
    </mdui-dialog>
  `;
}
