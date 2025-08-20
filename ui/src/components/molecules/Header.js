import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';
import Typography from '../atoms/Typography';

const HeaderContainer = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background-color: ${THEME.COLORS.CARD_BG};
  border-bottom: 1px solid ${THEME.COLORS.BORDER};
  box-shadow: ${THEME.SHADOWS.SM};
`;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
`;

const Logo = styled.img`
  height: 40px;
  width: auto;
`;

const ActionContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const Header = ({ logo, title, children }) => {
  return (
    <HeaderContainer>
      <LogoContainer>
        {logo && <Logo src={logo} alt="Logo" />}
        {title && (
          <Typography variant="h5" margin="0 0 0 1rem">
            {title}
          </Typography>
        )}
      </LogoContainer>
      <ActionContainer>
        {children}
      </ActionContainer>
    </HeaderContainer>
  );
};

export default Header;
