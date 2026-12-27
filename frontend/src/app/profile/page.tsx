'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/auth/AuthContext';
import { useRouter } from 'next/navigation';
import ImageUploader from '@/app/components/ImageUploader';

interface Address {
  id: number;
  label: string | null;
  street: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

interface Restaurant {
  id: number;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  imageUrl: string | null;
  bannerUrl: string | null;
  deliveryTimeMin: number | null;
  deliveryTimeMax: number | null;
}

interface OpeningHour {
  day: string;
  open: string;
  close: string;
}

const DAYS = [
  { key: 'monday', label: 'Montag' },
  { key: 'tuesday', label: 'Dienstag' },
  { key: 'wednesday', label: 'Mittwoch' },
  { key: 'thursday', label: 'Donnerstag' },
  { key: 'friday', label: 'Freitag' },
  { key: 'saturday', label: 'Samstag' },
  { key: 'sunday', label: 'Sonntag' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const isRestaurant = user?.role === 'restaurant';
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [openingHours, setOpeningHours] = useState<Record<string, { open: string; close: string }>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: '', street: '', city: '', zipCode: '' });
  const [phone, setPhone] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [settingsForm, setSettingsForm] = useState({ name: '', description: '', address: '', phone: '', deliveryTimeMin: 30, deliveryTimeMax: 60 });
  const [deliveryAreas, setDeliveryAreas] = useState<{ id: number; zipCode: string }[]>([]);
  const [newZipCode, setNewZipCode] = useState('');
  const [savingArea, setSavingArea] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    loadData();
  }, [isLoggedIn, router]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const reqs: Promise<any>[] = [
        fetch('/api/me/addresses', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.json()),
        fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.json()),
      ];
      if (isRestaurant) {
        reqs.push(fetch('/api/my-restaurant', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.json()));
      }
      const results = await Promise.all(reqs);
      
      const [addrData, userData] = results;
      if (addrData.success) setAddresses(addrData.data);
      if (userData.success) setPhone(userData.data.phone || '');
      
      if (isRestaurant && results[2]?.success && results[2].data?.restaurant) {
        const r = results[2].data.restaurant;
        setRestaurant(r);
        setSettingsForm({
          name: r.name || '',
          description: r.description || '',
          address: r.address || '',
          phone: r.phone || '',
          deliveryTimeMin: r.deliveryTimeMin || 30,
          deliveryTimeMax: r.deliveryTimeMax || 60,
        });
        if (r.openingHours) {
          const oh = Array.isArray(r.openingHours) ? r.openingHours : [];
          const map: Record<string, { open: string; close: string }> = {};
          oh.forEach((h: any) => { map[h.day] = { open: h.open, close: h.close }; });
          setOpeningHours(map);
        }
        // Liefergebiete laden
        fetch(`/api/restaurants/${r.id}/delivery-areas`, { headers: { Authorization: 'Bearer ' + token } })
          .then(res => res.json())
          .then(d => { if (d.success) setDeliveryAreas(d.data); });
      }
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
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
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
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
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

  async function updateRestaurantImage(field: 'imageUrl' | 'bannerUrl', url: string) {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/restaurants/' + restaurant.id + '/image', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ [field]: url }),
      });
      const data = await res.json();
      if (data.success) setRestaurant(prev => prev ? { ...prev, [field]: url } : prev);
    } catch (e) { console.error(e); }
  }

  async function saveRestaurantSettings() {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/restaurants/' + restaurant.id + '/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (data.success) {
        alert('Einstellungen gespeichert!');
        setRestaurant(prev => prev ? { ...prev, ...settingsForm } : prev);
      }
    } catch (e) { console.error(e); }
  }

  async function saveOpeningHours() {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    const hours = Object.entries(openingHours).map(([day, times]) => ({ day, open: times.open, close: times.close }));
    try {
      const res = await fetch('/api/restaurants/' + restaurant.id + '/hours', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ openingHours: hours }),
      });
      if (res.ok) alert('Öffnungszeiten gespeichert!');
    } catch (e) { console.error(e); }
  }

  async function addDeliveryArea(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant || !newZipCode.trim()) return;
    const token = localStorage.getItem('token');
    setSavingArea(true);
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/delivery-areas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ zipCode: newZipCode.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setDeliveryAreas(prev => [...prev, data.data]);
        setNewZipCode('');
      } else {
        alert(data.error || 'Fehler beim Hinzufügen');
      }
    } catch (e) { console.error(e); }
    finally { setSavingArea(false); }
  }

  async function removeDeliveryArea(areaId: number) {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/restaurants/${restaurant.id}/delivery-areas/${areaId}`, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      const data = await res.json();
      if (data.success) setDeliveryAreas(prev => prev.filter(a => a.id !== areaId));
    } catch (e) { console.error(e); }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Mein Profil</h1>
      </div>

      {/* Kontaktdaten */}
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

      {/* Restaurant Einstellungen */}
      {isRestaurant && restaurant && (
        <>
          <div className="bg-white border rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">🍴 Restaurant-Bilder</h2>
            <div className="grid grid-cols-2 gap-4">
              <ImageUploader label="Logo (Quadratisch)" currentUrl={restaurant.imageUrl} onUpload={(url) => updateRestaurantImage('imageUrl', url)} />
              <ImageUploader label="Banner (Breit)" currentUrl={restaurant.bannerUrl} onUpload={(url) => updateRestaurantImage('bannerUrl', url)} />
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">📝 Restaurant-Details</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-500 mb-1">Restaurant-Name</label>
                <input value={settingsForm.name} onChange={e => setSettingsForm(f => ({ ...f, name: e.target.value }))} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Beschreibung</label>
                <textarea value={settingsForm.description} onChange={e => setSettingsForm(f => ({ ...f, description: e.target.value }))} rows={3} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Adresse</label>
                <input value={settingsForm.address} onChange={e => setSettingsForm(f => ({ ...f, address: e.target.value }))} className="w-full border rounded px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm text-gray-500 mb-1">Telefon</label>
                <input value={settingsForm.phone} onChange={e => setSettingsForm(f => ({ ...f, phone: e.target.value }))} className="w-full border rounded px-3 py-2" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm text-gray-500 mb-1">Lieferzeit Min. (Min)</label>
                  <input type="number" value={settingsForm.deliveryTimeMin} onChange={e => setSettingsForm(f => ({ ...f, deliveryTimeMin: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-gray-500 mb-1">Lieferzeit Max. (Min)</label>
                  <input type="number" value={settingsForm.deliveryTimeMax} onChange={e => setSettingsForm(f => ({ ...f, deliveryTimeMax: Number(e.target.value) }))} className="w-full border rounded px-3 py-2" />
                </div>
              </div>
              <button onClick={saveRestaurantSettings} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Einstellungen speichern
              </button>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">🕐 Öffnungszeiten</h2>
            <div className="space-y-3">
              {DAYS.map((day) => (
                <div key={day.key} className="flex items-center gap-3">
                  <span className="w-24 text-sm">{day.label}</span>
                  <input type="time" value={openingHours[day.key]?.open || '09:00'} onChange={e => setOpeningHours(prev => ({ ...prev, [day.key]: { ...prev[day.key], open: e.target.value } }))} className="border rounded px-2 py-1" />
                  <span className="text-gray-400">–</span>
                  <input type="time" value={openingHours[day.key]?.close || '22:00'} onChange={e => setOpeningHours(prev => ({ ...prev, [day.key]: { ...prev[day.key], close: e.target.value } }))} className="border rounded px-2 py-1" />
                </div>
              ))}
            </div>
            <button onClick={saveOpeningHours} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">
              Öffnungszeiten speichern
            </button>
          </div>
          <div className="bg-white border rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">🚚 Liefergebiete</h2>
            <p className="text-sm text-gray-500 mb-3">
              Definiere die PLZ, in die dein Restaurant liefert. Du kannst auch Wildcards verwenden (z.B. "586*" für alle PLZ, die mit 586 beginnen).
            </p>
            <form onSubmit={addDeliveryArea} className="flex gap-2 mb-4">
              <input
                value={newZipCode}
                onChange={e => setNewZipCode(e.target.value)}
                placeholder="z.B. 58642 oder 586*"
                maxLength={10}
                className="flex-1 border rounded-lg px-3 py-2"
              />
              <button
                type="submit"
                disabled={savingArea || !newZipCode.trim()}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:bg-gray-400"
              >
                {savingArea ? '...' : 'Hinzufügen'}
              </button>
            </form>

            {deliveryAreas.length === 0 ? (
              <p className="text-gray-500 text-sm">Noch keine Liefergebiete definiert. Ohne Liefergebiete können Kunden aus jeder PLZ bestellen.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {deliveryAreas.map((area) => (
                  <div key={area.id} className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1">
                    <span className="text-sm font-medium text-blue-800">{area.zipCode}</span>
                    <button
                      onClick={() => removeDeliveryArea(area.id)}
                      className="text-blue-400 hover:text-red-600 text-xs"
                      title="Entfernen"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Adressen */}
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
