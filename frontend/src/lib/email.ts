// TODO: Setze RESEND_API_KEY in Vercel Environment Variables
// const RESEND_API_KEY = process.env.RESEND_API_KEY;

export async function sendOrderConfirmation(email: string, orderId: number, total: string) {
  console.log(`📧 Order confirmation #${orderId} to ${email} – Total: ${total}€`);
  // TODO: Resend implementieren wenn API Key vorhanden
  // const res = await fetch('https://api.resend.com/emails', {
  //   method: 'POST',
  //   headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ from: 'Food Delivery <noreply@food-delivery.local>', to: email, subject: `Bestellbestätigung #${orderId}`, html: '...' }),
  // });
}

export async function sendStatusUpdate(email: string, orderId: number, status: string) {
  console.log(`📧 Status update for order #${orderId}: ${status} → ${email}`);
}

export async function sendPasswordReset(email: string, resetUrl: string) {
  console.log(`📧 Password reset link: ${resetUrl} → ${email}`);
}
