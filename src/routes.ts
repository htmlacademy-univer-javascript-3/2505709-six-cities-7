import { generatePath } from 'react-router-dom';

export const ROUTES = {
  mainPage: '/',
  login: '/login',
  favorites: '/favorites',
  offer: '/offer/:id',
  notFound: '*'
};

export const getOfferPath = (id: string) => generatePath(ROUTES.offer, { id: encodeURIComponent(id) });
