import React from 'react';

interface FormLayoutProps {
  title: string;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  isSubmitting?: boolean;
  className?: string;
}

export const FormLayout: React.FC<FormLayoutProps> = ({
  title,
  children,
  onSubmit,
  submitLabel = 'Submit',
  cancelLabel = 'Cancel',
  onCancel,
  isSubmitting = false,
  className = '',
}) => {
  return (
    <div className={`max-w-4xl mx-auto ${className}`}>
      <h1 className="text-2xl font-bold text-omni-gray-900 mb-6">{title}</h1>
      <form onSubmit={onSubmit} className="space-y-6">
        {children}
        <div className="flex gap-3 pt-6 border-t border-omni-gray-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-omni-orange hover:bg-omni-orange-dark text-white rounded-2xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : submitLabel}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-omni-gray-100 hover:bg-omni-gray-200 text-omni-gray-900 rounded-2xl font-medium transition-colors"
            >
              {cancelLabel}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};