import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Typography, Button as MuiButton } from '@mui/material';

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title = 'Confirm action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      {description && (
        <DialogContent>
          <Typography variant="body2">{description}</Typography>
        </DialogContent>
      )}
      <DialogActions>
        <MuiButton onClick={onClose} disabled={loading}>{cancelLabel}</MuiButton>
        <MuiButton onClick={onConfirm} color="error" variant="contained" disabled={loading}>
          {confirmLabel}
        </MuiButton>
      </DialogActions>
    </Dialog>
  );
};


