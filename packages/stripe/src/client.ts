import { getStripe } from '.';

export async function createPaymentIntent(amount: number, currency: string = 'eur') {
  return getStripe().paymentIntents.create({
    amount: Math.round(amount * 100),
    currency,
    automatic_payment_methods: { enabled: true },
  });
}

export async function createCustomer(email: string, name?: string) {
  return getStripe().customers.create({ email, name });
}
