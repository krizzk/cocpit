import React from 'react';

type InvoiceStatus = 'draft' | 'pending_approval' | 'approved' | 'sent' | 'partial' | 'paid';

interface ActionBarProps {
  status: InvoiceStatus;
  onChangeStatus: (status: InvoiceStatus) => void;
  onEdit?: () => void;
}

const variantStyles = {
  primary: 'bg-omni-orange hover:bg-omni-orange-dark text-white',
  secondary: 'bg-omni-gray-100 hover:bg-omni-gray-200 text-omni-gray-900',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
};

export const ActionBar: React.FC<ActionBarProps> = ({ status, onChangeStatus, onEdit }) => {
  const isPaid = status === 'paid';

  const handleSubmit = () => onChangeStatus('pending_approval');
  const handleMarkSent = () => onChangeStatus('sent');
  const handleRecordPayment = () => onChangeStatus('paid');

  return (
    <div className="flex items-center gap-3">
      {status === 'draft' && (
        <>
          <button
            onClick={onEdit}
            disabled={isPaid}
            className={`${variantStyles.secondary} px-3 py-2 rounded-md font-medium transition-colors ${
              isPaid ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Edit
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPaid}
            className={`${variantStyles.primary} px-3 py-2 rounded-md font-medium transition-colors ${
              isPaid ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Submit
          </button>
        </>
      )}

      {status === 'pending_approval' && (
        <span className="px-3 py-2 rounded-md bg-omni-orange-light text-omni-navy font-medium">Waiting for approval</span>
      )}

      {status === 'approved' && (
        <button
          onClick={handleMarkSent}
          disabled={isPaid}
          className={`${variantStyles.primary} px-3 py-2 rounded-md font-medium transition-colors ${
            isPaid ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Mark as Sent
        </button>
      )}

      {status === 'sent' && (
        <button
          onClick={handleRecordPayment}
          disabled={isPaid}
          className={`${variantStyles.primary} px-3 py-2 rounded-md font-medium transition-colors ${
            isPaid ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Record Payment
        </button>
      )}

      {status === 'paid' && <span className="px-3 py-2 rounded-md bg-omni-gray-200 text-omni-gray-900 font-medium">Paid</span>}
    </div>
  );
};
