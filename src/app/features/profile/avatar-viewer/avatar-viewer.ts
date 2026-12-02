import { Component, inject, output, viewChild } from '@angular/core';
import { Account, AccountAvatar } from '@account';
import { Translator } from '@i18n';
import { Button, Ticket, TicketHead } from '@ui';

/** The avatar worn, large, on a centred ticket: its name under the tear and a way to change it. */
@Component({
  selector: 'app-avatar-viewer',
  imports: [TicketHead, AccountAvatar, Button, Ticket],
  templateUrl: './avatar-viewer.html',
  styleUrl: './avatar-viewer.css',
})
export class AvatarViewer {
  protected readonly t = inject(Translator).t;
  protected readonly account = inject(Account);
  private readonly ticket = viewChild.required(Ticket);

  /** The player asked to change it: the gallery opens instead. */
  readonly changeAsked = output();

  open(): void {
    this.ticket().open();
  }

  protected close(): void {
    this.ticket().close();
  }

  protected changeIt(): void {
    this.close();
    this.changeAsked.emit();
  }
}
