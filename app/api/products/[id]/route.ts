import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/app/lib/mongoose';
import { getSessionUser } from '@/app/lib/utils/auth';
import { ProductModel } from '@iam/db';
import '@iam/db';
import { isValidObjectId } from '@iam/shared-types';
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

export const GET = withRateLimit(RATE_LIMITS.READ, async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  try {
    await connectToDatabase();
    const doc = await ProductModel.findById(id).populate(populateOptions).lean();
    if (!doc) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json({ product: serializeProduct(doc as any) });
  } catch (err) {
    console.error('[GET /api/products/:id]', err);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
})

export const PATCH = withRateLimit(RATE_LIMITS.MUTATION, async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    const existing = await ProductModel.findById(id).lean() as any;
    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    if (existing.vendor.toString() !== user.id && user.role !== 'admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const updates: Record<string, unknown> = {};
    if (body.title    !== undefined) updates.title    = body.title;
    if (body.price    !== undefined) updates.price    = body.price;
    if (body.blurb    !== undefined) updates.blurb    = body.blurb;
    if (body.desc     !== undefined) updates.desc     = body.desc;
    if (body.category !== undefined) updates.category = body.category;
    if (body.imageId  !== undefined) updates.image    = body.imageId;

    const doc = await ProductModel
      .findByIdAndUpdate(id, { $set: updates }, { new: true })
      .populate(populateOptions);
    if (!doc) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json({ product: serializeProduct(doc as any) });
  } catch (err) {
    console.error('[PATCH /api/products/:id]', err);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
})

export const DELETE = withRateLimit(RATE_LIMITS.DESTRUCTIVE, async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    const existing = await ProductModel.findById(id).lean() as any;
    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    if (existing.vendor.toString() !== user.id && user.role !== 'admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await ProductModel.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/products/:id]', err);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
})
