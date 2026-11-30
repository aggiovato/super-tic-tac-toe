import type { LinkMail } from './mailer';

/** The minutes a link stays valid; said in the email. */
export const LINK_MINUTES = 15;

const COPY = {
  es: {
    'sign-in': {
      subject: 'Tu enlace para entrar en Super 3T',
      lead: (alias: string | null) => (alias ? `Hola, ${alias}.` : 'Hola.'),
      body: 'Pulsa el botón para entrar en tu cuenta.',
      action: 'Entrar',
    },
    'sign-up': {
      subject: 'Confirma tu cuenta de Super 3T',
      lead: (alias: string | null) => (alias ? `Hola, ${alias}.` : 'Hola.'),
      body: 'Pulsa el botón para crear tu cuenta.',
      action: 'Crear mi cuenta',
    },
    expiry: `El enlace caduca en ${LINK_MINUTES} minutos y sirve una sola vez.`,
    ignore: 'Si no lo has pedido tú, ignora este correo: no pasará nada.',
  },
  en: {
    'sign-in': {
      subject: 'Your link to sign in to Super 3T',
      lead: (alias: string | null) => (alias ? `Hi, ${alias}.` : 'Hi.'),
      body: 'Press the button to sign in to your account.',
      action: 'Sign in',
    },
    'sign-up': {
      subject: 'Confirm your Super 3T account',
      lead: (alias: string | null) => (alias ? `Hi, ${alias}.` : 'Hi.'),
      body: 'Press the button to create your account.',
      action: 'Create my account',
    },
    expiry: `The link expires in ${LINK_MINUTES} minutes and works once.`,
    ignore: 'If you did not ask for it, ignore this email: nothing will happen.',
  },
} as const;

const escape = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * A link email in its language: a subject, a plain text body and a small HTML one (the app's
 * Raven and Apricot, inline styles only, as email clients need).
 */
export function linkEmail(mail: LinkMail): { subject: string; text: string; html: string } {
  const copy = COPY[mail.lang];
  const words = copy[mail.purpose];
  const lead = words.lead(mail.alias);
  const text = [lead, '', words.body, mail.url, '', copy.expiry, copy.ignore].join('\n');
  const html = `<!doctype html><html lang="${mail.lang}"><body style="margin:0;background:#16292b;font-family:Arial,Helvetica,sans-serif;color:#dce6e1">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#0f1f21;border-radius:16px">
<tr><td style="padding:28px 28px 8px;font-size:24px;font-weight:bold">Super 3T</td></tr>
<tr><td style="padding:8px 28px;font-size:16px;line-height:24px">${escape(lead)}<br>${escape(words.body)}</td></tr>
<tr><td style="padding:16px 28px"><a href="${escape(mail.url)}" style="display:inline-block;background:#ff8a1f;color:#0a1516;font-weight:bold;font-size:16px;text-decoration:none;padding:12px 24px;border-radius:12px">${escape(words.action)}</a></td></tr>
<tr><td style="padding:8px 28px 28px;font-size:13px;line-height:20px;color:#9fb3ab">${escape(copy.expiry)}<br>${escape(copy.ignore)}</td></tr>
</table></td></tr></table></body></html>`;
  return { subject: words.subject, text, html };
}
