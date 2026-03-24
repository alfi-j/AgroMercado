import { CalendarClient } from '@/components/CalendarClient';
import { getSchedule } from '@/lib/data';

export default function CalendarPage() {
  const schedule = getSchedule();
  return <CalendarClient initialSchedule={schedule} />;
}
