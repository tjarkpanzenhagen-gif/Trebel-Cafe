// Configure via Vercel env vars:
//   SMTP_HOST     e.g. mail.gmx.net
//   SMTP_PORT     e.g. 587
//   SMTP_USER     e.g. trebelcafe@gmx.de
//   SMTP_PASS     GMX password or app password
//   NOTIFY_EMAIL  recipient for cafe notifications, defaults to SMTP_USER

export type OutgoingMail = {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
};

export type MailSender = (mail: OutgoingMail) => Promise<unknown>;

export type Mailer = { send: MailSender; from: string; cafeAddress: string };

// Guest mails go to unverified addresses. Mail clients turn names like these into links, so they
// are left out: otherwise the public forms could send spam in the café's name.
const LINK_LIKE_RE = /[/@:]|\.\S{2,}/;

export function greeting(name: string): string {
  return LINK_LIKE_RE.test(name) ? "Hallo," : `Hallo ${name},`;
}

export async function createMailer(): Promise<Mailer | null> {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, SMTP_PORT, NOTIFY_EMAIL } = process.env;
  if (!host || !user || !pass) return null;
  const port = Number(SMTP_PORT ?? 587);
  const { createTransport } = await import("nodemailer");
  const transport = createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  return {
    send: (mail) => transport.sendMail(mail),
    from: `"Trebel Café" <${user}>`,
    cafeAddress: NOTIFY_EMAIL ?? user,
  };
}
