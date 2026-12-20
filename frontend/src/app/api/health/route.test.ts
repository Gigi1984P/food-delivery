import { GET } from './route';
import { NextRequest } from 'next/server';

describe('/api/health', () => {
  it('returns ok status', async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.status).toBe('ok');
    expect(data.service).toBe('food-delivery-api');
  });
});
