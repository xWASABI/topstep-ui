import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: ${THEME.COLORS.BACKGROUND};
  padding: 1.5rem;
`;

export const AuthTemplate = ({ children }) => {
  return <Container>{children}</Container>;
};

export default AuthTemplate;
