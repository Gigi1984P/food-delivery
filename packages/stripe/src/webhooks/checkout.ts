import { stripe } from '../index';
import Stripe from 'stripe';

export async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
) {
  console.log('✅ Checkout completed:', session.id);
  // TODO: Bestellung in DB als bezahlt markieren
}

export async function handlePaymentIntentSucceeded(
  intent: Stripe.PaymentIntent
) {
  console.log('✅ Payment succeeded:', intent.id);
  // TODO: Bestellung in DB als bezahlt markieren
}
