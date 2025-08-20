import React from 'react';
import styled from 'styled-components';
import { THEME } from '../../constants';

const InputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;
  width: ${props => props.fullWidth ? '100%' : 'auto'};
`;

const Label = styled.label`
  font-family: ${THEME.FONTS.PRIMARY};
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
  color: ${THEME.COLORS.TEXT};
  font-weight: 500;
`;

const StyledInput = styled.input`
  font-family: ${THEME.FONTS.PRIMARY};
  font-size: 0.875rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid ${props => props.error ? THEME.COLORS.DANGER : THEME.COLORS.BORDER};
  border-radius: ${THEME.BORDER_RADIUS.DEFAULT};
  background-color: ${THEME.COLORS.WHITE};
  color: ${THEME.COLORS.TEXT};
  transition: ${THEME.TRANSITIONS.DEFAULT};
  width: 100%;
  
  &:focus {
    border-color: ${props => props.error ? THEME.COLORS.DANGER : THEME.COLORS.PRIMARY};
    outline: none;
    box-shadow: 0 0 0 2px ${props => props.error 
      ? `${THEME.COLORS.DANGER}30` 
      : `${THEME.COLORS.PRIMARY}30`
    };
  }
  
  &::placeholder {
    color: #999;
  }
  
  &:disabled {
    background-color: ${THEME.COLORS.LIGHT};
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  font-family: ${THEME.FONTS.PRIMARY};
  color: ${THEME.COLORS.DANGER};
  font-size: 0.75rem;
  margin-top: 0.25rem;
`;

export const Input = ({ 
  id,
  name,
  label,
  value,
  type = 'text',
  placeholder,
  error,
  fullWidth = false,
  disabled = false,
  required = false,
  onChange,
  onBlur,
  onFocus,
  ...rest
}) => {
  return (
    <InputWrapper fullWidth={fullWidth}>
      {label && (
        <Label htmlFor={id || name}>
          {label}{required ? ' *' : ''}
        </Label>
      )}
      <StyledInput
        id={id || name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        disabled={disabled}
        required={required}
        error={!!error}
        {...rest}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </InputWrapper>
  );
};

export default Input;
