import { PropertyValues } from 'lit';
import { customElement, property, queryAll } from 'lit/decorators.js';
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

import sharedStyles from '../../shared.styles.scss';
import styles from './song-viewer.styles.scss';
import template from './song-viewer.template';

import config from '../../config/default.json';
import { logEvent } from '../../helpers/firebase';
import { Song } from '../../models/song';
import { getFormattedSongNumber } from '../../helpers/songs';

const abcjsPromise = import('abcjs');

const _songsStatusesCache = new Map<string, APIResponse<Song>>();

@customElement('song-viewer')
export class SongViewer extends localize(withTopAppBar(PageViewElement)) {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ type: String })
  public language?: string;

  @property({ type: String })
  public category?: string;

  @property({ type: String })
  public number?: string;

  @property({ type: Object })
  protected _songStatus: APIResponse<Song> = {
    loading: true,
    refreshing: false,
  };

  @queryAll('.abc')
  private _abcSections!: NodeListOf<HTMLDivElement>;

  private get _songId() {
    return this.language && this.category && this.number
      ? [this.language, this.category, this.number].join('/')
      : undefined;
  }

  protected updated(changedProperties: PropertyValues) {
    super.updated(changedProperties);

    if (
      (changedProperties.has('language') ||
        changedProperties.has('category') ||
        changedProperties.has('number')) &&
      this._songId
    ) {
      this._loadSong(this._songId);
    }

    if (changedProperties.has('_songStatus')) {
      this._updatePageMetadata();
      this._renderAbcSections();
    }
  }

  private async _loadSong(songId: string) {
    const cachedStatus = _songsStatusesCache.get(songId);

    if (cachedStatus) {
      // Use a new object, so that the page metadata get updated even if the song is the last one shown
      this._songStatus = { ...cachedStatus };
      return;
    }

    for await (const status of cacheAndNetwork<Song>(
      `${config.apiUrl}/songs/${songId}`,
    )) {
      if (status.data && !status.refreshing && !status.error) {
        _songsStatusesCache.set(songId, status);
      }

      // The user may have opened another song in the meantime
      if (songId === this._songId) {
        this._songStatus = status;
      }
    }
  }

  private _updatePageMetadata() {
    const { data } = this._songStatus;

    if (!data) {
      return;
    }

    const { title } = data;

    const pageTitle = `Ancillapp - ${this.localize(
      t`songs`,
    )} - ${getFormattedSongNumber(data)}. ${title}`;

    // The song has just been refreshed
    if (pageTitle === document.title) {
      return;
    }

    updateMetadata({
      title: pageTitle,
      description: this.localize(t`songDescription ${title}`),
    });

    logEvent('page_view', {
      page_title: pageTitle,
      page_location: window.location.href,
      page_path: window.location.pathname,
    });
  }

  private async _renderAbcSections() {
    if (this._abcSections.length < 1) {
      return;
    }

    const { renderAbc } = await abcjsPromise;

    this._abcSections.forEach((section) => {
      renderAbc(section, section.dataset.content!, {
        responsive: 'resize',
        dragColor: 'rgb(var(--mdui-color-on-surface))',
        selectionColor: 'rgb(var(--mdui-color-on-surface))',
        foregroundColor: 'rgb(var(--mdui-color-on-surface))',
      });
    });
  }

  protected _goToSearchPage() {
    navigateTo(`${this.localizeHref('songs')}?search`);
  }

  protected _goToSongsPage() {
    navigateTo(this.localizeHref('songs'));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'song-viewer': SongViewer;
  }
}
