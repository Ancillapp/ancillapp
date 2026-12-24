import { PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { updateMetadata } from 'pwa-helpers';
import { t } from '@lingui/core/macro';
import { localize } from '../../helpers/localize';
import { withTopAppBar } from '../../helpers/with-top-app-bar';
import { PageViewElement } from '../page-view-element';
import { setColorScheme } from 'mdui/functions/setColorScheme.js';
import { removeColorScheme } from 'mdui/functions/removeColorScheme.js';

import sharedStyles from '../../shared.styles.scss';
import styles from './liturgy-viewer.styles.scss';
import template from './liturgy-viewer.template';

import '../../components/date-input/date-input.component';

import config from '../../config/default.json';
import { logEvent } from '../../helpers/firebase';
import { GetLiturgyResult, LiturgyColor } from '../../models/holy-mass';
import { requiredDateConverter } from '../../helpers/converters';
import { debounce, formatDateToISODay } from '../../helpers/utils';
import { navigateTo } from '../../helpers/router';

const _liturgyCache = new Map<string, Promise<GetLiturgyResult>>();

export const liturgicalColorMap: Record<
  LiturgyColor,
  { bar: string; seed: string }
> = {
  [LiturgyColor.GREEN]: { bar: '#080', seed: '#1b7a1e' },
  [LiturgyColor.VIOLET]: { bar: '#7f00ff', seed: '#6200ee' },
  [LiturgyColor.ROSE]: { bar: '#fbcce7', seed: '#d81b60' },
  [LiturgyColor.WHITE]: { bar: '#fff', seed: '#ffc400' },
  [LiturgyColor.RED]: { bar: '#a00', seed: '#b71c1c' },
  [LiturgyColor.BLACK]: { bar: '#000', seed: '#546e7a' },
};

@customElement('liturgy-viewer')
export class LiturgyViewer extends localize(withTopAppBar(PageViewElement)) {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ converter: requiredDateConverter })
  public day!: Date;

  @state()
  protected _liturgyPromise: Promise<GetLiturgyResult> = new Promise(
    () => undefined,
  );

  @state()
  protected _liturgyColor?: LiturgyColor;

  // This allows to transition the color scheme instead of having an instant color change
  private _transitionColorScheme(update: () => void) {
    if (!document.startViewTransition) {
      update();
      return;
    }
    document.startViewTransition(update);
  }

  protected shouldUpdate(changedProperties: PropertyValues) {
    // Allow the update through when `active` changes so that the inactive
    // branch in `updated()` can call removeColorScheme() when leaving the page.
    return (
      super.shouldUpdate(changedProperties) || changedProperties.has('active')
    );
  }

  protected updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);

    if (changedProperties.has('active') && !this.active) {
      this._liturgyColor = undefined;
      this._transitionColorScheme(() => removeColorScheme());
    }

    if (
      (changedProperties.has('active') || changedProperties.has('day')) &&
      this.active &&
      this.day
    ) {
      const stringDay = formatDateToISODay(this.day);
      const cacheId = `${stringDay}-${this.locale}`;
      if (!_liturgyCache.has(cacheId)) {
        _liturgyCache.set(
          cacheId,
          fetch(
            `${config.apiUrl}/holy-masses/liturgy?date=${stringDay}&language=${this.locale}`,
          ).then((res) => {
            if (!res.ok) {
              throw new Error(`Request failed with status ${res.status}`);
            }
            return res.json();
          }),
        );
      }

      this._liturgyPromise = _liturgyCache.get(cacheId)!;
      this._updateLiturgyColor(this._liturgyPromise);

      const day = this.day.toLocaleDateString(this.locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

      const pageTitle = `Ancillapp - ${this.localize(
        t`liturgyOfTheDay`,
      )} - ${day}`;
      const pageDescription = this.localize(
        t`liturgyOfTheDayDescription ${day}`,
      );

      updateMetadata({
        title: pageTitle,
        description: pageDescription,
      });

      logEvent('page_view', {
        page_title: pageTitle,
        page_location: window.location.href,
        page_path: window.location.pathname,
      });
    }
  }

  private async _updateLiturgyColor(promise: Promise<GetLiturgyResult>) {
    // The error is shown by the template
    const color = await promise.then(
      (liturgy) => liturgy.color,
      () => undefined,
    );

    // The user may have left the page or picked another day in the meantime
    if (!this.active || promise !== this._liturgyPromise) {
      return;
    }

    this._liturgyColor = color;
    this._transitionColorScheme(() =>
      color
        ? setColorScheme(liturgicalColorMap[color].seed)
        : removeColorScheme(),
    );
  }

  protected _handleDayChange = debounce(({ detail }: CustomEvent<Date>) => {
    const newYear = detail.getFullYear();
    const newMonth = detail.getMonth();
    const newDay = detail.getDate();
    const now = new Date();

    navigateTo(
      now.getFullYear() === newYear &&
        now.getMonth() === newMonth &&
        now.getDate() === newDay
        ? this.localizeHref('holy-mass')
        : [
            this.localizeHref('holy-mass'),
            newYear,
            (newMonth + 1).toString().padStart(2, '0'),
            newDay.toString().padStart(2, '0'),
          ].join('/'),
    );
  }, 1000);

  disconnectedCallback() {
    super.disconnectedCallback();
    this._liturgyColor = undefined;
    this._transitionColorScheme(() => removeColorScheme());
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'liturgy-viewer': LiturgyViewer;
  }
}
