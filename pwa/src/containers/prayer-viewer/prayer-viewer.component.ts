import { PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { updateMetadata } from 'pwa-helpers';
import { localize } from '../../helpers/localize';
import { withTopAppBar } from '../../helpers/with-top-app-bar';
import { navigateTo } from '../../helpers/router';
import { PageViewElement } from '../page-view-element';
import {
  cacheAndNetwork,
  type APIResponse,
} from '../../helpers/cache-and-network';
import { t } from '@lingui/core/macro';
import type { Tabs } from 'mdui';

import sharedStyles from '../../shared.styles.scss';
import styles from './prayer-viewer.styles.scss';
import template from './prayer-viewer.template';

import config from '../../config/default.json';
import { logEvent } from '../../helpers/firebase';
import { Prayer, PrayerLanguage } from '../../models/prayer';
import {
  getPrayerDisplayedTitle,
  getUserLanguagesPriorityArray,
} from '../../helpers/prayers';

const _prayersStatusesCache = new Map<string, APIResponse<Prayer>>();

@customElement('prayer-viewer')
export class PrayerViewer extends localize(withTopAppBar(PageViewElement)) {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ type: String })
  public prayer?: string;

  @state()
  protected _prayerStatus: APIResponse<Prayer> = {
    loading: true,
    refreshing: false,
  };

  /** Language picked by the user. If missing, the preferred one is used. */
  @state()
  protected _selectedPrayerLanguage?: PrayerLanguage;

  private get _userLanguagesPriorityArray() {
    return getUserLanguagesPriorityArray(this.locale as PrayerLanguage);
  }

  protected get _prayerLanguages() {
    const { data } = this._prayerStatus;

    return this._userLanguagesPriorityArray.filter(
      (language) => data?.title[language],
    );
  }

  protected get _displayedLanguage() {
    return (
      this._selectedPrayerLanguage ||
      this._prayerLanguages[0] ||
      PrayerLanguage.ITALIAN
    );
  }

  protected updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);

    if (changedProperties.has('prayer') && this.prayer) {
      this._loadPrayer(this.prayer);
    }

    if (changedProperties.has('_prayerStatus')) {
      this._updatePageMetadata();
    }
  }

  private async _loadPrayer(slug: string) {
    this._selectedPrayerLanguage = undefined;

    const cachedStatus = _prayersStatusesCache.get(slug);

    if (cachedStatus) {
      // Use a new object, so that the page metadata get updated even if the prayer is the last one shown
      this._prayerStatus = { ...cachedStatus };
      return;
    }

    for await (const status of cacheAndNetwork<Prayer>(
      `${config.apiUrl}/prayers/${slug}`,
    )) {
      if (status.data && !status.refreshing && !status.error) {
        _prayersStatusesCache.set(slug, status);
      }

      // The user may have opened another prayer in the meantime
      if (slug === this.prayer) {
        this._prayerStatus = status;
      }
    }
  }

  private _updatePageMetadata() {
    const { data } = this._prayerStatus;

    if (!data) {
      return;
    }

    const title = getPrayerDisplayedTitle(
      data,
      this._userLanguagesPriorityArray,
    );

    const pageTitle = `Ancillapp - ${this.localize(t`prayers`)} - ${title}`;

    // The prayer has just been refreshed
    if (pageTitle === document.title) {
      return;
    }

    updateMetadata({
      title: pageTitle,
      description: this.localize(t`prayerDescription ${title}`),
    });

    logEvent('page_view', {
      page_title: pageTitle,
      page_location: window.location.href,
      page_path: window.location.pathname,
    });
  }

  protected _handlePrayerLanguageChange({ target }: Event) {
    const { value } = target as Tabs;
    if (value) {
      this._selectedPrayerLanguage = value as PrayerLanguage;
    }
  }

  protected _goToPrayersPage() {
    navigateTo(this.localizeHref('prayers'));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'prayer-viewer': PrayerViewer;
  }
}
