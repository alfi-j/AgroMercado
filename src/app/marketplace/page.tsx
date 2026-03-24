import { MarketplaceClient } from '@/components/MarketplaceClient';
import { getProducts, getAgroGoods } from '@/lib/data';

export default function MarketplacePage() {
  const products = getProducts();
  const goods = getAgroGoods();
  return <MarketplaceClient initialProducts={products} initialGoods={goods} />;
}
