import { Suspense } from 'react';
import TicketsView from '@/components/views/TicketsView';
import { LoadingSpinner } from '@/components/Feedback';

export const metadata = { title: 'Zgłoszenia' };

export default function TicketsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TicketsView />
    </Suspense>
  );
}
