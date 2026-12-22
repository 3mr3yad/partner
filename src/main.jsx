import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/icons.css'; // Font Awesome subset, see scripts/build-icons.mjs
import './index.css';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';
import { AppStoreProvider } from './store/AppStore';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <AppStoreProvider>
          <App />
        </AppStoreProvider>
      </I18nProvider>
    </BrowserRouter>
  </React.StrictMode>
);
