import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppDispatch, TState } from '.';
import axios, { AxiosInstance } from 'axios';
import { TOffer, TOffers } from '../types/offers';
import { APIRoute, AuthorizationStatus, NameSpace, RequestStatus, TIMEOUT_SHOW_ERROR } from '../const';
import { setError } from './app-error/app-error';
import { AuthData } from '../types/auth-data';
import { UserData } from '../types/user-data';
import { dropToken, saveToken } from '../services/token';
import type { OfferLoadError, TOfferDetails } from '../types/offer-details';
import { TComment, TCommentFormData } from '../types/comments';
import { TFavoriteData } from '../types/favorite-data';
import { getApiErrorMessage } from '../services/api';


export const fetchOffers = createAsyncThunk<TOffers, undefined, {
  dispatch: AppDispatch;
  state: TState;
  extra: AxiosInstance;
}>(
  'data/fetchOffers',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<TOffers>(APIRoute.Offers);
    return data;
  },
);

export const fetchFavoriteOffers = createAsyncThunk<TOffers, undefined, {
  dispatch: AppDispatch;
  state: TState;
  extra: AxiosInstance;
}>(
  'data/fetchFavoriteOffers',
  async (_arg, { extra: api, signal }) => {
    const { data } = await api.get<TOffers>(APIRoute.Favorite, { signal });
    return data;
  },
  {
    condition: (_arg, { getState }) => {
      const state = getState();
      return state[NameSpace.UserData].authorizationStatus === AuthorizationStatus.Auth &&
        state[NameSpace.FavoriteOffersData].favoriteOffersStatus !== RequestStatus.Loading;
    },
  },
);

export const changeOfferFavoriteStatus = createAsyncThunk<
  TOffer,
  TFavoriteData,
  {
    dispatch: AppDispatch;
    state: TState;
    extra: AxiosInstance;
  }
>(
  'data/changeOffersFavoriteStatus',
  async ({ id, status }, { extra: api }) => {
    const { data } = await api.post<TOffer>(
      `${APIRoute.Favorite}/${id}/${status}`
    );
    return data;
  },
  {
    condition: ({ id }, { getState }) => {
      const state = getState();
      return state[NameSpace.UserData].authorizationStatus === AuthorizationStatus.Auth &&
        !Object.prototype.hasOwnProperty.call(state[NameSpace.FavoriteOffersData].pendingChanges, id);
    },
  },
);

export const fetchOfferDetails = createAsyncThunk<
  TOfferDetails,
  string,
  {
    extra: AxiosInstance;
    rejectValue: OfferLoadError;
  }
>(
  'offer/fetchOfferDetails',
  async (id, { extra: api, signal, rejectWithValue }) => {
    try {
      const { data } = await api.get<TOfferDetails>(
        `${APIRoute.Offers}/${id}`, { signal, errorNotification: 'silent' }
      );
      return data;
    } catch (error) {
      return rejectWithValue({
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
        message: getApiErrorMessage(error),
      });
    }
  }
);

export const fetchNearbyOffers = createAsyncThunk<
  TOffers,
  string,
  {
    extra: AxiosInstance;
  }
>(
  'offer/fetchNearbyOffers',
  async (id, { extra: api, signal }) => {
    const { data } = await api.get<TOffers>(
      `${APIRoute.Offers}/${id}/nearby`, { signal, errorNotification: 'ignore-404' }
    );

    return data.slice(0, 3);
  }
);

export const fetchComments = createAsyncThunk<
  TComment[],
  string,
  {
    extra: AxiosInstance;
  }
>(
  'offer/fetchComments',
  async (id, { extra: api, signal }) => {
    const { data } = await api.get<TComment[]>(
      `${APIRoute.Comments}/${id}`, { signal, errorNotification: 'ignore-404' }
    );

    return data;
  }
);

type TSendCommentParams = TCommentFormData & {
  id: string;
};
export const sendComment = createAsyncThunk<
  TComment,
  TSendCommentParams,
  {
    extra: AxiosInstance;
  }
>(
  'offer/sendComment',
  async ({ id, comment, rating }, { extra: api }) => {
    const { data } = await api.post<TComment>(
      `${APIRoute.Comments}/${id}`,
      {
        comment,
        rating,
      }
    );

    return data;
  }
);

export const checkAuthAction = createAsyncThunk<
  string,
  undefined,
  {
    dispatch: AppDispatch;
    state: TState;
    extra: AxiosInstance;
    rejectValue: number;
  }
>(
  'user/checkAuth',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data: { email } } = await api.get<UserData>(APIRoute.Login);
      return email;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return rejectWithValue(401);
      }

      throw error;
    }
  },
  {
    condition: (_arg, { getState }) => {
      const { authorizationStatus, checkAuthStatus } = getState()[NameSpace.UserData];
      return authorizationStatus === AuthorizationStatus.Unknown && checkAuthStatus !== RequestStatus.Loading;
    },
  },
);

export const loginAction = createAsyncThunk<string, AuthData, {
  dispatch: AppDispatch;
  state: TState;
  extra: AxiosInstance;
}
>(
  'user/login',
  async ({ email, password }, { extra: api }) => {
    const { data: { token } } = await api.post<UserData>(APIRoute.Login, { email, password });
    saveToken(token);
    return email;
  },
);

export const logoutAction = createAsyncThunk<void, undefined, {
  dispatch: AppDispatch;
  state: TState;
  extra: AxiosInstance;
}
>(
  'user/logout',
  async (_arg, { extra: api }) => {
    await api.delete(APIRoute.Logout);
    dropToken();
  },
);

export const clearErrorAction = createAsyncThunk<
  void,
  undefined,
  {
    dispatch: AppDispatch;
  }
>(
  'app/clearError',
  (_arg, { dispatch, signal }) => {
    const timeout = setTimeout(() => {
      dispatch(setError(null));
    }, TIMEOUT_SHOW_ERROR);
    signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
  },
);


