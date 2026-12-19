import React, { useState, useEffect } from 'react';
import { CalendarPlus } from 'lucide-react';
import Modal from './Modal';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/helpers';

const SessionModal = ({ open, onClose, partners = [], defaultPartnerId = '', onSuccess }) => {
  const toast = useToast();
  const [partnerId, setPartnerId] = useState(defaultPartnerId);
  const [title, setTitle] = useState('');
  const [skillTopic, setSkillTopic] = useState('');
  const [role, setRole] = useState('learning');
  const [scheduledAt, setScheduledAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [mode, setMode] = useState('online');
  const [meetingLinkOrLocation, setMeetingLinkOrLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      const initialPartner = defaultPartnerId || partners[0]?.partner?._id || '';
      setPartnerId(initialPartner);
      const match = partners.find((p) => p.partner?._id === initialPartner);
      if (match) {
        setSkillTopic(role === 'learning' ? match.requestedSkill : match.offeredSkill);
      }
      // Default to tomorrow at 6:00 PM
      const d = new Date(Date.now() + 86400000);
      d.setHours(18, 0, 0, 0);
      const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setScheduledAt(localIso);
    }
  }, [open, defaultPartnerId, partners]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!partnerId) {
      toast.error('Please select a learning partner.');
      return;
    }
    setSubmitting(true);
    try {
      const match = partners.find((p) => p.partner?._id === partnerId);
      const { data } = await api.post('/sessions', {
        partnerId,
        exchangeId: match?.exchangeId || null,
        title,
        skillTopic,
        role,
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(durationMinutes),
        mode,
        meetingLinkOrLocation,
        notes,
      });
      toast.success('Learning session scheduled! Waiting for partner confirmation.');
      setTitle('');
      setNotes('');
      setMeetingLinkOrLocation('');
      if (onSuccess) onSuccess(data.session);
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
      title="Schedule Learning Session"
      subtitle="Set up a focused teaching or learning call with your swap partner"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Learning Partner</label>
          <select
            className="input"
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            required
          >
            <option value="">Select a partner...</option>
            {partners.map((item) => (
              <option key={item.partner._id} value={item.partner._id}>
                {item.partner.name} ({item.offeredSkill} ↔ {item.requestedSkill})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Session Role</label>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="learning">I am learning</option>
              <option value="teaching">I am teaching</option>
            </select>
          </div>
          <div>
            <label className="label">Skill Topic</label>
            <input
              className="input"
              placeholder="e.g. Figma Auto-Layout"
              value={skillTopic}
              onChange={(e) => setSkillTopic(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="label">Session Title</label>
          <input
            className="input"
            placeholder="e.g. Wireframing our first mobile app screen"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Date & Time</label>
            <input
              type="datetime-local"
              className="input"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Duration</label>
            <select
              className="input"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={90}>90 minutes</option>
              <option value={120}>120 minutes</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Mode</label>
            <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="online">Online</option>
              <option value="in-person">In-person</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">{mode === 'online' ? 'Meeting Link' : 'Location'}</label>
            <input
              className="input"
              placeholder={
                mode === 'online'
                  ? 'https://meet.google.com/...'
                  : 'e.g. Downtown Library Room B'
              }
              value={meetingLinkOrLocation}
              onChange={(e) => setMeetingLinkOrLocation(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">Session Notes / Agenda</label>
          <textarea
            className="input min-h-[80px] resize-none"
            placeholder="Share prep items, links, or questions beforehand..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <CalendarPlus className="h-4 w-4" />
            {submitting ? 'Scheduling...' : 'Schedule Session'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SessionModal;

