import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { BooksPanel } from "./features/books/components/books-panel";
import "./styles.css";

// retry: false mostra o erro na hora, em vez de esperar as tentativas automáticas.
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <main>
        <h1>Livros</h1>
        <BooksPanel />
      </main>
    </QueryClientProvider>
  </StrictMode>,
);
