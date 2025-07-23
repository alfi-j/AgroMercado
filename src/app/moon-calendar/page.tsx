import { MoonCalendarClient } from '@/components/MoonCalendarClient';
import { getSchedule } from '@/lib/data';

export default function MoonCalendarPage() {
  const schedule = getSchedule();
  return <MoonCalendarClient initialSchedule={schedule} />;
}
