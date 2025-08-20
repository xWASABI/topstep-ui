# Topstep Trading Platform

A React-based frontend for the Topstep Trading Platform, built using atomic design principles for better maintainability and a clean UI.

## Project Structure

```
src/
├── components/         # Components following atomic design
│   ├── atoms/          # Basic building blocks (buttons, inputs, etc.)
│   ├── molecules/      # Combinations of atoms (forms, header, etc.)
│   ├── organisms/      # Combinations of molecules (login form, tables, etc.)
│   └── templates/      # Page layouts
├── constants/          # Global constants and configuration
├── context/           # React context providers
├── hooks/             # Custom React hooks
├── pages/             # Full pages
├── services/          # API and other services
├── styles/            # Global styles
└── utils/             # Utility functions
```

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
cd ui
npm install
```

### Running the App

```bash
npm start
```

This will start the development server at http://localhost:3000

### Building for Production

```bash
npm run build
```

## Features

- Authentication with API key
- Dashboard for account overview
- Trading functionalities (contracts, orders, positions, etc.)
- Responsive design for all devices
- Clean and minimal UI

## Technologies Used

- React.js
- React Router for navigation
- Styled Components for styling
- Axios for API requests
- Context API for state management
