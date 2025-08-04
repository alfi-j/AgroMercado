import { MyListingsClient } from '@/components/MyListingsClient';
import { getProducts } from '@/lib/data';

export default function MyListingsPage() {
  const products = getProducts();
  return <MyListingsClient initialProducts={products} />;
}
