import React from 'react';
import {
  TextField,
  TextFieldProps,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { colors } from '../../config/colors';

export type InputSize = 'small' | 'medium' | 'large';

export interface InputProps extends Omit<TextFieldProps, 'variant' | 'size'> {
  variant?: 'outlined' | 'filled' | 'standard';
  showPasswordToggle?: boolean;
  size?: InputSize;
}

export const Input: React.FC<InputProps> = ({
  type,
  showPasswordToggle = false,
  size = 'medium',
  sx,
  ...props
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  const handleClickShowPassword = () => setShowPassword(show => !show);

  const isPasswordField = type === 'password';
  const inputType = isPasswordField && showPassword ? 'text' : type;

  const getSizeStyles = (size: InputSize) => {
    switch (size) {
      case 'small':
        return {
          '& .MuiOutlinedInput-root': {
            height: '36px',
            fontSize: '0.875rem',
          },
          '& .MuiInputLabel-root': {
            fontSize: '0.875rem',
          },
        };
      case 'large':
        return {
          '& .MuiOutlinedInput-root': {
            height: '56px',
            fontSize: '1.125rem',
          },
          '& .MuiInputLabel-root': {
            fontSize: '1.125rem',
          },
        };
      default: // medium
        return {
          '& .MuiOutlinedInput-root': {
            height: '48px',
            fontSize: '1rem',
          },
          '& .MuiInputLabel-root': {
            fontSize: '1rem',
          },
        };
    }
  };

  const inputStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '10px', // More rounded
      backgroundColor: colors.white,
      ...getSizeStyles(size)['& .MuiOutlinedInput-root'],
      '& fieldset': {
        borderColor: colors.gray[300],
      },
      '&:hover fieldset': {
        borderColor: colors.primary,
      },
      '&.Mui-focused fieldset': {
        borderColor: colors.primary,
        borderWidth: '2px',
      },
      '&.Mui-error fieldset': {
        borderColor: colors.error,
      },
    },
    '& .MuiInputLabel-root': {
      color: colors.gray[600],
      ...getSizeStyles(size)['& .MuiInputLabel-root'],
      transform: 'translate(14px, 50%)',
      '&.MuiInputLabel-shrink': {
        transform: 'translate(14px, -9px) scale(0.75)',
      },
      '&.Mui-focused': {
        color: colors.primary,
      },
      '&.Mui-error': {
        color: colors.error,
      },
    },
    '& .MuiFormHelperText-root': {
      marginLeft: '14px',
      '&.Mui-error': {
        color: colors.error,
      },
    },
    '& .MuiOutlinedInput-input': {
      color: colors.typography,
      display: 'flex',
      alignItems: 'center',
      '&::placeholder': {
        color: colors.gray[400],
        opacity: 1,
      },
    },
  };

  const endAdornment =
    isPasswordField && showPasswordToggle ? (
      <InputAdornment position="end">
        <IconButton
          aria-label="toggle password visibility"
          onClick={handleClickShowPassword}
          edge="end"
          size="small"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    ) : (
      props.InputProps?.endAdornment
    );

  return (
    <TextField
      type={inputType}
      variant="outlined"
      fullWidth
      sx={{
        ...inputStyles,
        ...sx,
      }}
      InputProps={{
        ...props.InputProps,
        endAdornment,
      }}
      {...props}
    />
  );
};
