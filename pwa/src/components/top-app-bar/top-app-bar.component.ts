import { LitElement } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import type { TopAppBar as MduiTopAppBar } from 'mdui';

import styles from './top-app-bar.styles.scss';
import template from './top-app-bar.template';

@customElement('top-app-bar')
export class TopAppBar extends LitElement {
  public static styles = [styles];

  protected render = template;

  @property({ type: String, attribute: 'title' })
  public title = '';

  @property({ type: Object })
  public scrollTarget?: HTMLElement | null = null;

  @query('mdui-top-app-bar')
  private _bar?: MduiTopAppBar;

  /** Shows the bar again if it was hidden by scrolling. */
  public show() {
    if (this._bar) {
      this._bar.hide = false;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'top-app-bar': TopAppBar;
  }
}
