import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';

const Container = styled.div`
  width: 100%;
  padding: ${props => props.padding || '1rem'};
  border-radius: ${props => props.borderRadius || THEME.BORDER_RADIUS.DEFAULT};
  background-color: ${props => props.bgColor || THEME.COLORS.CARD_BG};
  box-shadow: ${props => props.shadow || THEME.SHADOWS.MD};
  border: ${props => props.border || `1px solid ${THEME.COLORS.BORDER}`};
  margin: ${props => props.margin || '0'};
`;

export const Card = ({ children, ...rest }) => {
  return <Container {...rest}>{children}</Container>;
};

export default Card;
