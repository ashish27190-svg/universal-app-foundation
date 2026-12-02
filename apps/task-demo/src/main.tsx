import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@uaf/ui/styles.css';
import './styles.css';
import { App } from './App';
import { environment } from './manifest';

if (environment.VITE_UAF_ENVIRONMENT !== 'development') throw new Error('Task Desk is a local demonstration only.');
const root = document.getElementById('root');
if (!root) throw new Error('Missing application root.');
createRoot(root).render(<StrictMode><App /></StrictMode>);
