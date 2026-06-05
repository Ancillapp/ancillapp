import { LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';

import sharedStyles from '../../shared.styles.scss';
import styles from './unobtrusive-notification.styles.scss';
import template from './unobtrusive-notification.template';

@customElement('unobtrusive-notification')
export class UnobtrusiveNotification extends LitElement {
  public static styles = [sharedStyles, styles];

  protected render = template;

  @property({ type: String, reflect: true })
  public color:
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'songs'
    | 'prayers'
    | 'breviary'
    | 'holy-mass'
    | 'magazines' = 'primary';

  @property({ type: String })
  public icon?: string;
}

declare global {
  interface HTMLElementTagNameMap {
    'unobtrusive-notification': UnobtrusiveNotification;
  }
}
