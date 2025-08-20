import React from 'react';
import styled from 'styled-components';
import Card from '../atoms/Card';
import Typography from '../atoms/Typography';
import LoginForm from '../molecules/LoginForm';
import { THEME } from '../../constants';

const LoginCardContainer = styled.div`
  width: 100%;
  max-width: 400px;
`;

const LoginCard = styled(Card)`
  padding: 2rem;
`;

const LogoContainer = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
`;

const Logo = styled.img`
  height: 60px;
  width: auto;
`;

const Title = styled(Typography)`
  text-align: center;
  margin-bottom: 1.5rem;
`;

const ErrorMessage = styled.div`
  background-color: ${THEME.COLORS.DANGER}20;
  color: ${THEME.COLORS.DANGER};
  padding: 0.75rem;
  border-radius: ${THEME.BORDER_RADIUS.DEFAULT};
  margin-bottom: 1rem;
  font-size: 0.875rem;
`;

export const LoginOrganism = ({ 
  logo, 
  title = "Login to Topstep", 
  onSubmit, 
  loading, 
  error 
}) => {
  return (
    <LoginCardContainer>
      <LoginCard shadow={THEME.SHADOWS.MD}>
        {logo && (
          <LogoContainer>
            <Logo src={logo} alt="Logo" />
          </LogoContainer>
        )}
        
        <Title variant="h4">{title}</Title>
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        
        <LoginForm onSubmit={onSubmit} loading={loading} />
      </LoginCard>
    </LoginCardContainer>
  );
};

export default LoginOrganism;
