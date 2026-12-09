import TicketEditView from '@/components/views/TicketEditView';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Edycja zgłoszenia #${id}` };
}

export default async function EditTicketPage({ params }) {
  const { id } = await params;
  return <TicketEditView id={id} />;
}
