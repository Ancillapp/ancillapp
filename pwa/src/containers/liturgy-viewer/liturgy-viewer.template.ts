import { html } from 'lit';
import { map } from 'lit/directives/map.js';
import { when } from 'lit/directives/when.js';
import { toLocalTimeZone } from '../../helpers/utils';

import { LiturgyViewer, liturgicalColorMap } from './liturgy-viewer.component';
import { load, renderWithNewlines } from '../../helpers/directives';
import { t } from '@lingui/core/macro';

import 'mdui/components/top-app-bar/top-app-bar.js';
import 'mdui/components/top-app-bar/top-app-bar-title.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import '../../components/ancillapp-icon.component.js';
import('../../components/error-box/error-box.component');

export default function template(this: LiturgyViewer) {
  return html`
    <mdui-top-app-bar
      scroll-behavior="hide"
      .scrollTarget="${this.scrollTarget}"
    >
      <mdui-button-icon
        ?hidden="${!this.showMenuButton}"
        @click="${() => this.dispatchEvent(new CustomEvent('menutoggle'))}"
        aria-label="${this.localize(t`menu`)}"
      >
        <ancillapp-icon name="menu"></ancillapp-icon>
      </mdui-button-icon>
      <mdui-top-app-bar-title>
        ${this.localize(t`liturgyOfTheDay`)} -
        ${toLocalTimeZone(this.day).toLocaleDateString(this.locale, {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}
      </mdui-top-app-bar-title>
      <div
        class="liturgical-color${this._liturgyColor
          ? ' liturgical-color-visible'
          : ''}"
        style="${this._liturgyColor
          ? `background: ${liturgicalColorMap[this._liturgyColor].bar}`
          : ''}"
      ></div>
    </mdui-top-app-bar>

    <mdui-card class="date-card">
      <date-input
        label="${this.localize(t`date`)}"
        set-label="${this.localize(t`set`)}"
        cancel-label="${this.localize(t`cancel`)}"
        .value="${this.day}"
        @change="${this._handleDayChange}"
      ></date-input>
    </mdui-card>

    ${load(
      this._liturgyPromise,
      (content) => html`
        <mdui-card class="liturgy-card">
          ${map(
            content.sections,
            (section) => html`
              ${when(
                section.title,
                () => html`<h3>${renderWithNewlines(section.title!)}</h3>`,
              )}
              ${when(
                section.subtitle,
                () => html`<h4>${renderWithNewlines(section.subtitle!)}</h4>`,
              )}
              ${map(
                (section.sections || []) as string[],
                (paragraph) => html`
                  <p>
                    ${renderWithNewlines(
                      paragraph.replace(
                        /(\d+)([a-z])(?![a-z]\s+\d)/gi,
                        '<sup>$1</sup>$2',
                      ),
                    )}
                  </p>
                `,
              )}
            `,
          )}
        </mdui-card>
      `,
      (error) => html`
        <div class="error-container">
          <error-box .error="${error}"></error-box>
        </div>
      `,
    )}
  `;
}
