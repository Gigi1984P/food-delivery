'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/auth/AuthContext';
import ImageUploader from '@/app/components/ImageUploader';

interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: string;
  category: string | null;
  isAvailable: boolean;
  imageUrl: string | null;
  restaurantId: number;
}

interface Restaurant {
  id: number;
  name: string;
}

export default function RestaurantMenuPage() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '' });
  const [menuImageUrl, setMenuImageUrl] = useState('');
  const tableRef = useRef<HTMLDivElement>(null);
  const tabulatorRef = useRef<any>(null);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    if (user?.role !== 'restaurant') { router.push('/'); return; }
    loadData();
  }, [isLoggedIn, user, router]);

  useEffect(() => {
    if (!tableRef.current || menuItems.length === 0) return;
    
    let tabulatorInstance: any = null;
    
    const initTable = async () => {
      if (tabulatorRef.current) {
        tabulatorRef.current.destroy();
      }
      
      const { TabulatorFull } = await import('tabulator-tables');
      
      if (!tableRef.current) return;
      
      tabulatorInstance = new TabulatorFull(tableRef.current, {
        data: menuItems,
        layout: 'fitColumns',
        responsiveLayout: 'hide',
        columns: [
          { title: 'ID', field: 'id', width: 60, hozAlign: 'center', editor: false },
          { 
            title: 'Bild', 
            field: 'imageUrl', 
            width: 80,
            hozAlign: 'center',
            formatter: (cell: any) => {
              const val = cell.getValue();
              return val ? '<img src="' + val + '" style="width:40px;height:40px;object-fit:cover;border-radius:4px;">' : '–';
            }
          },
          { title: 'Name', field: 'name', minWidth: 150, editor: 'input' },
          { title: 'Beschreibung', field: 'description', minWidth: 200, editor: 'input' },
          { title: 'Kategorie', field: 'category', width: 120, editor: 'input' },
          { 
            title: 'Preis', 
            field: 'price', 
            width: 100,
            hozAlign: 'right',
            editor: 'number',
            formatter: (cell: any) => Number(cell.getValue()).toFixed(2) + ' €'
          },
          { 
            title: 'Status', 
            field: 'isAvailable', 
            width: 120,
            hozAlign: 'center',
            formatter: (cell: any) => {
              const val = cell.getValue();
              return val 
                ? '<span style="color:green;font-weight:bold;">✓ Verfügbar</span>'
                : '<span style="color:gray;">✗ Nicht verfügbar</span>';
            }
          },
          {
            title: 'Aktion',
            width: 120,
            hozAlign: 'center',
            formatter: (cell: any) => {
              const row = cell.getRow().getData();
              return '<button class="toggle-btn" data-id="' + row.id + '" style="padding:4px 8px;border:1px solid #ccc;border-radius:4px;background:#fff;cursor:pointer;">' + (row.isAvailable ? 'Deaktivieren' : 'Aktivieren') + '</button>';
            },
            cellClick: (e: any, cell: any) => {
              const btn = e.target.closest('.toggle-btn');
              if (!btn) return;
              const id = Number(btn.getAttribute('data-id'));
              const rowData = cell.getRow().getData();
              toggleMenuItem(id, rowData.isAvailable);
            }
          },
        ],
        cellEdited: (cell: any) => {
          const row = cell.getRow().getData();
          const field = cell.getField();
          const value = cell.getValue();
          updateMenuItemField(row.id, field, value);
        },
        pagination: true,
        paginationSize: 10,
        paginationSizeSelector: [5, 10, 20, 50],
        movableColumns: true,
        initialSort: [{ column: 'name', dir: 'asc' }],
      });
      
      tabulatorRef.current = tabulatorInstance;
    };
    
    initTable();

    return () => {
      if (tabulatorRef.current) {
        tabulatorRef.current.destroy();
        tabulatorRef.current = null;
      }
    };
  }, [menuItems]);

  async function loadData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch('/api/my-restaurant', { headers: { Authorization: 'Bearer ' + token } });
      const data = await res.json();
      if (data.success && data.data) {
        setRestaurant(data.data.restaurant);
        setMenuItems(data.data.menuItems || []);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function updateMenuItemField(id: number, field: string, value: any) {
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/restaurants/' + restaurant.id + '/menu/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ [field]: value }),
      });
      const data = await res.json();
      if (data.success) {
        setMenuItems(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
      }
    } catch (e) { console.error(e); }
  }

  async function addMenuItem(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/restaurants/' + restaurant.id + '/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ ...form, price: Number(form.price), imageUrl: menuImageUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setMenuItems(prev => [...prev, data.data]);
        setShowForm(false);
        setForm({ name: '', description: '', price: '', category: '' });
        setMenuImageUrl('');
      }
    } catch (e) { console.error(e); }
  }

  async function toggleMenuItem(id: number, current: boolean) {
    await updateMenuItemField(id, 'isAvailable', !current);
  }

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin h-12 w-12 border-b-2 border-blue-600"></div></div>;

  if (!restaurant) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <p className="text-gray-500 mb-4">Du hast noch kein Restaurant.</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Mein Menü – {restaurant.name}</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
        >
          {showForm ? 'Abbrechen' : '+ Gericht hinzufügen'}
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-4">💡 Tipp: Klicke direkt auf eine Zelle um sie zu bearbeiten. Preis in € (z.B. 8.50).</p>

      {showForm && (
        <form onSubmit={addMenuItem} className="bg-white border rounded-lg p-6 mb-6 space-y-3">
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Name"
            required
            className="w-full border rounded px-3 py-2"
          />
          <input
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Beschreibung"
            className="w-full border rounded px-3 py-2"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              value={form.price}
              onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
              placeholder="Preis (€)"
              required
              className="flex-1 border rounded px-3 py-2"
            />
            <input
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              placeholder="Kategorie"
              className="flex-1 border rounded px-3 py-2"
            />
          </div>
          <ImageUploader label="Gericht-Bild" onUpload={setMenuImageUrl} />
          <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Speichern
          </button>
        </form>
      )}

      {menuItems.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">Noch keine Gerichte im Menü.</p>
          <button onClick={() => setShowForm(true)} className="px-6 py-3 bg-green-600 text-white rounded-lg">
            Erstes Gericht hinzufügen
          </button>
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          <div ref={tableRef} className="w-full" />
        </div>
      )}
    </div>
  );
}
