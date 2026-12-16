import { Link } from 'react-router';

import { ROUTES } from '@/shared/router';

export const NotFoundPage = () => {
  return (
    <main>
      <h1>Page not found</h1>
      <p>The address may be outdated or mistyped.</p>
      <Link to={ROUTES.calendar}>Go to calendar</Link>
    </main>
  );
};
