import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'noreply@contact.ajili.de';
const APP_NAME = 'Maktoub';

export async function sendVerificationEmail(email: string, name: string, token: string, baseUrl: string) {
  const verifyUrl = `${baseUrl}/verify?token=${token}`;
  
  try {
    await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `Willkommen bei ${APP_NAME} - Bitte bestätige deine E-Mail`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; margin: 0; padding: 40px 20px; }
            .container { max-width: 480px; margin: 0 auto; background: white; border-radius: 24px; padding: 48px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
            .logo { text-align: center; margin-bottom: 32px; }
            .logo h1 { color: #e11d48; font-size: 32px; margin: 0; }
            h2 { color: #1f2937; font-size: 24px; margin: 0 0 16px; }
            p { color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px; }
            .button { display: inline-block; background: linear-gradient(135deg, #e11d48, #be123c); color: white !important; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; }
            .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; text-align: center; }
            .footer p { color: #9ca3af; font-size: 14px; margin: 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <h1>♥ Maktoub</h1>
            </div>
            <h2>Marhaba ${name}! 👋</h2>
            <p>Willkommen in der Maktoub-Gemeinschaft! Wir freuen uns, dass du dabei bist.</p>
            <p>Bitte bestätige deine E-Mail-Adresse, um dein Konto zu aktivieren und andere Mitglieder kennenzulernen.</p>
            <p style="text-align: center;">
              <a href="${verifyUrl}" class="button">E-Mail bestätigen</a>
            </p>
            <p style="font-size: 14px; color: #9ca3af;">Dieser Link ist 24 Stunden gültig.</p>
            <div class="footer">
              <p>Die respektvolle Gemeinschaft für Tunesier in Europa</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
    return true;
  } catch (error) {
    console.error('Failed to send verification email:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string, name: string, token: string, baseUrl: string) {
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;
  
  try {
    await resend.emails.send({
      from: `${APP_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: `${APP_NAME} - Passwort zurücksetzen`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; margin: 0; padding: 40px 20px; }
            .container { max-width: 480px; margin: 0 auto; background: white; border-radius: 24px; padding: 48px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
            .logo { text-align: center; margin-bottom: 32px; }
            .logo h1 { color: #e11d48; font-size: 32px; margin: 0; }
            h2 { color: #1f2937; font-size: 24px; margin: 0 0 16px; }
            p { color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 24px; }
            .button { display: inline-block; background: linear-gradient(135deg, #e11d48, #be123c); color: white !important; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: 600; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <h1>♥ Maktoub</h1>
            </div>
            <h2>Hallo ${name},</h2>
            <p>Du hast eine Anfrage zum Zurücksetzen deines Passworts gestellt.</p>
            <p style="text-align: center;">
              <a href="${resetUrl}" class="button">Passwort zurücksetzen</a>
            </p>
            <p style="font-size: 14px; color: #9ca3af;">Dieser Link ist 1 Stunde gültig. Falls du diese Anfrage nicht gestellt hast, ignoriere diese E-Mail.</p>
          </div>
        </body>
        </html>
      `,
    });
    return true;
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    return false;
  }
}
