import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Logowanie' };

export default function LoginPage() {
  return (
    <div className="row justify-content-center py-md-5">
      <div className="col-sm-9 col-md-7 col-lg-5 col-xl-4">
        <div className="text-center mb-4">
          <i className="bi bi-life-preserver display-5 text-primary" aria-hidden="true" />
          <h1 className="h3 mt-2">Zaloguj się</h1>
          <p className="text-secondary">Panel zgłoszeń serwisowych działu IT</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
