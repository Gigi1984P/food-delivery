'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';

export default function RegisterRestaurantPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    restaurantName: '',
    restaurantDescription: '',
    restaurantAddress: '',
    restaurantPhone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. User als restaurant registrieren
      const userRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          name: form.name,
          role: 'restaurant',
        }),
      });
      const userData = await userRes.json();
      if (!userData.success) {
        setError(userData.error || 'Registrierung fehlgeschlagen');
        setLoading(false);
        return;
      }

      // 2. Restaurant anlegen (als eingeloggter User)
      const token = userData.data.token;
      const restRes = await fetch('/api/restaurants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.restaurantName,
          description: form.restaurantDescription,
          address: form.restaurantAddress,
          phone: form.restaurantPhone,
        }),
      });
      const restData = await restRes.json();
      if (restData.success) {
        login(userData.data.user, token);
        router.push('/restaurant-dashboard');
      } else {
        setError('Konto erstellt, aber Restaurant konnte nicht angelegt werden.');
      }
    } catch {
      setError('Netzwerkfehler');
    } finally {
      setLoading(false);
    }
  }

  const update = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">Restaurant anmelden</h1>
        <p className="text-gray-600 text-center mb-6">Erstelle dein Restaurant-Konto</p>
        {error && <p className="text-red-600 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Kontaktdaten</p>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Dein Name"
              required
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="E-Mail"
              required
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <input
              type="password"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              placeholder="Passwort (min. 6 Zeichen)"
              required
              minLength={6}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Restaurant</p>
            <input
              type="text"
              value={form.restaurantName}
              onChange={(e) => update('restaurantName', e.target.value)}
              placeholder="Restaurant Name"
              required
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <input
              type="text"
              value={form.restaurantDescription}
              onChange={(e) => update('restaurantDescription', e.target.value)}
              placeholder="Beschreibung"
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <input
              type="text"
              value={form.restaurantAddress}
              onChange={(e) => update('restaurantAddress', e.target.value)}
              placeholder="Adresse"
              required
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <input
              type="tel"
              value={form.restaurantPhone}
              onChange={(e) => update('restaurantPhone', e.target.value)}
              placeholder="Telefon"
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-medium"
          >
            {loading ? 'Wird registriert...' : 'Restaurant erstellen'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-4">
          Bereits registriert?{' '}
          <Link href="/login" className="text-blue-600 hover:underline">Anmelden</Link>
        </p>
      </div>
    </div>
  );
}
