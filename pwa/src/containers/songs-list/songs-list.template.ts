import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { when } from 'lit/directives/when.js';
import { SongsList } from './songs-list.component';
import { t } from '@lingui/core/macro';
import {
  SongCategory,
  SongLanguage,
  SongMacroCategory,
} from '../../models/song';

import 'mdui/components/top-app-bar/top-app-bar.js';
import 'mdui/components/top-app-bar/top-app-bar-title.js';
import 'mdui/components/button-icon.js';
import 'mdui/components/button.js';
import 'mdui/components/dialog.js';
import 'mdui/components/snackbar.js';
import '../../components/ancillapp-icon.component.js';
import '../../components/top-app-bar/top-app-bar.component.js';
import '../../components/unobtrusive-notification/unobtrusive-notification.component';
import '../../components/autosized-fab/autosized-fab.component';
import '../../components/outlined-select/outlined-select.component';

const indentOption = (option: string, width = 1) =>
  ' '.repeat(width * 6) + option;

const optionSeparator = html`<option disabled>━━━━━━━━━━</option>`;

export default function template(this: SongsList) {
  return html`
    <mdui-top-app-bar
      scroll-behavior="hide"
      .scrollTarget="${this._songsContainer}"
    >
      <mdui-button-icon
        ?hidden="${!this._searching && !this.showMenuButton}"
        @click="${this._searching
          ? this._stopSearching
          : () => this.dispatchEvent(new CustomEvent('menutoggle'))}"
        aria-label="${this._searching
          ? this.localize(t`back`)
          : this.localize(t`menu`)}"
      >
        <ancillapp-icon
          name="${this._searching ? 'arrowBack' : 'menu'}"
        ></ancillapp-icon>
      </mdui-button-icon>
      ${when(
        this._searching,
        () => html`
          <input
            id="search-input"
            type="search"
            placeholder="${this.localize(t`search`)}"
            .value="${this._searchTerm}"
            inputmode="${this._numericOnly ? 'numeric' : 'text'}"
            @keydown="${this._handleSearchKeyDown}"
            @input="${this._handleSearch}"
            autofocus
            aria-label="${this.localize(t`search`)}"
          />
        `,
        () => html`
          <mdui-top-app-bar-title>
            ${this.localize(t`songs`)}
          </mdui-top-app-bar-title>
          <mdui-button-icon
            @click="${this._startSearching}"
            aria-label="${this.localize(t`search`)}"
          >
            <ancillapp-icon name="search"></ancillapp-icon>
          </mdui-button-icon>
        `,
      )}
      <mdui-button-icon
        id="keyboard-type-switch"
        @click="${this._handleKeyboardTypeSwitch}"
        aria-label="${this._numericOnly
          ? this.localize(t`switchToTextKeyboard`)
          : this.localize(t`switchToNumericKeyboard`)}"
      >
        <ancillapp-icon
          name="${this._numericOnly ? 'dialpad' : 'notes'}"
        ></ancillapp-icon>
      </mdui-button-icon>
    </mdui-top-app-bar>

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

    <div class="songs-container">
      <div class="loading-container">
        <loading-spinner></loading-spinner>
      </div>
    </div>

    <mdui-dialog
      headline="${this.localize(t`setFilters`)}"
      close-on-esc
      close-on-overlay-click
      ?open="${this._filtersDialogOpen}"
      @closed="${() => (this._filtersDialogOpen = false)}"
    >
      <div>
        <ul class="settings">
          <li>
            <label for="language">${this.localize(t`language`)}</label>
            <outlined-select
              id="language"
              @change=${this._handleLanguageFilter}
              value="${this._selectedLanguage}"
            >
              <option value="${SongLanguage.ITALIAN}">
                ${this.localize(t`italian`)}
              </option>
              <option value="${SongLanguage.GERMAN}">
                ${this.localize(t`german`)}
              </option>
              <option value="${SongLanguage.PORTUGUESE}">
                ${this.localize(t`portuguese`)}
              </option>
            </outlined-select>
          </li>
          <li>
            <label for="category">${this.localize(t`category`)}</label>
            <outlined-select
              id="category"
              @change=${this._handleCategoryFilter}
              value="${ifDefined(this._selectedCategory)}"
            >
              <option value="">-</option>
              ${optionSeparator}
              <option value="${SongMacroCategory.ORDINARIUM_MISSAE}">
                ${SongMacroCategory.ORDINARIUM_MISSAE} -
                ${this.localize(t`songMacroCategoryOrdinariumMissae`)}
              </option>
              <option value="${SongCategory.KYRIE}">
                ${indentOption(this.localize(t`songCategoryKyrie`))}
              </option>
              <option value="${SongCategory.GLORY}">
                ${indentOption(this.localize(t`songCategoryGlory`))}
              </option>
              <option value="${SongCategory.HALLELUJAH}">
                ${indentOption(this.localize(t`songCategoryHallelujah`))}
              </option>
              <option value="${SongCategory.CREED}">
                ${indentOption(this.localize(t`songCategoryCreed`))}
              </option>
              <option value="${SongCategory.OFFERTORY}">
                ${indentOption(this.localize(t`songCategoryOffertory`))}
              </option>
              <option value="${SongCategory.HOLY}">
                ${indentOption(this.localize(t`songCategoryHoly`))}
              </option>
              <option value="${SongCategory.ANAMNESIS}">
                ${indentOption(this.localize(t`songCategoryAnamnesis`))}
              </option>
              <option value="${SongCategory.AMEN}">
                ${indentOption(this.localize(t`songCategoryAmen`))}
              </option>
              <option value="${SongCategory.OUR_FATHER}">
                ${indentOption(this.localize(t`songCategoryOurFather`))}
              </option>
              <option value="${SongCategory.LAMB_OF_GOD}">
                ${indentOption(this.localize(t`songCategoryLambOfGod`))}
              </option>
              ${optionSeparator}
              <option value="${SongMacroCategory.SONGS}">
                ${SongMacroCategory.SONGS} -
                ${this.localize(t`songMacroCategorySongs`)}
              </option>
              <option value="${SongCategory.FRANCISCANS}">
                ${indentOption(this.localize(t`songCategoryFranciscans`))}
              </option>
              <option value="${SongCategory.PRAISE_AND_FAREWELL}">
                ${indentOption(this.localize(t`songCategoryPraiseAndFarewell`))}
              </option>
              <option value="${SongCategory.ENTRANCE}">
                ${indentOption(this.localize(t`songCategoryEntrance`))}
              </option>
              <option value="${SongCategory.HOLY_SPIRIT}">
                ${indentOption(this.localize(t`songCategoryHolySpirit`))}
              </option>
              <option value="${SongCategory.WORSHIP}">
                ${indentOption(this.localize(t`songCategoryWorship`))}
              </option>
              <option value="${SongCategory.EUCHARIST}">
                ${indentOption(this.localize(t`songCategoryEucharist`))}
              </option>
              <option value="${SongCategory.SIMPLE_PRAYER}">
                ${indentOption(this.localize(t`songCategorySimplePrayer`))}
              </option>
              <option value="${SongCategory.MARIANS}">
                ${indentOption(this.localize(t`songCategoryMarians`))}
              </option>
              <option value="${SongCategory.OTHER_SONGS}">
                ${indentOption(this.localize(t`songCategoryOtherSongs`))}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.ANIMATION}">
                ${SongMacroCategory.ANIMATION} -
                ${this.localize(t`songCategoryAnimation`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.ADVENT}">
                ${SongMacroCategory.ADVENT} -
                ${this.localize(t`songCategoryAdvent`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.CHRISTMAS}">
                ${SongMacroCategory.CHRISTMAS} -
                ${this.localize(t`songCategoryChristmas`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.LENT}">
                ${SongMacroCategory.LENT} -
                ${this.localize(t`songCategoryLent`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.HYMNS}">
                ${SongMacroCategory.HYMNS} -
                ${this.localize(t`songCategoryHymns`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.GREGORIANS}">
                ${SongMacroCategory.GREGORIANS} -
                ${this.localize(t`songCategoryGregorians`)}
              </option>
              ${optionSeparator}
              <option value="${SongCategory.CANONS_AND_REFRAINS}">
                ${SongMacroCategory.CANONS_AND_REFRAINS} -
                ${this.localize(t`songCategoryCanonsAndRefrains`)}
              </option>
              ${optionSeparator}
              <option value="${SongMacroCategory.LITURGY_OF_THE_HOURS}">
                ${SongMacroCategory.LITURGY_OF_THE_HOURS} -
                ${this.localize(t`songMacroCategoryLiturgyOfTheHours`)}
              </option>
              <option value="${SongCategory.VENI_CREATOR}">
                ${indentOption(this.localize(t`songCategoryVeniCreator`))}
              </option>
              <option value="${SongCategory.BENEDICTUS}">
                ${indentOption(this.localize(t`songCategoryBenedictus`))}
              </option>
              <option value="${SongCategory.MAGNIFICAT}">
                ${indentOption(this.localize(t`songCategoryMagnificat`))}
              </option>
              <option value="${SongCategory.CANTICLES}">
                ${indentOption(this.localize(t`songCategoryCanticles`))}
              </option>
            </outlined-select>
          </li>
        </ul>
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
      .scrollTarget="${this._songsContainer ?? null}"
      @click="${() => (this._filtersDialogOpen = true)}"
      icon="filter"
    >
    </autosized-fab>

    <mdui-snackbar ?open="${this._songsStatus.refreshing}"
      >${this.localize(t`syncInProgress`)}</mdui-snackbar
    >
  `;
}
