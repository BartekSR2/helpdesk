import TicketDetailsView from '@/components/views/TicketDetailsView';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Zgłoszenie #${id}` };
}

export default async function TicketPage({ params }) {
  const { id } = await params;
  return <TicketDetailsView id={id} />;
}
