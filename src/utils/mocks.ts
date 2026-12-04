import { TComments } from '../types/comments';
import { TOffers } from '../types/offers';
import { TOfferDetails } from '../types/offerDetails';
import { random } from 'faker';
import { Action, ThunkDispatch } from '@reduxjs/toolkit';
import { TState } from '../store';
import { createAPI } from '../services/api';


export type AppThunkDispatch = ThunkDispatch<TState, ReturnType<typeof createAPI>, Action>;

export const extractActionsTypes = (actions: Action<string>[]) => actions.map(({ type }) => type);

export const getMockComments = (count = 3): TComments => {
  const result: TComments = [];
  for (let i = 0; i < count; i++) {
    result.push({
      id: random.word(),
      date: random.word(),
      user: {
        name: random.word(),
        avatarUrl: random.word(),
        isPro: random.boolean()
      },
      comment: random.word(),
      rating: random.number(),
    });
  }
  return result;
};

export const getMockOffers = (count = 3): TOffers => {
  const result: TOffers = [];
  for (let i = 0; i < count; i++) {
    result.push({
      id: random.word(),
      title: random.word(),
      type: random.word(),
      price: random.number(),
      previewImage: random.word(),
      city: {
        name: random.word(),
        location: {
          latitude: random.number(),
          longitude: random.number(),
          zoom: random.number()
        }
      },
      location: {
        latitude: random.number(),
        longitude: random.number(),
        zoom: random.number()
      },
      isFavorite: random.boolean(),
      isPremium: random.boolean(),
      rating: random.number()
    });
  }
  return result;
};

export const getMockOfferDetails = (): TOfferDetails => ({
  ...getMockOffers(1)[0],
  description: random.word(),
  bedrooms: random.number(),
  goods: random.arrayElements(['Wi-Fi', 'Washing machine', 'Towels', 'Heating'], 3),
  host: {
    name: random.word(),
    avatarUrl: random.word(),
    isPro: random.boolean(),
  },
  images: random.arrayElements(['sadads', 'isajdi', 'asdja'], 3),
  maxAdults: random.number()
});

