import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';

const variants = {
  h1: {
    fontSize: '2.5rem',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  h2: {
    fontSize: '2rem',
    fontWeight: 700,
    lineHeight: 1.3,
  },
  h3: {
    fontSize: '1.5rem',
    fontWeight: 600,
    lineHeight: 1.3,
  },
  h4: {
    fontSize: '1.25rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h5: {
    fontSize: '1rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  subtitle1: {
    fontSize: '1rem',
    fontWeight: 500,
    lineHeight: 1.5,
  },
  subtitle2: {
    fontSize: '0.875rem',
    fontWeight: 500,
    lineHeight: 1.5,
  },
  body1: {
    fontSize: '1rem',
    fontWeight: 400,
    lineHeight: 1.5,
  },
  body2: {
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.5,
  },
  caption: {
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.5,
  },
  overline: {
    fontSize: '0.625rem',
    fontWeight: 400,
    lineHeight: 1.5,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  }
};

const StyledText = styled.span`
  font-family: ${THEME.FONTS.PRIMARY};
  color: ${props => props.color || THEME.COLORS.TEXT};
  font-size: ${props => variants[props.variant].fontSize};
  font-weight: ${props => props.fontWeight || variants[props.variant].fontWeight};
  line-height: ${props => variants[props.variant].lineHeight};
  text-transform: ${props => variants[props.variant].textTransform || 'none'};
  letter-spacing: ${props => variants[props.variant].letterSpacing || 'normal'};
  margin: ${props => props.margin || '0'};
  ${props => props.align && `text-align: ${props.align}`};
`;

export const Typography = ({
  variant = 'body1',
  children,
  component,
  color,
  fontWeight,
  margin,
  align,
  ...rest
}) => {
  // Determine which HTML element to render based on the variant or component prop
  const getComponent = () => {
    if (component) return component;
    
    switch (variant) {
      case 'h1':
        return 'h1';
      case 'h2':
        return 'h2';
      case 'h3':
        return 'h3';
      case 'h4':
        return 'h4';
      case 'h5':
        return 'h5';
      case 'subtitle1':
      case 'subtitle2':
        return 'h6';
      default:
        return 'p';
    }
  };

  return (
    <StyledText
      as={getComponent()}
      variant={variant}
      color={color}
      fontWeight={fontWeight}
      margin={margin}
      align={align}
      {...rest}
    >
      {children}
    </StyledText>
  );
};

export default Typography;
