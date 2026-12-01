import { Component, inject, output, signal, viewChild } from '@angular/core';
import { Account, AccountAvatar } from '@account';
import { Translator } from '@i18n';
import { AVATARS, type AvatarId } from '@protocol';
import { Button, Icon, Ticket } from '@ui';

/**
 * The avatars as a gallery on a ticket: each a photo button, the one worn pressed and framed in
 * Chalk. Choosing one wears it at once and closes the ticket.
 */
@Component({
  selector: 'app-avatar-picker',
  imports: [AccountAvatar, Button, Icon, Ticket],
  templateUrl: './avatar-picker.html',
  styleUrl: './avatar-picker.css',
})
export class AvatarPicker {
  protected readonly t = inject(Translator).t;
  protected readonly account = inject(Account);
  private readonly ticket = viewChild.required(Ticket);
  protected readonly avatars = AVATARS;
  protected readonly busy = signal(false);

  readonly chosen = output<AvatarId>();

  open(): void {
    this.ticket().open();
  }

  protected close(): void {
    this.ticket().close();
  }

  protected async choose(avatar: AvatarId): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    const result = await this.account.setAvatar(avatar);
    this.busy.set(false);
    if (result.ok) {
      this.chosen.emit(avatar);
      this.close();
    }
  }
}
