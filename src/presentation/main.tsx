import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHarbourDependencies, HarbourProvider } from '../bootstrap';
import { AppRouter } from './AppRouter';
import './styles/shell.css';
import './styles/harbour-chrome.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

const registryUrl = import.meta.env.VITE_SERVICE_REGISTRY_PATH?.trim();
const dependencies = createHarbourDependencies(
  registryUrl ? { registryUrl } : {},
);

createRoot(rootElement).render(
  <StrictMode>
    <HarbourProvider dependencies={dependencies}>
      <AppRouter />
    </HarbourProvider>
  </StrictMode>,
);
