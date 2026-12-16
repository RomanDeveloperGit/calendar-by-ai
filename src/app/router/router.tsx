import { createBrowserRouter } from 'react-router';

import { CalendarPage } from '@/pages/calendar-page';
import { DayPage } from '@/pages/day-page';
import { NotFoundPage } from '@/pages/not-found-page';

import { parseDateKey } from '@/shared/lib';
import { DAY_ROUTE_PATTERN, ROUTES } from '@/shared/router';

export const router = createBrowserRouter(
  [
    {
      path: ROUTES.home,
      element: <CalendarPage />,
    },
    {
      path: DAY_ROUTE_PATTERN,
      element: <DayPage />,
      loader: ({ params }) => {
        if (!params.date || parseDateKey(params.date) === null) {
          throw new Response('Not Found', { status: 404 });
        }

        return null;
      },
      errorElement: <NotFoundPage />,
    },
    {
      path: '*',
      element: <NotFoundPage />,
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
