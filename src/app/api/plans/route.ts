import { NextResponse } from 'next/server';
import {
  getPlansCollection,
  getSettingsCollection,
  type PlanDocument,
  type SubscriptionCtaConfigDocument,
} from '@/lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const DEFAULT_CTA_CONFIG: Omit<SubscriptionCtaConfigDocument, '_id'> = {
  key: 'subscription_cta',
  buttonText: 'Get Subscription Token',
  badgeText: 'Instant Key Delivery',
  subText: 'Instant Key Delivery',
  modalDescription: 'Choose your preferred payment method to receive your access token',
  cardButtonText: 'Get Subscription / Renew Now',
  whatsappNumber: '+8801303502443',
  whatsappUrl: 'https://wa.me/8801303502443',
  telegramUsername: 'bbt_support',
  telegramUrl: 'https://t.me/bbt_support',
  bkashNumber: '01303502443',
  paymentInstructions:
    'Send Money to the number above and share your TrxID on WhatsApp or Telegram. Your token will be delivered within 5 minutes.',
  ctaLink: 'https://wa.me/8801303502443',
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const DEFAULT_SEED_PLANS: Omit<PlanDocument, '_id'>[] = [
  {
    id: '7-days-trial',
    name: '7 Days Trial',
    badge: 'Quick Starter',
    priceBDT: '৳35',
    priceUSD: '$0.35',
    period: '7 Days Access',
    days: 7,
    order: 1,
    popular: false,
    active: true,
    contactUrl: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%207%20Days%20Trial',
    ctaLink: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%207%20Days%20Trial',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      'Complete VPH & Outlier Viral Radar',
      'Regional & Global Trending Video Search',
      'Channel Average Views & Breakout Analytics',
      'Tag, Keyword & Metadata Extractor',
      'Standard 24/7 Dashboard Web Access',
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '15-days-starter',
    name: '15 Days Starter',
    badge: '⭐ Most Popular',
    priceBDT: '৳70',
    priceUSD: '$0.70',
    period: '15 Days Access',
    days: 15,
    order: 2,
    popular: true,
    active: true,
    contactUrl: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%2015%20Days%20Starter',
    ctaLink: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%2015%20Days%20Starter',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      'All features from the 7-Day Trial Plan',
      'High-Velocity VPH Breakout Alerts',
      'Unlimited Saved Ideas & Bookmarks',
      'Superfast Serverless Verification Lane',
      'Priority Creator Support',
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '30-days-monthly-pro',
    name: '30 Days Monthly Pro',
    badge: '👑 VIP Best Value',
    priceBDT: '৳120',
    priceUSD: '$1.20',
    period: '30 Days Access',
    days: 30,
    order: 3,
    popular: false,
    active: true,
    contactUrl: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%2030%20Days%20Monthly%20Pro',
    ctaLink: 'https://wa.me/8801303502443?text=Hello!%20I%20want%20to%20subscribe%20to%2030%20Days%20Monthly%20Pro',
    telegramUrl: 'https://t.me/bbt_support',
    telegramUsername: 'bbt_support',
    buttonText: 'Get Subscription / Renew Now',
    features: [
      'All premium features from the Starter Plan',
      '30 Days Uninterrupted Unlimited Access',
      '1-on-1 YouTube SEO & Tagging Strategy Advice',
      'Early Beta Access to All Upcoming AI Tools',
      'Direct WhatsApp VIP Priority Support',
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export async function GET() {
  try {
    const plansCollection = await getPlansCollection();
    const plansCount = await plansCollection.countDocuments();

    // Auto-seed default plans if the collection is empty
    if (plansCount === 0) {
      await plansCollection.insertMany(DEFAULT_SEED_PLANS as unknown as PlanDocument[]);
    }

    // Auto-seed or query CTA Settings from MongoDB
    const settingsCollection = await getSettingsCollection();
    let ctaDoc = await settingsCollection.findOne({ key: 'subscription_cta' });
    if (!ctaDoc) {
      const settingsCount = await settingsCollection.countDocuments();
      if (settingsCount === 0) {
        await settingsCollection.insertOne(DEFAULT_CTA_CONFIG as SubscriptionCtaConfigDocument);
      }
      ctaDoc = (await settingsCollection.findOne({ key: 'subscription_cta' })) || (await settingsCollection.findOne({}));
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

    // Query active plans sorted by order or days ascending
    const rawPlans = await plansCollection
      .find({ active: { $ne: false } })
      .sort({ order: 1, days: 1 })
      .toArray();

    const plans = rawPlans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      badge: plan.badge,
      priceBDT: plan.priceBDT,
      priceUSD: plan.priceUSD || '',
      period: plan.period,
      days: plan.days,
      order: plan.order,
      features: Array.isArray(plan.features) ? plan.features : [],
      popular: Boolean(plan.popular),
      active: Boolean(plan.active),
      contactUrl: plan.contactUrl || plan.ctaLink || '',
      ctaLink: plan.ctaLink || plan.contactUrl || '',
      telegramUrl: plan.telegramUrl || ctaConfig.telegramUrl || DEFAULT_CTA_CONFIG.telegramUrl,
      telegramUsername: plan.telegramUsername || ctaConfig.telegramUsername || DEFAULT_CTA_CONFIG.telegramUsername,
      buttonText: plan.buttonText || '',
      createdAt: plan.createdAt ? new Date(plan.createdAt).toISOString() : undefined,
      updatedAt: plan.updatedAt ? new Date(plan.updatedAt).toISOString() : undefined,
    }));

    return NextResponse.json(
      {
        success: true,
        count: plans.length,
        plans,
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
    console.error('[API /api/plans] Error querying plans and settings collection:', error);

    // Resilient fallback: return default plans and CTA so UI is never empty
    const fallbackPlans = DEFAULT_SEED_PLANS.map((plan) => ({
      id: plan.id,
      name: plan.name,
      badge: plan.badge,
      priceBDT: plan.priceBDT,
      priceUSD: plan.priceUSD,
      period: plan.period,
      days: plan.days,
      order: plan.order,
      features: plan.features,
      popular: plan.popular,
      active: plan.active,
      contactUrl: plan.contactUrl,
      ctaLink: plan.ctaLink,
      telegramUrl: plan.telegramUrl || DEFAULT_CTA_CONFIG.telegramUrl,
      telegramUsername: plan.telegramUsername || DEFAULT_CTA_CONFIG.telegramUsername,
      buttonText: plan.buttonText,
      createdAt: plan.createdAt ? new Date(plan.createdAt).toISOString() : undefined,
      updatedAt: plan.updatedAt ? new Date(plan.updatedAt).toISOString() : undefined,
    }));

    return NextResponse.json(
      {
        success: true,
        count: fallbackPlans.length,
        plans: fallbackPlans,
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
