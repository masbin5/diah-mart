import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '../../lib/auth';
import { redis } from '../../lib/db';
import { commitFile } from '../../lib/github';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    const [overrides, custom] = await Promise.all([
      redis.get('overrides'),
      redis.get('custom'),
    ]);
    const json = JSON.stringify({ overrides: overrides ?? {}, custom: custom ?? [] }, null, 2) + '\n';
    const r = await commitFile(
      'app/saved-products.json',
      json,
      'Update produk dari admin [skip ci]'
    );
    return NextResponse.json(r, { status: r.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Gagal membaca database' }, { status: 500 });
  }
}