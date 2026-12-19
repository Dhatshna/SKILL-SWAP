import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import Modal from './Modal';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { REPORT_REASONS, getApiError } from '../utils/helpers';

const ReportModal = ({ open, onClose, targetType = 'user', targetId, reportedUserId, targetLabel }) => {
  const toast = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reports', {
        targetType,
        targetId,
        reportedUserId,
        reason,
        details,
      });
      toast.success('Report submitted for admin review.');
      setDetails('');
      onClose();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report Content or User"
      subtitle={targetLabel ? `Reporting: ${targetLabel}` : 'Help keep SkillSwap safe and respectful'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Reason</label>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Additional Details</label>
          <textarea
            className="input min-h-[96px] resize-none"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share any context that helps our moderation team review this report..."
            maxLength={800}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-danger">
            <Flag className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ReportModal;

