import React from 'react';
import { InputAdornment, IconButton } from '@mui/material';
import { Search as SearchIcon, X as ClearIcon } from 'lucide-react';
import { Input, InputProps, InputSize } from './Input';

export interface SearchProps extends Omit<InputProps, 'InputProps'> {
  placeholder?: string;
  size?: InputSize;
  onSearch?: (value: string) => void;
  onClear?: () => void;
  InputProps?: InputProps['InputProps'];
}

export const Search: React.FC<SearchProps> = ({
  placeholder = 'Search...',
  size = 'medium',
  onSearch,
  onClear,
  value,
  onChange,
  ...props
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    onChange?.(event);
    onSearch?.(newValue);
  };

  return (
    <Input
      placeholder={placeholder}
      size={size}
      value={value}
      onChange={handleChange}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon size={20} />
          </InputAdornment>
        ),
        endAdornment: (
          value ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                aria-label="clear search"
                onClick={() => {
                  onClear?.();
                  onSearch?.('');
                }}
              >
                <ClearIcon size={16} />
              </IconButton>
            </InputAdornment>
          ) : undefined
        ),
        ...props.InputProps,
      }}
      {...props}
    />
  );
};
