import { html } from 'lit';
import { when } from 'lit/directives/when.js';
import { SongsList } from './songs-list.component';
import { t } from '@lingui/core/macro';
import { accessibleName } from '../../helpers/accessible-name';
import {
  SongCategory,
  SongLanguage,
  SongMacroCategory,
} from '../../models/song';

import 'mdui/components/button-icon.js';
import 'mdui/components/button.js';
import 'mdui/components/dialog.js';
import 'mdui/components/divider.js';
import 'mdui/components/menu-item.js';
import 'mdui/components/select.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/error-box/error-box.component';
import '../../components/loading-spinner/loading-spinner.component';
import '../../components/top-app-bar/top-app-bar.component';
import '../../components/unobtrusive-notification/unobtrusive-notification.component';
import '../../components/autosized-fab/autosized-fab.component';

export default function template(this: SongsList) {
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
            inputmode="${this._numericOnly ? 'numeric' : 'text'}"
            @keydown="${this._handleSearchKeyDown}"
            @input="${this._handleSearch}"
            autofocus
            aria-label="${this.localize(t`search`)}"
          />
          <mdui-button-icon
            id="keyboard-type-switch"
            @click="${this._handleKeyboardTypeSwitch}"
          >
            <ancillapp-icon
              role="img"
              aria-label="${this._numericOnly
                ? this.localize(t`switchToTextKeyboard`)
                : this.localize(t`switchToNumericKeyboard`)}"
              name="${this._numericOnly ? 'dialpad' : 'notes'}"
            ></ancillapp-icon>
          </mdui-button-icon>
        `,
        () => html`
          <span slot="title">${this.localize(t`songs`)}</span>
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

    <div class="songs-container">
      ${when(
        this._needSongsDownloadPermission && this._songsStatus.data?.length,
        () => html`
          <unobtrusive-notification icon="songsActive" color="songs">
            ${this.localize(t`songsDownload`)}
            <mdui-button
              slot="actions"
              variant="text"
              @click="${() => this._updateSongsDownloadPermission('never')}"
              ?disabled="${this._downloadingSongs}"
            >
              ${this.localize(t`dontAskAnymore`)}
            </mdui-button>
            <mdui-button
              slot="actions"
              variant="text"
              @click="${() => this._updateSongsDownloadPermission('no')}"
              ?disabled="${this._downloadingSongs}"
            >
              ${this.localize(t`noThanks`)}
            </mdui-button>
            <mdui-button
              slot="actions"
              variant="filled"
              @click="${() => this._updateSongsDownloadPermission('yes')}"
              ?loading="${this._downloadingSongs}"
            >
              ${this.localize(t`sure`)}
            </mdui-button>
          </unobtrusive-notification>
        `,
      )}
      ${when(
        this._songsStatus.loading,
        () => html`
          <div class="loading-container">
            <loading-spinner></loading-spinner>
          </div>
        `,
      )}
      ${when(
        this._songsStatus.error && !this._songsStatus.data?.length,
        () => html`
          <div class="error-container">
            <error-box .error="${this._songsStatus.error!}"></error-box>
          </div>
        `,
      )}
      ${when(
        this._displayedSongs?.length === 0,
        () => html`<p class="no-results">${this.localize(t`noResults`)}</p>`,
      )}

      <!-- The content of this element is managed by HyperList -->
      <div class="songs"></div>
    </div>

    <mdui-dialog
      headline="${this.localize(t`setFilters`)}"
      close-on-esc
      close-on-overlay-click
      ?open="${this._filtersDialogOpen}"
      @closed="${({ target, currentTarget }: Event) => {
        // The menus of the selects emit the same event, which bubbles up to the dialog
        if (target === currentTarget) {
          this._filtersDialogOpen = false;
        }
      }}"
    >
      <div class="filters">
        <mdui-select
          variant="outlined"
          label="${this.localize(t`language`)}"
          ${accessibleName(this.localize(t`language`))}
          value="${this._selectedLanguage}"
          @change="${this._handleLanguageFilter}"
        >
          <ancillapp-icon name="dropdown" slot="end-icon"></ancillapp-icon>
          <mdui-menu-item value="${SongLanguage.ITALIAN}">
            ${this.localize(t`italian`)}
          </mdui-menu-item>
          <mdui-menu-item value="${SongLanguage.GERMAN}">
            ${this.localize(t`german`)}
          </mdui-menu-item>
          <mdui-menu-item value="${SongLanguage.PORTUGUESE}">
            ${this.localize(t`portuguese`)}
          </mdui-menu-item>
        </mdui-select>
        <mdui-select
          variant="outlined"
          label="${this.localize(t`category`)}"
          ${accessibleName(this.localize(t`category`))}
          value="${this._selectedCategory || 'all'}"
          @change="${this._handleCategoryFilter}"
        >
          <ancillapp-icon name="dropdown" slot="end-icon"></ancillapp-icon>
          <!-- MDUI items with an empty value can't be selected -->
          <mdui-menu-item value="all">-</mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongMacroCategory.ORDINARIUM_MISSAE}">
            ${`${SongMacroCategory.ORDINARIUM_MISSAE} - ${this.localize(t`songMacroCategoryOrdinariumMissae`)}`}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.KYRIE}">
            ${this.localize(t`songCategoryKyrie`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.GLORY}">
            ${this.localize(t`songCategoryGlory`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.HALLELUJAH}"
          >
            ${this.localize(t`songCategoryHallelujah`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.CREED}">
            ${this.localize(t`songCategoryCreed`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.OFFERTORY}">
            ${this.localize(t`songCategoryOffertory`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.HOLY}">
            ${this.localize(t`songCategoryHoly`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.ANAMNESIS}">
            ${this.localize(t`songCategoryAnamnesis`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.AMEN}">
            ${this.localize(t`songCategoryAmen`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.OUR_FATHER}"
          >
            ${this.localize(t`songCategoryOurFather`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.LAMB_OF_GOD}"
          >
            ${this.localize(t`songCategoryLambOfGod`)}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongMacroCategory.SONGS}">
            ${`${SongMacroCategory.SONGS} - ${this.localize(t`songMacroCategorySongs`)}`}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.FRANCISCANS}"
          >
            ${this.localize(t`songCategoryFranciscans`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.PRAISE_AND_FAREWELL}"
          >
            ${this.localize(t`songCategoryPraiseAndFarewell`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.ENTRANCE}">
            ${this.localize(t`songCategoryEntrance`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.HOLY_SPIRIT}"
          >
            ${this.localize(t`songCategoryHolySpirit`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.WORSHIP}">
            ${this.localize(t`songCategoryWorship`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.EUCHARIST}">
            ${this.localize(t`songCategoryEucharist`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.SIMPLE_PRAYER}"
          >
            ${this.localize(t`songCategorySimplePrayer`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.MARIANS}">
            ${this.localize(t`songCategoryMarians`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.OTHER_SONGS}"
          >
            ${this.localize(t`songCategoryOtherSongs`)}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.ANIMATION}">
            ${`${SongMacroCategory.ANIMATION} - ${this.localize(t`songCategoryAnimation`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.ADVENT}">
            ${`${SongMacroCategory.ADVENT} - ${this.localize(t`songCategoryAdvent`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.CHRISTMAS}">
            ${`${SongMacroCategory.CHRISTMAS} - ${this.localize(t`songCategoryChristmas`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.LENT}">
            ${`${SongMacroCategory.LENT} - ${this.localize(t`songCategoryLent`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.HYMNS}">
            ${`${SongMacroCategory.HYMNS} - ${this.localize(t`songCategoryHymns`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.GREGORIANS}">
            ${`${SongMacroCategory.GREGORIANS} - ${this.localize(t`songCategoryGregorians`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongCategory.CANONS_AND_REFRAINS}">
            ${`${SongMacroCategory.CANONS_AND_REFRAINS} - ${this.localize(t`songCategoryCanonsAndRefrains`)}`}
          </mdui-menu-item>
          <mdui-divider></mdui-divider>
          <mdui-menu-item value="${SongMacroCategory.LITURGY_OF_THE_HOURS}">
            ${`${SongMacroCategory.LITURGY_OF_THE_HOURS} - ${this.localize(t`songMacroCategoryLiturgyOfTheHours`)}`}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.VENI_CREATOR}"
          >
            ${this.localize(t`songCategoryVeniCreator`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.BENEDICTUS}"
          >
            ${this.localize(t`songCategoryBenedictus`)}
          </mdui-menu-item>
          <mdui-menu-item
            class="subcategory"
            value="${SongCategory.MAGNIFICAT}"
          >
            ${this.localize(t`songCategoryMagnificat`)}
          </mdui-menu-item>
          <mdui-menu-item class="subcategory" value="${SongCategory.CANTICLES}">
            ${this.localize(t`songCategoryCanticles`)}
          </mdui-menu-item>
        </mdui-select>
      </div>
      <mdui-button
        slot="action"
        variant="text"
        @click="${() => (this._filtersDialogOpen = false)}"
        >${this.localize(t`close`)}</mdui-button
      >
    </mdui-dialog>

    <autosized-fab
      label="${this.localize(t`filter`)}"
      .scrollTarget="${this.scrollTarget ?? null}"
      @click="${() => (this._filtersDialogOpen = true)}"
      icon="filter"
    >
    </autosized-fab>

    <mdui-snackbar ?open="${this._songsStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
