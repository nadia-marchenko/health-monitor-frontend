import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
} from '@mui/material';
import { User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { colors } from '../../config/colors';
import { Button } from './Button';
// Logo import - using public path

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    await logout();
  };

  const handleProfileClick = () => {
    handleClose();
    navigate('/profile');
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: colors.white,
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ pl: '129px !important', pr: '142px !important' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            flexGrow: 1,
          }}
          onClick={() => navigate('/dashboard')}
        >
          <img
            src="/logo.svg"
            alt="Health Monitor Logo"
            style={{
              height: '55px',
              width: 'auto',
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1, mr: 2 }}>
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            sx={{
              color: location.pathname === '/dashboard' ? colors.primary : colors.typography,
              fontWeight: location.pathname === '/dashboard' ? 600 : 400,
            }}
          >
            Dashboard
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/upload')}
            sx={{
              color: location.pathname === '/upload' ? colors.primary : colors.typography,
              fontWeight: location.pathname === '/upload' ? 600 : 400,
            }}
          >
            Upload
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/add-analysis')}
            sx={{
              color: location.pathname === '/add-analysis' ? colors.primary : colors.typography,
              fontWeight: location.pathname === '/add-analysis' ? 600 : 400,
            }}
          >
            Add Analysis
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/all-results')}
            sx={{
              color: location.pathname === '/all-results' ? colors.primary : colors.typography,
              fontWeight: location.pathname === '/all-results' ? 600 : 400,
            }}
          >
            All Results
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate('/analysis-history')}
            sx={{
              color: location.pathname === '/analysis-history' ? colors.primary : colors.typography,
              fontWeight: location.pathname === '/analysis-history' ? 600 : 400,
            }}
          >
            History
          </Button>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            padding: '8px 24px 8px 10px',
            borderRadius: '30px',
            cursor: 'pointer',
            transition: 'background-color 0.2s ease',
            '&:hover': {
              backgroundColor: '#f5f5f5',
            },
          }}
          onClick={handleMenu}
          aria-label="account of current user"
          aria-controls="menu-appbar"
          aria-haspopup="true"
        >
          <Avatar
            sx={{
              width: 40,
              height: 40,
              backgroundColor: colors.primary,
              fontSize: '1rem',
            }}
          >
            {user?.first_name?.[0]}
            {user?.last_name?.[0]}
          </Avatar>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
            <Typography
              variant="body2"
              sx={{
                color: colors.typography,
                fontWeight: 500,
                fontFamily: 'Inter, system-ui, sans-serif',
                lineHeight: 1.2,
              }}
            >
              {user?.first_name} {user?.last_name}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: colors.typography,
                opacity: 0.7,
                fontFamily: 'Inter, system-ui, sans-serif',
                lineHeight: 1.2,
                fontSize: '0.75rem',
              }}
            >
              {user?.email}
            </Typography>
          </Box>
        </Box>

        <Menu
          id="menu-appbar"
          anchorEl={anchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          <MenuItem onClick={handleProfileClick}>
            <User size={20} style={{ marginRight: 8 }} />
            Profile
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <LogOut size={20} style={{ marginRight: 8 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};
