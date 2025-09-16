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
import { PATHS, NAVIGATION_ITEMS } from '../../config/paths';
// Logo import - using public path

export interface HeaderProps {
  rightInset?: number;
}

export const Header: React.FC<HeaderProps> = ({ rightInset = 0 }) => {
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
    navigate(PATHS.PROFILE);
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: colors.white,
        borderBottom: `1px solid ${colors.gray[200]}`,
        boxShadow: 'none',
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
          onClick={() => navigate(PATHS.DASHBOARD)}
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
          {NAVIGATION_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                variant="ghost"
                onClick={() => navigate(item.path)}
                sx={{
                  color: isActive ? colors.primary : colors.typography,
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {item.label}
              </Button>
            );
          })}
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
