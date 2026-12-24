import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { InfoPage } from './info.component';
import { tau } from '../../components/icons';
import { t } from '@lingui/core/macro';
import type { SupportedLocale } from '../../helpers/localize';
import { version as currentAppVersion } from '../../../../CHANGELOG.md';

import 'mdui/components/button.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/card.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component';

const websitePaths: Record<SupportedLocale, string> = {
  it: '',
  en: 'en/',
  de: 'de/',
  pt: 'pt-br/',
};

export default function template(this: InfoPage) {
  const websiteUrl = `
    <a rel="external nofollow" href="https://www.ffbetania.net/${websitePaths[this.locale]}">
      ffbetania.net
    </a>
  `;

  return html`
    <top-app-bar .title="${this.localize(t`info`)}">
      <mdui-button-icon
        slot="icon"
        ?hidden="${!this.showMenuButton}"
        @click="${() => this.dispatchEvent(new CustomEvent('menutoggle'))}"
      >
        <ancillapp-icon
          role="img"
          aria-label="${this.localize(t`menu`)}"
          name="menu"
        ></ancillapp-icon>
      </mdui-button-icon>
    </top-app-bar>

    <mdui-card class="hero">
      <div class="hero-watermark" aria-hidden="true">${tau}</div>
      <h2>${this.localize(t`ffbInfoTitle`)}</h2>
      ${unsafeHTML(this.localize(t`ffbInfoDescription`))}
    </mdui-card>

    <mdui-card>
      <h2>${this.localize(t`marianSpiritualityTitle`)}</h2>
      ${unsafeHTML(this.localize(t`marianSpiritualityDescription`))}
    </mdui-card>

    <mdui-card>
      <h2>${this.localize(t`franciscanSpiritualityTitle`)}</h2>
      ${unsafeHTML(this.localize(t`franciscanSpiritualityDescription`))}
    </mdui-card>

    <mdui-card>
      <h2>${this.localize(t`founderAndFoundationTitle`)}</h2>
      ${unsafeHTML(this.localize(t`founderDescription`))}
      <blockquote>
        ${this.localize(t`foundationPhrase`)}
        <footer>
          — <cite>${this.localize(t`foundationPhraseAuthor`)}</cite>
        </footer>
      </blockquote>
      ${unsafeHTML(this.localize(t`foundationDescription`))}
    </mdui-card>

    <h2 class="section-title">${this.localize(t`pillarsTitle`)}</h2>

    <mdui-card class="prayer-pillar">
      <h3>${this.localize(t`prayerPillarTitle`)}</h3>
      ${unsafeHTML(this.localize(t`prayerPillarDescription`))}
    </mdui-card>

    <mdui-card class="hospitality-pillar">
      <h3>${this.localize(t`hospitalityPillarTitle`)}</h3>
      ${unsafeHTML(this.localize(t`hospitalityPillarDescription`))}
    </mdui-card>

    <mdui-card class="brotherly-life-pillar">
      <h3>${this.localize(t`brotherlyLifePillarTitle`)}</h3>
      ${unsafeHTML(this.localize(t`brotherlyLifePillarDescription`))}
    </mdui-card>

    <mdui-card>
      <p>${unsafeHTML(this.localize(t`moreInfoWebsite ${websiteUrl}`))}</p>
    </mdui-card>

    <mdui-card class="version">
      <span>Ancillapp v${currentAppVersion}</span>
      <mdui-button
        variant="tonal"
        href="https://github.com/Ancillapp/ancillapp/blob/main/CHANGELOG${this
          .locale === 'en'
          ? ''
          : `.${this.locale}`}.md"
        rel="external nofollow"
        target="ancillapp-changelog"
      >
        ${this.localize(t`viewFullChangelog`)}
        <ancillapp-icon name="external" slot="end-icon"></ancillapp-icon>
      </mdui-button>
    </mdui-card>
  `;
}
