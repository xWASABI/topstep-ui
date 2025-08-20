import React from 'react';
import ReactDOM from 'react-dom/client';
import { createGlobalStyle } from 'styled-components';
import App from './App';
import { THEME } from './constants';

// Global styles
const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: ${THEME.FONTS.PRIMARY};
    background-color: ${THEME.COLORS.BACKGROUND};
    color: ${THEME.COLORS.TEXT};
    line-height: 1.5;
  }

  a {
    color: ${THEME.COLORS.PRIMARY};
    text-decoration: none;
    transition: color 0.2s ease;

    &:hover {
      opacity: 0.8;
    }
  }

  button, input, select, textarea {
    font-family: inherit;
    color: ${THEME.COLORS.TEXT};
  }
  
  /* Scrollbar styling for Webkit browsers */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  ::-webkit-scrollbar-track {
    background: ${THEME.COLORS.DARK};
  }
  
  ::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
  
  /* Firefox scrollbar */
  * {
    scrollbar-width: thin;
    scrollbar-color: #444 ${THEME.COLORS.DARK};
  }
`;

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <GlobalStyle />
    <App />
  </React.StrictMode>
);
