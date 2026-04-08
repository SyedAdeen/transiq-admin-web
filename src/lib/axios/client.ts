"use client";

import axios from "axios";

import {
  attachRequestInterceptor,
  attachResponseErrorInterceptor,
} from "@/lib/axios/interceptors";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(attachRequestInterceptor());
apiClient.interceptors.response.use((response) => response, attachResponseErrorInterceptor);
