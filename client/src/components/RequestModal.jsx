import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Send } from 'lucide-react';
import Modal from './Modal';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/helpers';

const RequestModal = ({ open, onClose, targetUser, suggestedMatch, onSuccess }) => {
  const { user: me } = useAuth();
  const toast = useToast();
  const [offeredSkill, setOfferedSkill] = useState('');
  const [requestedSkill, setRequestedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && targetUser) {
      setOfferedSkill(
        suggestedMatch?.suggestedOffer || me?.skillsToTeach?.[0]?.name || ''
      );
      setRequestedSkill(
        suggestedMatch?.suggestedRequest || targetUser?.skillsToTeach?.[0]?.name || ''
      );
      setMessage(
        `Hi ${targetUser.name.split(' ')[0]}! I'd love to exchange skills with you. Let me know when you're available to connect!`
      );
    }
  }, [open, targetUser, suggestedMatch, me]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!offeredSkill.trim() || !requestedSkill.trim()) {
      toast.error('Please specify both skills for the exchange.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/exchanges', {
        recipientId: targetUser._id,
        offeredSkill: offeredSkill.trim(),
        requestedSkill: requestedSkill.trim(),
        message: message.trim(),
      });
      toast.success(`Swap request sent to ${targetUser.name}!`);
      if (onSuccess) onSuccess(data.exchange);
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
      title="Send Skill Exchange Request"
      subtitle={targetUser ? `Propose a free 1-on-1 swap with ${targetUser.name}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div>
            <label className="label">Skill You Will Teach</label>
            <input
              list="my-teach-skills"
              className="input"
              placeholder="e.g. Java"
              value={offeredSkill}
              onChange={(e) => setOfferedSkill(e.target.value)}
              required
            />
            <datalist id="my-teach-skills">
              {me?.skillsToTeach?.map((s) => (
                <option key={s._id} value={s.name} />
              ))}
            </datalist>
          </div>
          <div className="hidden pb-2.5 text-brand-700 sm:block">
            <ArrowLeftRight className="h-5 w-5" />
          </div>
          <div>
            <label className="label">Skill You Want to Learn</label>
            <input
              list="their-teach-skills"
              className="input"
              placeholder="e.g. UI/UX Design"
              value={requestedSkill}
              onChange={(e) => setRequestedSkill(e.target.value)}
              required
            />
            <datalist id="their-teach-skills">
              {targetUser?.skillsToTeach?.map((s) => (
                <option key={s._id} value={s.name} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="label">Personal Message</label>
          <textarea
            className="input min-h-[100px] resize-none"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Introduce yourself and share what you'd like to accomplish..."
            maxLength={600}
          />
          <p className="mt-1 text-right text-xs text-stone-400">{message.length}/600</p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RequestModal;

