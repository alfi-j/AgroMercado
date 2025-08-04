import { MarketplaceClient } from '@/components/MarketplaceClient';
import { getProducts } from '@/lib/data';

export default function MarketplacePage() {
  const products = getProducts();
  return <MarketplaceClient initialProducts={products} />;
}
