import type { LinkPurpose, MailLang } from '@protocol';

/** A link to send: where it goes, what it does, the language to write it in. */
export interface LinkMail {
  readonly to: string;
  readonly url: string;
  readonly purpose: LinkPurpose;
  readonly lang: MailLang;
  /** The account's alias (the one asked for, when the link creates it). */
  readonly alias: string | null;
}

/** Sends the accounts' emails: Brevo in production, the console locally, memory in the tests. */
export interface Mailer {
  sendLink(mail: LinkMail): Promise<void>;
}
