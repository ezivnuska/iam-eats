import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/app/lib/mongoose';
import { ProductModel } from '@iam/db';
import '@iam/db';
import type { ApiProduct } from '@iam/shared-types';
import { withRateLimit, RATE_LIMITS } from '@/app/lib/api/rate-limiter';

function serializeProduct(p: any): ApiProduct {
  return {
    id:       (p._id ?? p.id)?.toString(),
    vendor:   p.vendor
      ? { id: (p.vendor._id ?? p.vendor.id ?? p.vendor)?.toString(), username: p.vendor.username ?? '' }
      : { id: '', username: '' },
    title:    p.title,
    blurb:    p.blurb,
    desc:     p.desc,
    price:    p.price,
    category: p.category,
    image:    p.image
      ? { id: (p.image._id ?? p.image)?.toString(), variants: p.image.variants ?? [] }
      : null,
    createdAt: p.createdAt?.toISOString?.() ?? p.createdAt,
    updatedAt: p.updatedAt?.toISOString?.() ?? p.updatedAt,
  };
}

const populateOptions = [
  { path: 'vendor', select: '_id username' },
  { path: 'image',  select: '_id variants' },
];

export const GET = withRateLimit(RATE_LIMITS.READ, async (_req) => {
  try {
    await connectToDatabase();
    const docs = await ProductModel.find({}).limit(200).populate(populateOptions).lean();
    return NextResponse.json({ products: (docs as any[]).map(serializeProduct) });
  } catch (err) {
    console.error('[GET /api/products]', err);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
})
