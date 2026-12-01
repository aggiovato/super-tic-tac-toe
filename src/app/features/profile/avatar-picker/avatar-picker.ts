import { Component, inject, output, signal, viewChild } from '@angular/core';
import { Account, AccountAvatar } from '@account';
import { Translator } from '@i18n';
import { AVATARS, type AvatarId, DEFAULT_AVATAR } from '@protocol';
import { Button, Icon, Ticket } from '@ui';

/**
 * The avatars as a gallery on a ticket: no photo (the neutral traveller) on its own row, then the
 * twelve travellers as photo buttons, the one worn pressed and framed in Chalk. Choosing one wears it at once and closes the ticket.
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
  /** The twelve travellers; the neutral one (no photo) has its own row above them. */
  protected readonly avatars = AVATARS.filter((avatar) => avatar !== DEFAULT_AVATAR);
  protected readonly neutral = DEFAULT_AVATAR;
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
