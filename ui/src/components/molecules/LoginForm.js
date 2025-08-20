import React, { useState } from 'react';
import styled from 'styled-components';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import { THEME } from '../../constants';

const FormContainer = styled.form`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const ButtonContainer = styled.div`
  margin-top: 1.5rem;
  display: flex;
  flex-direction: ${props => props.inline ? 'row' : 'column'};
  gap: 0.75rem;
  
  @media (max-width: ${THEME.BREAKPOINTS.SM}) {
    flex-direction: column;
  }
`;

export const LoginForm = ({ onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    userName: '',
    apiKey: ''
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.userName.trim()) {
      newErrors.userName = 'Username is required';
    }
    
    if (!formData.apiKey.trim()) {
      newErrors.apiKey = 'API Key is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validate()) {
      onSubmit(formData.userName, formData.apiKey);
    }
  };

  return (
    <FormContainer onSubmit={handleSubmit}>
      <Input
        name="userName"
        label="Username"
        value={formData.userName}
        onChange={handleChange}
        error={errors.userName}
        placeholder="Enter your username"
        fullWidth
        required
      />
      
      <Input
        name="apiKey"
        label="API Key"
        type="password"
        value={formData.apiKey}
        onChange={handleChange}
        error={errors.apiKey}
        placeholder="Enter your API key"
        fullWidth
        required
      />
      
      <ButtonContainer>
        <Button 
          type="submit" 
          fullWidth 
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </ButtonContainer>
    </FormContainer>
  );
};

export default LoginForm;
