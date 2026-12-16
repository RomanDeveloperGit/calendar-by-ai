import { StrictMode } from 'react';
import { RouterProvider } from 'react-router';
import { createRoot } from 'react-dom/client';

import { attachReduxDevTools } from '@effector/redux-devtools-adapter';

import { router } from './router';
import { App } from './ui';

import './styles/tokens.css';
import './styles/global.css';

export const initApp = () => {
  if (import.meta.env.DEV && '__REDUX_DEVTOOLS_EXTENSION__' in globalThis) {
    attachReduxDevTools({
      name: 'frontend-react-template',
      trace: true,
    });
  }

  const root = createRoot(document.getElementById('root')!);

  root.render(
    <StrictMode>
      <App>
        <RouterProvider router={router} />
      </App>
    </StrictMode>,
  );
};
