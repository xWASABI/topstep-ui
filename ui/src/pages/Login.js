import React from 'react';
import { Navigate } from 'react-router-dom';
import AuthTemplate from '../components/templates/AuthTemplate';
import LoginOrganism from '../components/organisms/LoginOrganism';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../constants';

const Login = () => {
  const { isAuthenticated, loginWithApiKey, loading, error } = useAuth();

  // Redirect to dashboard if already logged in
  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const handleLogin = (username, apiKey) => {
    loginWithApiKey(username, apiKey);
  };

  return (
    <AuthTemplate>
      <LoginOrganism 
        onSubmit={handleLogin} 
        loading={loading} 
        error={error} 
      />
    </AuthTemplate>
  );
};

export default Login;
