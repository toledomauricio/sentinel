import { ErrorBoundary } from './components/ErrorBoundary';
import { Dashboard } from './components/sentinel/Dashboard';

export default function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
