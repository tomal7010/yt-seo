import { NextResponse } from 'next/server';
import { getDatabase, type SubscriptionCtaConfigDocument } from '@/lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDatabase();
    const doc = await db
      .collection<SubscriptionCtaConfigDocument>('settings')
      .findOne({}, { projection: { _id: 0, whatsappUrl: 1, telegramUrl: 1 } });

    return NextResponse.json(
      {
        whatsappUrl: doc?.whatsappUrl || '',
        telegramUrl: doc?.telegramUrl || '',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error) {
    console.error('[API /api/settings] Error querying settings:', error);
    return NextResponse.json(
      {
        whatsappUrl: '',
        telegramUrl: '',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
