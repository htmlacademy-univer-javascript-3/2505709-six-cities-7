import axios, { AxiosInstance } from 'axios';
import { APIRoute } from '../const';
import { getToken } from './token';

declare module 'axios' {
  interface AxiosRequestConfig {
    errorNotification?: 'silent' | 'ignore-404';
  }
}


const BACKEND_URL = 'https://14.design.htmlacademy.pro/six-cities';
const REQUEST_TIMEOUT = 5000;

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<unknown>(error)) {
    const body = error.response?.data;
    if (typeof body === 'object' && body !== null && 'message' in body &&
        typeof body.message === 'string' && body.message.trim()) {
      return body.message;
    }
    if (!error.response) {
      return 'Could not reach the server. Check your connection and try again.';
    }
  }

  return 'The request could not be completed. Please try again.';
}

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use(
    (config) => {
      const token = getToken();

      if (token && config.headers) {
        config.headers['x-token'] = token;
      }
      return config;
    },
  );

  return api;
};

export function attachErrorNotification(api: AxiosInstance, notifyError: (message: string) => void) {
  api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (!axios.isCancel(error)) {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        const config = axios.isAxiosError(error) ? error.config : undefined;
        const isGuestCheck = status === 401 && config?.method === 'get' && config.url === APIRoute.Login;
        const isSilent = config?.errorNotification === 'silent' ||
          (status === 404 && config?.errorNotification === 'ignore-404');

        if (!isGuestCheck && !isSilent) {
          notifyError(getApiErrorMessage(error));
        }
      }

      throw error;
    }
  );
}
