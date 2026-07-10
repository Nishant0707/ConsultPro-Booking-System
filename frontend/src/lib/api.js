import axios from "axios";

const bookingApi = axios.create({
  baseURL:
    import.meta.env.VITE_BOOKING_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const paymentApi = axios.create({
  baseURL:
    import.meta.env.VITE_PAYMENT_API_URL || "http://localhost:5001/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

bookingApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("consultpro_access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const handleApiError = (error) => {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong";

  return Promise.reject({
    ...error,
    message,
  });
};

bookingApi.interceptors.response.use((response) => response, handleApiError);
paymentApi.interceptors.response.use((response) => response, handleApiError);

export { bookingApi, paymentApi };