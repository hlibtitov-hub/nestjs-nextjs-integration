import axios, { AxiosError } from "axios";

export const expressApi = axios.create({
  baseURL: process.env.EXPRESS_API_URL ?? "http://localhost:3010/api",
});

export const nestApi = axios.create({
  baseURL: process.env.NESTJS_API_URL ?? "http://localhost:4000",
});

export function getErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as { message?: string; error?: string } | undefined;
    return data?.message ?? data?.error ?? err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}

export function getErrorStatus(err: unknown): number {
  if (err instanceof AxiosError && err.response?.status) {
    return err.response.status;
  }
  return 500;
}
