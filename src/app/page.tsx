import { DashboardClient } from '@/components/DashboardClient';
import { getAgroGoods } from '@/lib/data';

export default function HomePage() {
  const goods = getAgroGoods();
  return <DashboardClient initialGoods={goods} />;
}
