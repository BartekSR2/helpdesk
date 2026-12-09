import TicketForm from '@/components/TicketForm';
import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Nowe zgłoszenie' };

export default function NewTicketPage() {
  return (
    <>
      <PageHeader
        title="Nowe zgłoszenie"
        subtitle="Opisz problem – dział IT zajmie się nim najszybciej, jak to możliwe."
        breadcrumbs={[{ label: 'Pulpit', href: '/' }, { label: 'Zgłoszenia', href: '/zgloszenia' }, { label: 'Nowe' }]}
      />
      <div className="row justify-content-center">
        <div className="col-lg-9 col-xl-8">
          <TicketForm mode="create" />
        </div>
      </div>
    </>
  );
}
