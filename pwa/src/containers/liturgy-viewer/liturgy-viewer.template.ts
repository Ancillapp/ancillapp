import { html } from 'lit';
import { map } from 'lit/directives/map.js';
import { when } from 'lit/directives/when.js';
import { until } from 'lit/directives/until.js';
import { toLocalTimeZone } from '../../helpers/utils';
import { LiturgyColor } from '../../models/holy-mass';

import { LiturgyViewer } from './liturgy-viewer.component';
import { load, renderWithNewlines } from '../../helpers/directives';
import { t } from '@lingui/core/macro';

import 'mdui/components/top-app-bar/top-app-bar.js';
import 'mdui/components/top-app-bar/top-app-bar-title.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import '../../components/ancillapp-icon.component.js';
import('../../components/error-box/error-box.component');

const liturgicalColorToHexMap: Record<LiturgyColor, string> = {
  [LiturgyColor.GREEN]: '#080',
  [LiturgyColor.VIOLET]: '#7f00ff',
  [LiturgyColor.ROSE]: '#fbcce7',
  [LiturgyColor.WHITE]: '#fff',
  [LiturgyColor.RED]: '#a00',
  [LiturgyColor.BLACK]: '#000',
};

const getLiturgicalColorBackgroundStyle = (
  liturgicalColor: LiturgyColor | undefined,
): string =>
  liturgicalColor
    ? [
        'border-color: rgb(var(--mdui-color-outline-variant));',
        `background: ${liturgicalColorToHexMap[liturgicalColor]};`,
      ].join('')
    : '';

export default function template(this: LiturgyViewer) {
  const liturgicalBackgroundStylePromise = this._liturgyPromise.then(
    ({ color }) => getLiturgicalColorBackgroundStyle(color),
  );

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
        class="liturgical-color"
        style="${until(liturgicalBackgroundStylePromise, undefined)}"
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
