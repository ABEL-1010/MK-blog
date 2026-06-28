import { Logger } from '@nestjs/common';
import { render } from '@react-email/render';
import nodemailer from 'nodemailer';
import { ActionEmail, type ActionEmailProps } from './action-email';

const logger = new Logger('Mailer');

// Lazily created SMTP transport; `null` means "no SMTP configured".
let transporter: nodemailer.Transporter | null | undefined;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter !== undefined) return transporter;

  const host = process.env.SMTP_HOST?.trim();
  if (!host) {
    transporter = null; // dev: no SMTP → links are logged instead of emailed
    return transporter;
  }

  const secure = process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;

  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? (secure ? 465 : 587)),
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });
  return transporter;
}

function fromAddress(): string {
  return process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'MK-blog <no-reply@mekelle.local>';
}

async function send(to: string, subject: string, html: string, link: string): Promise<void> {
  const transport = getTransporter();

  // No SMTP configured (local dev): log the actionable link so the flow is testable.
  if (!transport) {
    logger.warn(`[email skipped] to=${to} subject="${subject}"`);
    logger.warn(`[email link] ${link}`);
    return;
  }

  try {
    await transport.sendMail({ from: fromAddress(), to, subject, html });
    logger.log(`Email sent to=${to} subject="${subject}"`);
  } catch (error) {
    logger.error(`Email send failed to=${to}: ${(error as Error).message}`);
    throw error;
  }
}

// Render the shared React Email template to an HTML string.
function renderAction(props: ActionEmailProps): Promise<string> {
  return render(ActionEmail(props));
}

export async function sendMagicLinkEmail(input: { email: string; url: string }): Promise<void> {
  const html = await renderAction({
    title: 'Sign in to MK-blog',
    intro: 'Click the button below to sign in. This link expires shortly.',
    url: input.url,
    cta: 'Sign in',
  });
  await send(input.email, 'Sign in to MK-blog', html, input.url);
}

export async function sendVerificationEmail(input: { email: string; url: string }): Promise<void> {
  const html = await renderAction({
    title: 'Verify your email',
    intro: 'Confirm your email address to finish setting up your account.',
    url: input.url,
    cta: 'Verify email',
  });
  await send(input.email, 'Verify your MK-blog email', html, input.url);
}

export async function sendPasswordResetEmail(input: { email: string; url: string }): Promise<void> {
  const html = await renderAction({
    title: 'Reset your password',
    intro: 'Click below to choose a new password. Ignore this email if you didn’t request it.',
    url: input.url,
    cta: 'Reset password',
  });
  await send(input.email, 'Reset your MK-blog password', html, input.url);
}

/**
 * Notify many readers that a new article is live. Recipients are BCC'd (so
 * addresses stay private) and failures are swallowed — a notification should
 * never break publishing.
 */
export async function sendNewArticleEmail(input: {
  recipients: string[];
  article: { title: string; excerpt: string | null; url: string; authorName: string };
}): Promise<void> {
  if (input.recipients.length === 0) return;

  const { title, excerpt, url, authorName } = input.article;
  const html = await renderAction({
    title,
    intro: `${authorName} just published a new article on MK-blog.${excerpt ? ` ${excerpt}` : ''}`,
    url,
    cta: 'Read article',
    preview: `${authorName} just published "${title}"`,
  });

  const transport = getTransporter();
  if (!transport) {
    logger.warn(`[email skipped] new article "${title}" → ${input.recipients.length} recipient(s)`);
    logger.warn(`[email link] ${url}`);
    return;
  }

  try {
    await transport.sendMail({
      from: fromAddress(),
      to: fromAddress(), // BCC the audience to keep addresses private
      bcc: input.recipients,
      subject: `New on MK-blog: ${title}`,
      html,
    });
    logger.log(`New-article email sent for "${title}" → ${input.recipients.length} recipient(s)`);
  } catch (error) {
    logger.error(`New-article email failed: ${(error as Error).message}`);
  }
}
