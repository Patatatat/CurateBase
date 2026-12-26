import React from 'react';
import { Modal } from './Modal';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}) => (
  <Modal
    title={title}
    onClose={onCancel}
    maxWidth={440}
    footer={
      <div className="modal-actions-end">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className={destructive ? 'btn btn-danger' : 'btn btn-primary'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    }
  >
    <p className="confirm-message">{message}</p>
  </Modal>
);
