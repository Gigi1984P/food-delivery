'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // TODO: Passwort-Reset per E-Mail implementieren
    // Erfordert: E-Mail Service (Resend, SendGrid...)
    setSent(true);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-6">Passwort zurücksetzen</h1>
        {sent ? (
          <div className="text-center">
            <p className="text-green-600 mb-4">Wenn ein Konto existiert, wurde eine E-Mail gesendet.</p>
            <Link href="/login" className="text-blue-600 hover:underline">Zurück zum Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-600">Gib deine E-Mail ein. Wir senden dir einen Link zum Zurücksetzen.</p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="deine@email.de"
              className="w-full border rounded-lg px-3 py-2"
            />
            <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium">
              Link senden
            </button>
            <p className="text-center text-sm">
              <Link href="/login" className="text-blue-600">Zurück zum Login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
