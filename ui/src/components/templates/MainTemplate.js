import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';
import Header from '../molecules/Header';

const LayoutContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: ${THEME.COLORS.BACKGROUND};
  color: ${THEME.COLORS.TEXT};
`;

const Content = styled.main`
  flex: 1;
  padding: ${props => props.padding || '1.5rem'};
  overflow-y: auto;
  color: ${THEME.COLORS.TEXT};
`;

export const MainTemplate = ({ 
  header,
  children,
  padding,
  contentClassName
}) => {
  return (
    <LayoutContainer>
      {header}
      <Content padding={padding} className={contentClassName}>
        {children}
      </Content>
    </LayoutContainer>
  );
};

export default MainTemplate;
