// TODO: E-Mail Service implementieren
// Empfohlen: Resend (resend.com) oder SendGrid
// Umgebungsvariable: RESEND_API_KEY

export async function sendOrderConfirmation(email: string, orderId: number) {
  console.log(`📧 Order confirmation would be sent to ${email} for order #${orderId}`);
  // Implementation:
  // const resend = new Resend(process.env.RESEND_API_KEY);
  // await resend.emails.send({ from: '...', to: email, subject: '...', html: '...' });
}

export async function sendStatusUpdate(email: string, orderId: number, status: string) {
  console.log(`📧 Status update would be sent to ${email}: Order #${orderId} is now ${status}`);
}
