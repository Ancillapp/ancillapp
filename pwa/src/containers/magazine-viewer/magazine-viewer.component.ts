import { PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { updateMetadata } from 'pwa-helpers';
import { localize } from '../../helpers/localize';
import { localizedPages } from '../../helpers/localization';
import { withTopAppBar } from '../../helpers/with-top-app-bar';
import { PageViewElement } from '../page-view-element';
import { t } from '@lingui/core/macro';

import sharedStyles from '../../shared.styles.scss';
import styles from './magazine-viewer.styles.scss';
import template from './magazine-viewer.template';

import config from '../../config/default.json';
import { logEvent } from '../../helpers/firebase';
import { Magazine, MagazineType } from '../../models/magazine';

const _magazinesPromisesCache = new Map<string, Promise<Magazine>>();

@customElement('magazine-viewer')
export class MagazineViewer extends localize(withTopAppBar(PageViewElement)) {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ type: String })
  public type?: MagazineType;

  @property({ type: String })
  public code?: string;

  @property({ type: Object })
  protected _magazinePromise: Promise<Magazine> = new Promise(() => undefined);

  protected updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);

    if (
      (changedProperties.has('type') || changedProperties.has('code')) &&
      this.type &&
      this.code
    ) {
      const magazineCode = Object.values(localizedPages.latest).includes(
        this.code,
      )
        ? 'latest'
        : this.code;

      const magazineId = `${this.type}/${magazineCode}`;

      if (!_magazinesPromisesCache.has(magazineId)) {
        _magazinesPromisesCache.set(
          magazineId,
          fetch(`${config.apiUrl}/magazines/${magazineId}`).then((res) => {
            if (!res.ok) {
              throw new Error(`Request failed with status ${res.status}`);
            }
            return res.json();
          }),
        );
      }

      this._magazinePromise = _magazinesPromisesCache.get(magazineId)!;
      this._magazinePromise.then(
        (magazine) => this._updatePageMetadata(magazine, magazineCode),
        // The error is shown by the template
        () => undefined,
      );
    }
  }

  private _updatePageMetadata({ type, code, name }: Magazine, urlCode: string) {
    // The user may have left the page or opened another magazine in the meantime
    if (
      !this.active ||
      type !== this.type ||
      (urlCode !== 'latest' && urlCode !== this.code)
    ) {
      return;
    }

    const magazineType =
      type === MagazineType.ANCILLA_DOMINI
        ? 'Ancilla Domini'
        : '#sempreconnessi';

    const pageTitle = `Ancillapp - ${this.localize(
      t`magazines`,
    )} - ${magazineType} - ${name}`;

    updateMetadata({
      title: pageTitle,
      description: this.localize(
        t`magazineDescription ${name} ${magazineType}`,
      ),
    });

    logEvent('page_view', {
      page_title: pageTitle,
      page_location: window.location.href,
      page_path: window.location.pathname,
    });

    if (urlCode !== code) {
      window.history.replaceState(
        {},
        '',
        this.localizeHref('magazines', type, code),
      );
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'magazine-viewer': MagazineViewer;
  }
}
