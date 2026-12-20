'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/app/auth/AuthContext';
import { useRouter } from 'next/navigation';

interface Address {
  id: number;
  label: string | null;
  street: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: '', street: '', city: '', zipCode: '' });
  const [phone, setPhone] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    loadData();
  }, [isLoggedIn, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const [addrRes, userRes] = await Promise.all([
        fetch('/api/me/addresses', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [addrData, userData] = await Promise.all([addrRes.json(), userRes.json()]);
      if (addrData.success) setAddresses(addrData.data);
      if (userData.success) setPhone(userData.data.phone || '');
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function savePhone() {
    const token = localStorage.getItem('token');
    if (!token) return;
    setSavingPhone(true);
    try {
      const res = await fetch('/api/me/phone', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ phone }),
      });
      if (res.ok) alert('Telefonnummer gespeichert');
    } catch (e) { console.error(e); }
    finally { setSavingPhone(false); }
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/me/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setAddresses(prev => [...prev, data.data]);
        setShowForm(false);
        setForm({ label: '', street: '', city: '', zipCode: '' });
      }
    } catch (e) { console.error(e); }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Mein Profil</h1>
        <Link href="/" className="text-blue-600">← Zurück</Link>
      </div>

      <div className="bg-white border rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold mb-2">Kontaktdaten</h2>
        <p><span className="text-gray-500">Name:</span> {user?.name || '–'}</p>
        <p><span className="text-gray-500">E-Mail:</span> {user?.email}</p>
        <div className="mt-3">
          <label className="block text-sm text-gray-500 mb-1">Telefonnummer</label>
          <div className="flex gap-2">
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="z.B. +49 123 456789"
              className="flex-1 border rounded-lg px-3 py-2"
            />
            <button onClick={savePhone} disabled={savingPhone} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
              {savingPhone ? 'Speichern...' : 'Speichern'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Adressen</h2>
          <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">
            {showForm ? 'Abbrechen' : '+ Neue Adresse'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={addAddress} className="space-y-3 mb-4 border-b pb-4">
            <input value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="Label (z.B. Zuhause)" className="w-full border rounded px-3 py-2" />
            <input value={form.street} onChange={e => setForm(f => ({ ...f, street: e.target.value }))} placeholder="Straße und Hausnummer" required className="w-full border rounded px-3 py-2" />
            <div className="flex gap-2">
              <input value={form.zipCode} onChange={e => setForm(f => ({ ...f, zipCode: e.target.value }))} placeholder="PLZ" required className="flex-1 border rounded px-3 py-2" />
              <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Stadt" required className="flex-1 border rounded px-3 py-2" />
            </div>
            <button type="submit" className="w-full py-2 bg-green-600 text-white rounded-lg">Speichern</button>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-gray-500">Keine Adressen gespeichert.</p>
        ) : (
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div key={addr.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">{addr.label || 'Adresse'}</p>
                  <p className="text-sm text-gray-600">{addr.street}, {addr.zipCode} {addr.city}</p>
                </div>
                {addr.isDefault && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Standard</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
