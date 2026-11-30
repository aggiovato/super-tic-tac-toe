import { linkEmail } from './link-email';
import type { LinkMail, Mailer } from './mailer';

const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
/** The sender authenticated on aggiovato.dev in Brevo (DKIM, DMARC). */
const SENDER = { name: 'Super 3T', email: 'no-reply@aggiovato.dev' };

/** Sends through Brevo's transactional API; a refusal is an error the controller reports. */
export class BrevoMailer implements Mailer {
  constructor(private readonly apiKey: string) {}

  async sendLink(mail: LinkMail): Promise<void> {
    const { subject, text, html } = linkEmail(mail);
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'api-key': this.apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: SENDER,
        to: [{ email: mail.to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });
    if (!response.ok) {
      throw new Error(`Brevo refused the email: ${response.status}`);
    }
  }
}

/** Without Brevo's key (wrangler dev): the link goes to the console, to open by hand. */
export class ConsoleMailer implements Mailer {
  sendLink(mail: LinkMail): Promise<void> {
    // eslint-disable-next-line no-console -- printing the link is this mailer's whole job
    console.log(`[mail] ${mail.purpose} link for ${mail.to}: ${mail.url}`);
    return Promise.resolve();
  }
}
