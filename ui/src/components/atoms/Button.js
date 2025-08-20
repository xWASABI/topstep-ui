import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';

/**
 * Button component with variants
 */
const StyledButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: ${THEME.FONTS.PRIMARY};
  font-weight: 500;
  border: none;
  border-radius: ${THEME.BORDER_RADIUS.DEFAULT};
  cursor: pointer;
  transition: ${THEME.TRANSITIONS.DEFAULT};
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
  min-width: 5rem;
  height: 36px; /* Consistent height for alignment */
  
  /* Variants */
  background-color: ${props => {
    if (props.variant === 'secondary') return THEME.COLORS.SECONDARY;
    if (props.variant === 'outline') return 'transparent';
    if (props.variant === 'danger') return THEME.COLORS.DANGER;
    if (props.variant === 'success') return THEME.COLORS.SUCCESS;
    return THEME.COLORS.PRIMARY;
  }};
  
  color: ${props => {
    if (props.variant === 'outline') return THEME.COLORS.PRIMARY;
    return THEME.COLORS.WHITE;
  }};
  
  border: ${props => props.variant === 'outline' 
    ? `1px solid ${THEME.COLORS.PRIMARY}` 
    : 'none'
  };
  
  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
  
  /* Size variants */
  ${props => props.size === 'small' && `
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    min-width: 4rem;
  `}
  
  ${props => props.size === 'large' && `
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    min-width: 6rem;
  `}
  
  /* Full width */
  width: ${props => props.fullWidth ? '100%' : 'auto'};
`;

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'medium',
  type = 'button',
  fullWidth = false,
  disabled = false,
  onClick,
  ...rest 
}) => {
  return (
    <StyledButton
      type={type}
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled}
      onClick={onClick}
      {...rest}
    >
      {children}
    </StyledButton>
  );
};

export default Button;
