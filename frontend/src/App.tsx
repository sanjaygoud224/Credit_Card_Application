import { AuthProvider } from './app/AuthContext';
import { CurrencyProvider } from './app/CurrencyContext';
import { ToastProvider } from './app/ToastContext';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <CurrencyProvider>
      <ToastProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ToastProvider>
    </CurrencyProvider>
  );
}

export default App;
