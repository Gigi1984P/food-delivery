const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = 'onboarding@resend.dev'; // Resend Test-Domain. Für Produktion: eigene Domain bei Resend verifizieren

async function sendEmail(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.warn('RESEND_API_KEY nicht gesetzt – E-Mail wird nicht versendet');
    return;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to,
        subject,
        html,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('Resend Fehler:', data);
    } else {
      console.log('E-Mail versendet:', data.id);
    }
  } catch (err) {
    console.error('E-Mail Versand fehlgeschlagen:', err);
  }
}

export async function sendOrderConfirmation(email: string, orderId: number, total: string) {
  await sendEmail(
    email,
    `Bestellbestätigung #${orderId}`,
    `<h2>Danke für deine Bestellung!</h2>
     <p>Bestellnummer: <strong>#${orderId}</strong></p>
     <p>Gesamtbetrag: <strong>${total} €</strong></p>
     <p>Wir bereiten dein Essen vor und benachrichtigen dich, sobald es unterwegs ist.</p>`
  );
}

export async function sendStatusUpdate(email: string, orderId: number, status: string) {
  const statusLabels: Record<string, string> = {
    pending: 'Empfangen',
    confirmed: 'Bestätigt',
    preparing: 'In Zubereitung',
    ready: 'Bereit zur Abholung / Lieferung',
    delivered: 'Geliefert',
    cancelled: 'Storniert',
  };

  await sendEmail(
    email,
    `Status-Update Bestellung #${orderId}: ${statusLabels[status] || status}`,
    `<h2>Status-Update</h2>
     <p>Deine Bestellung <strong>#${orderId}</strong> hat einen neuen Status:</p>
     <p style="font-size: 24px; font-weight: bold; color: #2563eb;">${statusLabels[status] || status}</p>`
  );
}

export async function sendPasswordReset(email: string, resetUrl: string) {
  await sendEmail(
    email,
    'Passwort zurücksetzen',
    `<h2>Passwort zurücksetzen</h2>
     <p>Klicke auf den folgenden Link, um dein Passwort zurückzusetzen:</p>
     <p><a href="${resetUrl}" style="color: #2563eb; font-weight: bold;">Passwort zurücksetzen</a></p>
     <p>Der Link ist 1 Stunde gültig.</p>`
  );
}
