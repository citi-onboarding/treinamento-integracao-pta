import axios from "axios";

// Instância única do axios. baseURL é só a origem da API (VITE_API_URL); o caminho
// completo é montado em cada função (ex.: "api/v1/books"). Timeout de 10 s.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10_000,
});
