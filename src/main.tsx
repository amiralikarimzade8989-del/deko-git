import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/vazirmatn';
import './i18n';
import './design/styles.css';
import './design/learning.css';
import './design/live-tour.css';
import { App } from './App';

document.documentElement.dataset.theme = localStorage.getItem('deko-theme') ?? 'system';
createRoot(document.getElementById('root')!).render(<App />);
