import { getAgroGoods } from '@/lib/data';
import { DashboardClient } from '@/components/DashboardClient';

export default function HomePage() {
  const goods = getAgroGoods();
  return <DashboardClient initialGoods={goods} />;
}
