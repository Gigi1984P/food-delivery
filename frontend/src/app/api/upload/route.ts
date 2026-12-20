export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';

// Platzhalter für Bild-Upload
// In Produktion: S3, Cloudflare R2, oder Vercel Blob
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ success: false, error: 'Keine Datei' }, { status: 400 });
    }
    // TODO: Upload zu S3/R2/Blob
    const url = `https://placehold.co/400x300?text=${encodeURIComponent(file.name)}`;
    return NextResponse.json({ success: true, data: { url } });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Upload fehlgeschlagen' }, { status: 500 });
  }
}
