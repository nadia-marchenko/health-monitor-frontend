import React from 'react';
import {
  Box,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ViewList,
  ViewModule,
} from '@mui/icons-material';
import { colors } from '../../config/colors';

interface LayoutSwitchProps {
  layout: 'single' | 'double';
  onLayoutChange: (layout: 'single' | 'double') => void;
}

export const LayoutSwitch: React.FC<LayoutSwitchProps> = ({
  layout,
  onLayoutChange,
}) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Tooltip title="Single column layout (1 card per row)">
        <IconButton
          size="small"
          onClick={() => onLayoutChange('single')}
          sx={{
            color: layout === 'single' ? colors.primary : colors.gray[500],
            backgroundColor: layout === 'single' ? `${colors.primary}10` : 'transparent',
            '&:hover': {
              backgroundColor: layout === 'single' ? `${colors.primary}20` : `${colors.gray[500]}10`,
            },
            transition: 'all 0.2s ease-in-out',
            border: layout === 'single' ? `1px solid ${colors.primary}` : '1px solid transparent',
          }}
        >
          <ViewList />
        </IconButton>
      </Tooltip>

      <Tooltip title="Double column layout (2 cards per row)">
        <IconButton
          size="small"
          onClick={() => onLayoutChange('double')}
          sx={{
            color: layout === 'double' ? colors.primary : colors.gray[500],
            backgroundColor: layout === 'double' ? `${colors.primary}10` : 'transparent',
            '&:hover': {
              backgroundColor: layout === 'double' ? `${colors.primary}20` : `${colors.gray[500]}10`,
            },
            transition: 'all 0.2s ease-in-out',
            border: layout === 'double' ? `1px solid ${colors.primary}` : '1px solid transparent',
          }}
        >
          <ViewModule />
        </IconButton>
      </Tooltip>
    </Box>
  );
};
