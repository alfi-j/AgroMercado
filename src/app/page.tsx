import { MarketplaceClient } from '@/components/MarketplaceClient';
import { getProducts } from '@/lib/data';

export default function HomePage() {
  const products = getProducts();
  return <MarketplaceClient initialProducts={products} />;
}
