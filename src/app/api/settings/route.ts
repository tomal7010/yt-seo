import { NextResponse } from 'next/server';
import { getSettingsCollection, type SubscriptionCtaConfigDocument } from '@/lib/mongodb';
import { DEFAULT_CTA_CONFIG } from '@/app/api/plans/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settingsCollection = await getSettingsCollection();
    let ctaDoc = await settingsCollection.findOne({ key: 'subscription_cta' });

    if (!ctaDoc) {
      const settingsCount = await settingsCollection.countDocuments();
      if (settingsCount === 0) {
        await settingsCollection.insertOne(DEFAULT_CTA_CONFIG as SubscriptionCtaConfigDocument);
      }
      ctaDoc =
        (await settingsCollection.findOne({ key: 'subscription_cta' })) ||
        (await settingsCollection.findOne({}));
    }

    const ctaConfig = {
      buttonText: ctaDoc?.buttonText || DEFAULT_CTA_CONFIG.buttonText,
      badgeText: ctaDoc?.badgeText || DEFAULT_CTA_CONFIG.badgeText,
      subText: ctaDoc?.subText || DEFAULT_CTA_CONFIG.subText,
      ctaLink: ctaDoc?.ctaLink || DEFAULT_CTA_CONFIG.ctaLink,
      whatsappNumber: ctaDoc?.whatsappNumber || DEFAULT_CTA_CONFIG.whatsappNumber,
      whatsappUrl: ctaDoc?.whatsappUrl || DEFAULT_CTA_CONFIG.whatsappUrl,
      telegramUsername: ctaDoc?.telegramUsername || DEFAULT_CTA_CONFIG.telegramUsername,
      telegramUrl: ctaDoc?.telegramUrl || DEFAULT_CTA_CONFIG.telegramUrl,
      bkashNumber: ctaDoc?.bkashNumber || DEFAULT_CTA_CONFIG.bkashNumber,
      paymentInstructions: ctaDoc?.paymentInstructions || DEFAULT_CTA_CONFIG.paymentInstructions,
      modalDescription: ctaDoc?.modalDescription || DEFAULT_CTA_CONFIG.modalDescription,
      cardButtonText: ctaDoc?.cardButtonText || DEFAULT_CTA_CONFIG.cardButtonText,
    };

    return NextResponse.json(
      {
        success: true,
        ctaConfig,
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
        success: true,
        ctaConfig: DEFAULT_CTA_CONFIG,
        fallback: true,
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
