import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
// Bundled comic display font (Bangers, SIL OFL 1.1): same look on every device, offline too.
import '@fontsource/bangers/latin.css';
import './ui/styles.css';
import { requestPersistentStorage } from './ui/persist';

// Ask the browser not to evict our data (history, pictures) under storage pressure.
void requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
