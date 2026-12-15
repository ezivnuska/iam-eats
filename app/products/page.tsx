import { redirect } from 'next/navigation';
import { requireAuth } from '@/app/lib/utils/auth';
import { connectToDatabase } from '@/app/lib/mongoose';
import { ProductModel } from '@iam/db';
import VendorProducts from '@/app/ui/shop/vendor-products';
import type { ApiProduct } from '@iam/shared-types';

export const dynamic = 'force-dynamic';

async function getVendorProducts(vendorId: string): Promise<ApiProduct[]> {
  await connectToDatabase();
  const docs = await ProductModel.find({ vendor: vendorId })
    .populate({ path: 'vendor', select: '_id username' })
    .populate({ path: 'image',  select: '_id variants' })
    .sort({ createdAt: -1 })
    .lean() as any[];

  return docs.map(p => ({
    id:       p._id.toString(),
    vendor:   { id: p.vendor._id.toString(), username: p.vendor.username },
    title:    p.title,
    blurb:    p.blurb,
    desc:     p.desc,
    price:    p.price,
    category: p.category,
    image:    p.image ? { id: p.image._id.toString(), variants: p.image.variants ?? [] } : null,
    createdAt: p.createdAt?.toISOString() ?? '',
    updatedAt: p.updatedAt?.toISOString() ?? '',
  }));
}

export default async function ProductsPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect(process.env.NEXT_PUBLIC_MAIN_APP_URL
      ? `${process.env.NEXT_PUBLIC_MAIN_APP_URL}/signin?callbackUrl=/eats/products`
      : '/');
  }

  const { id, role } = session!;
  if (role !== 'vendor' && role !== 'admin') redirect('/');

  const products = await getVendorProducts(id);

  return (
    <div className='flex flex-col'>
      <div className='px-4 py-3 border-b border-gray-800'>
        <h1 className='text-white text-lg font-semibold'>My Products</h1>
        <p className='text-gray-400 text-sm'>Manage your listings</p>
      </div>
      <VendorProducts initialProducts={products} />
    </div>
  );
}
