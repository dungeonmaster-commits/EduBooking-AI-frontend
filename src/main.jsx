import React       from 'react';
import ReactDOM    from 'react-dom/client';
import { RouterProvider }   from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { router }  from './router';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry:              1,
      staleTime:          5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1E1E2E',
            color:      '#F1F5F9',
            border:     '1px solid #2A2A3A',
            borderRadius: '12px',
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#1E1E2E' } },
          error:   { iconTheme: { primary: '#F43F5E', secondary: '#1E1E2E' } },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);