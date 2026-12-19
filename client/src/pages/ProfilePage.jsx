import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Plus,
  Trash2,
  Save,
  MapPin,
  Clock,
  GraduationCap,
  BookOpen,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS, getApiError } from '../utils/helpers';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    location: '',
    availability: '',
    interests: '',
    github: '',
    linkedin: '',
    website: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [newSkill, setNewSkill] = useState({
    type: 'teach',
    name: '',
    category: 'Programming',
    level: 'Intermediate',
    description: '',
  });
  const [addingSkill, setAddingSkill] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        headline: user.headline || '',
        bio: user.bio || '',
        location: user.location || '',
        availability: user.availability || '',
        interests: (user.interests || []).join(', '),
        github: user.socialLinks?.github || '',
        linkedin: user.socialLinks?.linkedin || '',
        website: user.socialLinks?.website || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: form.name,
        headline: form.headline,
        bio: form.bio,
        location: form.location,
        availability: form.availability,
        interests: form.interests,
        socialLinks: {
          github: form.github,
          linkedin: form.linkedin,
          website: form.website,
        },
      });
      setUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setUploadingAvatar(true);
    try {
      const { data } = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser(data.user);
      toast.success(
        data.storage === 'cloudinary'
          ? 'Profile picture uploaded to Cloudinary!'
          : 'Profile picture updated!'
      );
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    setAddingSkill(true);
    try {
      const { data } = await api.post('/users/skills', newSkill);
      setUser(data.user);
      setNewSkill({ ...newSkill, name: '', description: '' });
      toast.success(`Added to skills to ${newSkill.type}!`);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setAddingSkill(false);
    }
  };

  const handleRemoveSkill = async (type, skillId) => {
    try {
      const { data } = await api.delete(`/users/skills/${type}/${skillId}`);
      setUser(data.user);
      toast.info('Skill removed.');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
          Profile & Skills Management
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Keep your profile sharp and add skills you can teach or want to learn to improve matches.
        </p>
      </div>

      {/* Top Profile Banner */}
      <div className="card p-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar src={user?.avatar?.url} name={user?.name} size="xl" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-brand-700 text-white shadow-sm transition-transform hover:scale-105 hover:bg-brand-800 disabled:opacity-50"
              title="Upload profile picture"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-stone-900">{user?.name}</h2>
            <p className="text-sm text-stone-600">{user?.headline || 'No headline set yet'}</p>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-stone-500">
              <StarRating
                value={user?.averageRating || 0}
                showValue
                count={user?.reviewCount || 0}
              />
              {user?.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </span>
              )}
              {user?.availability && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {user.availability}
                </span>
              )}
            </div>
            {uploadingAvatar && (
              <p className="mt-2 text-xs font-medium text-brand-700">Uploading photo...</p>
            )}
          </div>
        </div>
      </div>

      {/* Skills Management Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Teach List */}
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Skills I Can Teach</h3>
              <p className="text-xs text-stone-500">
                {user?.skillsToTeach?.length || 0} skills listed
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {user?.skillsToTeach?.length > 0 ? (
              user.skillsToTeach.map((skill) => (
                <div
                  key={skill._id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50/40 p-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-brand-950">{skill.name}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-brand-800 border border-brand-200">
                        {skill.level}
                      </span>
                      <span className="text-[11px] text-stone-500">{skill.category}</span>
                    </div>
                    {skill.description && (
                      <p className="mt-1 text-xs text-stone-600">{skill.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveSkill('teach', skill._id)}
                    className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    title="Remove skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-stone-200 py-6 text-center text-xs text-stone-500">
                Add skills you are confident teaching to others.
              </p>
            )}
          </div>
        </div>

        {/* Learn List */}
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Skills I Want to Learn</h3>
              <p className="text-xs text-stone-500">
                {user?.skillsToLearn?.length || 0} skills listed
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {user?.skillsToLearn?.length > 0 ? (
              user.skillsToLearn.map((skill) => (
                <div
                  key={skill._id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/40 p-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-amber-950">{skill.name}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                        Goal: {skill.level}
                      </span>
                      <span className="text-[11px] text-stone-500">{skill.category}</span>
                    </div>
                    {skill.description && (
                      <p className="mt-1 text-xs text-stone-600">{skill.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemoveSkill('learn', skill._id)}
                    className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    title="Remove skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-stone-200 py-6 text-center text-xs text-stone-500">
                Add skills you would love to learn from peers.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Add New Skill Form */}
      <form onSubmit={handleAddSkill} className="card p-6">
        <h3 className="mb-4 text-base font-bold text-stone-900">Add a New Skill</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">List</label>
            <select
              className="input"
              value={newSkill.type}
              onChange={(e) => setNewSkill({ ...newSkill, type: e.target.value })}
            >
              <option value="teach">Skill to Teach</option>
              <option value="learn">Skill to Learn</option>
            </select>
          </div>
          <div>
            <label className="label">Skill Name</label>
            <input
              className="input"
              placeholder="e.g. Java, UI/UX Design"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input"
              value={newSkill.category}
              onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Proficiency</label>
            <select
              className="input"
              value={newSkill.level}
              onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
            >
              {PROFICIENCY_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="label">Short Note (Optional)</label>
            <input
              className="input"
              placeholder="e.g. Spring Boot APIs, REST, OOP fundamentals"
              value={newSkill.description}
              onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
              maxLength={200}
            />
          </div>
          <button type="submit" disabled={addingSkill} className="btn-primary shrink-0">
            <Plus className="h-4 w-4" />
            {addingSkill ? 'Adding...' : 'Add Skill'}
          </button>
        </div>
      </form>

      {/* Edit Profile Details */}
      <form onSubmit={handleSaveProfile} className="card p-6">
        <h3 className="mb-4 text-base font-bold text-stone-900">Edit Profile Details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full Name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Headline</label>
            <input
              className="input"
              placeholder="e.g. Java Developer eager to learn UI/UX Design"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              maxLength={100}
            />
          </div>
          <div>
            <label className="label">Location</label>
            <input
              className="input"
              placeholder="e.g. Austin, TX"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Availability</label>
            <input
              className="input"
              placeholder="e.g. Weekday evenings & weekends"
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="label">Bio</label>
          <textarea
            className="input min-h-[100px] resize-none"
            placeholder="Share your background, teaching style, and what motivates you to learn..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            maxLength={600}
          />
        </div>

        <div className="mt-4">
          <label className="label">Interests (comma-separated)</label>
          <input
            className="input"
            placeholder="Design Systems, Open Source, Coffee, Hiking"
            value={form.interests}
            onChange={(e) => setForm({ ...form, interests: e.target.value })}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">GitHub URL</label>
            <input
              className="input"
              placeholder="https://github.com/..."
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
            />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input
              className="input"
              placeholder="https://linkedin.com/in/..."
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Website / Portfolio</label>
            <input
              className="input"
              placeholder="https://..."
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;

