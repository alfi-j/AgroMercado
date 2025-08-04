
import { getSchedule } from '@/lib/data';
import { ScheduleClient } from '@/components/ScheduleClient';
import { notFound } from 'next/navigation';

export default function SchedulePage() {
  const schedule = getSchedule();

  if (!schedule) {
    notFound();
  }
  
  return <ScheduleClient schedule={schedule} />;
}
