import { authRuntime } from "./auth-runtime.js";

const AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/logout-all",
  "/users/register",
  "/users/verify-email",
];

let refreshPromise = null;

const isAuthEndpoint = (url = "") => {
  const normalizedUrl = url.split("?")[0];

  return AUTH_ENDPOINTS.some((endpoint) => normalizedUrl.endsWith(endpoint));
};

const setAuthorizationHeader = (config, token) => {
  config.headers = config.headers ?? {};

  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }
};

const registerApiInterceptors = (apiClient) => {
  apiClient.interceptors.request.use(
    (config) => {
      config.headers = config.headers ?? {};

      if (typeof config.headers.set === "function") {
        config.headers.set("Accept", "application/json");
      } else {
        config.headers.Accept = "application/json";
      }

      if (typeof FormData !== "undefined" && config.data instanceof FormData) {
        if (typeof config.headers.delete === "function") {
          config.headers.delete("Content-Type");
        } else {
          delete config.headers["Content-Type"];
          delete config.headers["content-type"];
        }
      } else if (typeof config.headers.set === "function") {
        config.headers.set("Content-Type", "application/json");
      } else {
        config.headers["Content-Type"] = "application/json";
      }

      if (!config.skipAuth) {
        const accessToken = authRuntime.getAccessToken();

        if (accessToken) {
          setAuthorizationHeader(config, accessToken);
        }
      }

      return config;
    },

    (error) => Promise.reject(error),
  );

  apiClient.interceptors.response.use(
    (response) => response,

    async (error) => {
      const originalRequest = error.config;

      if (!originalRequest) {
        return Promise.reject(error);
      }

      if (
        error.response?.status !== 401 ||
        originalRequest._retry ||
        originalRequest.skipAuthRefresh ||
        isAuthEndpoint(originalRequest.url)
      ) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = apiClient
            .post(
              "/auth/refresh",
              {},
              {
                skipAuth: true,
                skipAuthRefresh: true,
              },
            )
            .then((response) => {
              const accessToken = response.data?.data?.accessToken;

              if (!accessToken) {
                throw new Error(
                  "Refresh response did not contain an access token.",
                );
              }

              authRuntime.setAccessToken(accessToken);

              return accessToken;
            })
            .catch((refreshError) => {
              authRuntime.clearSession();

              throw refreshError;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken = await refreshPromise;

        setAuthorizationHeader(originalRequest, newAccessToken);

        return apiClient(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    },
  );
};

export default registerApiInterceptors;
