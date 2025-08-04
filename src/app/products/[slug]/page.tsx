
import { getAgroGoodById, getAgroGoods } from '@/lib/data';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const good = getAgroGoodById(params.slug);
  if (!good) {
    return {
      title: 'Product Not Found'
    }
  }
  return {
    title: `${good.name} Price Trends | AgroMarket`,
    description: `View detailed market data and price trends for ${good.name}.`,
  }
}

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const good = getAgroGoodById(params.slug);

  if (!good) {
    notFound();
  }

  return <ProductDetailClient good={good} />;
}

export async function generateStaticParams() {
    const goods = getAgroGoods();
    return goods.map((good) => ({
        slug: good.id,
    }));
}
