import { TestBed } from '@angular/core/testing';
import { Translator } from '@i18n';
import { Account } from '../account-session';
import type { AccountResult } from '../account.model';
import { AccountTicket } from './account-ticket';

/** The ticket over a fake account whose answers the test sets. */
function render(
  answers: { signIn?: AccountResult; signUp?: AccountResult; sendLink?: AccountResult } = {},
) {
  // jsdom has no modal dialogs: enough of one for the ticket to open and close.
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
  const account = {
    signIn: vi.fn(() => Promise.resolve(answers.signIn ?? { ok: true })),
    signUp: vi.fn(() => Promise.resolve(answers.signUp ?? { ok: true })),
    sendLink: vi.fn(() => Promise.resolve(answers.sendLink ?? { ok: true })),
  };
  TestBed.configureTestingModule({ providers: [{ provide: Account, useValue: account }] });
  TestBed.inject(Translator).setLang('en');
  const fixture = TestBed.createComponent(AccountTicket);
  fixture.detectChanges();
  const view = fixture.nativeElement as HTMLElement;
  const button = (name: string) =>
    [...view.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
  const type = (label: string, value: string) => {
    const field = [...view.querySelectorAll('label')].find((l) => l.textContent?.includes(label));
    const input = field!.querySelector('input')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const settle = async () => {
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return { fixture, view, account, button, type, settle };
}

describe('the account ticket', () => {
  it('signs in with a passkey, its one primary action, and closes', async () => {
    const { fixture, view, account, button, settle } = render();
    let signedIn = false;
    fixture.componentInstance.signedIn.subscribe(() => (signedIn = true));
    fixture.componentInstance.open('sign-in');
    await settle();
    expect(view.querySelectorAll('button.btn-primary')).toHaveLength(1);
    button('Sign in with a passkey').click();
    await settle();
    expect(account.signIn).toHaveBeenCalled();
    expect(signedIn).toBe(true);
    expect(view.querySelector('dialog')?.open).toBe(false);
  });

  it('emails a sign-in link and says where it went, holding the next one a minute', async () => {
    const { view, account, button, type, settle, fixture } = render();
    fixture.componentInstance.open('sign-in');
    await settle();
    type('Email', 'ana@example.com');
    button('Email me a link').click();
    await settle();
    expect(account.sendLink).toHaveBeenCalledWith('ana@example.com', 'en', undefined);
    expect(view.querySelector('[role="status"]')?.textContent).toContain('ana@example.com');
    expect(button('Resend in 60 s').disabled).toBe(true);
  });

  it('checks the alias and the email before creating, then asks the device', async () => {
    const { view, account, button, type, settle, fixture } = render();
    fixture.componentInstance.open('sign-up');
    await settle();
    type('Alias', 'a b');
    type('Email', 'ana@example.com');
    button('Create account').click();
    await settle();
    expect(account.signUp).not.toHaveBeenCalled();
    expect(view.querySelector('.hint.wrong')).not.toBeNull();
    type('Alias', 'Ana');
    button('Create account').click();
    await settle();
    expect(account.signUp).toHaveBeenCalledWith('Ana', 'ana@example.com');
  });

  it('creates the account by link where the device keeps no passkeys', async () => {
    const { view, account, button, type, settle, fixture } = render({
      signUp: { ok: false, problem: 'no-passkey' },
    });
    fixture.componentInstance.open('sign-up');
    await settle();
    type('Alias', 'Ana');
    type('Email', 'ana@example.com');
    button('Create account').click();
    await settle();
    await settle();
    expect(account.sendLink).toHaveBeenCalledWith('ana@example.com', 'en', 'Ana');
    expect(view.querySelector('[role="status"]')?.textContent).toContain('Link sent');
  });

  it('says a refusal in words, and offers the link when the passkey dialog was closed', async () => {
    const { view, button, type, settle, fixture } = render({
      signUp: { ok: false, problem: 'cancelled' },
    });
    fixture.componentInstance.open('sign-up');
    await settle();
    type('Alias', 'Ana');
    type('Email', 'ana@example.com');
    button('Create account').click();
    await settle();
    expect(view.querySelector('[role="alert"]')?.textContent).toContain('No passkey was used.');
    expect(button('Create with a link')).toBeDefined();
  });
});
