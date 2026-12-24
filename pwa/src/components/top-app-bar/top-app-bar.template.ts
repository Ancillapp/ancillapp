import { html } from 'lit';
import { when } from 'lit/directives/when.js';
import { TopAppBar } from './top-app-bar.component';

import 'mdui/components/top-app-bar/top-app-bar.js';
import 'mdui/components/top-app-bar/top-app-bar-title.js';
import 'mdui/components/button-icon.js';
import '../../components/ancillapp-icon.component.js';

export default function template(this: TopAppBar) {
  return html`
    <mdui-top-app-bar
      scroll-behavior="hide elevate"
      .scrollTarget="${this.scrollTarget}"
    >
      <slot name="icon"></slot>
      <mdui-top-app-bar-title>
        ${when(
          this.title,
          () => this.title,
          () => html`<slot name="title"></slot>`,
        )}
      </mdui-top-app-bar-title>
      <slot></slot>
      <div class="trailing-content">
        <slot name="trailing"></slot>
      </div>
    </mdui-top-app-bar>
  `;
}
