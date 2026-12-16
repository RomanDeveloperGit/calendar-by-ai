import ky from 'ky';

/** Клиент для запросов без авторизации. Авторизованный клиент появится отдельно. */
export const unauthorizedClient = ky.create({
  retry: 2,
});
