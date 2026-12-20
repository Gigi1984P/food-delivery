import { stripe } from '.';

export async function createPaymentIntent(amount: number, currency: string = 'eur') {
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    automatic_payment_methods: { enabled: true },
  });
}

export async function createCustomer(email: string, name?: string) {
  return stripe.customers.create({ email, name });
}
