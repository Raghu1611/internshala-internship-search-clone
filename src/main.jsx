import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Global design tokens and resets first, then component-scoped styles
import './styles/global.css';
import './styles/TopNav.css';
import './styles/SearchBar.css';
import './styles/FilterDropdown.css';
import './styles/FiltersPanel.css';
import './styles/InternshipCard.css';
import './styles/ActiveFilters.css';
import './styles/EmptyState.css';
import './styles/SearchPage.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
