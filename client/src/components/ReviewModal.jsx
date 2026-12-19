import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import StarRating from './StarRating';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/helpers';

const ReviewModal = ({ open, onClose, reviewee, exchangeId, defaultSkill, onSuccess }) => {
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [skillExchanged, setSkillExchanged] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setRating(5);
      setSkillExchanged(defaultSkill || reviewee?.skillsToTeach?.[0]?.name || '');
      setComment('');
    }
  }, [open, defaultSkill, reviewee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!skillExchanged.trim() || !comment.trim()) {
      toast.error('Please enter the skill and a short review.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/reviews', {
        revieweeId: reviewee._id,
        exchangeId: exchangeId || null,
        skillExchanged: skillExchanged.trim(),
        rating,
        comment: comment.trim(),
      });
      toast.success('Review published! Thank you for sharing feedback.');
      if (onSuccess) onSuccess(data.review);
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
      title="Leave a Review"
      subtitle={reviewee ? `Rate your learning experience with ${reviewee.name}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Overall Rating</label>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>
        </div>

        <div>
          <label className="label">Skill Exchanged</label>
          <input
            className="input"
            value={skillExchanged}
            onChange={(e) => setSkillExchanged(e.target.value)}
            placeholder="e.g. UI/UX Design"
            required
          />
        </div>

        <div>
          <label className="label">Your Review</label>
          <textarea
            className="input min-h-[100px] resize-none"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the session? What did you learn or appreciate most?"
            maxLength={600}
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting...' : 'Post Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ReviewModal;

