const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const User = require('../models/User');
const Review = require('../models/Review');
const ExchangeRequest = require('../models/ExchangeRequest');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { uploadDir } = require('../middleware/upload');
const { computeMatch } = require('../utils/matching');

const getMeta = (_req, res) => {
  res.json({
    categories: User.SKILL_CATEGORIES,
    levels: User.PROFICIENCY_LEVELS,
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'headline', 'bio', 'location', 'availability', 'interests', 'socialLinks'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (typeof updates.interests === 'string') {
      updates.interests = updates.interests
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean)
        .slice(0, 15);
    } else if (Array.isArray(updates.interests)) {
      updates.interests = updates.interests
        .map((i) => String(i).trim())
        .filter(Boolean)
        .slice(0, 15);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }

    const user = await User.findById(req.user._id);
    let avatarUrl = '';
    let publicId = '';

    if (isCloudinaryConfigured()) {
      // Delete previous Cloudinary avatar if present
      if (user.avatar?.publicId && !user.avatar.publicId.startsWith('local:')) {
        try {
          await cloudinary.uploader.destroy(user.avatar.publicId);
        } catch (_) {
          // ignore cleanup failure
        }
      }

      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'skillswap/avatars',
            transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });

      avatarUrl = uploadResult.secure_url;
      publicId = uploadResult.public_id;
    } else {
      // Local disk fallback when Cloudinary credentials are not provided
      if (user.avatar?.publicId && user.avatar.publicId.startsWith('local:')) {
        const oldFile = path.join(uploadDir, user.avatar.publicId.replace('local:', ''));
        if (fs.existsSync(oldFile)) {
          fs.unlinkSync(oldFile);
        }
      }
      const ext = path.extname(req.file.originalname) || '.jpg';
      const fileName = `avatar-${req.user._id}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      const filePath = path.join(uploadDir, fileName);
      fs.writeFileSync(filePath, req.file.buffer);
      avatarUrl = `/uploads/${fileName}`;
      publicId = `local:${fileName}`;
    }

    user.avatar = { url: avatarUrl, publicId };
    await user.save({ validateBeforeSave: false });

    res.json({
      avatar: user.avatar,
      user: user.toPublicJSON(),
      storage: isCloudinaryConfigured() ? 'cloudinary' : 'local',
    });
  } catch (err) {
    next(err);
  }
};

const addSkill = async (req, res, next) => {
  try {
    const { type, name, category, level, description } = req.body;
    if (!['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Skill type must be "teach" or "learn".' });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }

    const user = await User.findById(req.user._id);
    const listKey = type === 'teach' ? 'skillsToTeach' : 'skillsToLearn';

    const exists = user[listKey].some(
      (s) => s.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (exists) {
      return res.status(409).json({ message: `You already added "${name.trim()}" to this list.` });
    }

    user[listKey].push({
      name: name.trim(),
      category: category || 'Other',
      level: level || 'Intermediate',
      description: description ? description.trim() : '',
    });

    await user.save();
    res.status(201).json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

const updateSkill = async (req, res, next) => {
  try {
    const { type, skillId } = req.params;
    if (!['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Skill type must be "teach" or "learn".' });
    }

    const user = await User.findById(req.user._id);
    const listKey = type === 'teach' ? 'skillsToTeach' : 'skillsToLearn';
    const skill = user[listKey].id(skillId);

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    const { name, category, level, description } = req.body;
    if (name !== undefined) skill.name = name.trim();
    if (category !== undefined) skill.category = category;
    if (level !== undefined) skill.level = level;
    if (description !== undefined) skill.description = description.trim();

    await user.save();
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

const removeSkill = async (req, res, next) => {
  try {
    const { type, skillId } = req.params;
    if (!['teach', 'learn'].includes(type)) {
      return res.status(400).json({ message: 'Skill type must be "teach" or "learn".' });
    }

    const user = await User.findById(req.user._id);
    const listKey = type === 'teach' ? 'skillsToTeach' : 'skillsToLearn';
    const skill = user[listKey].id(skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    skill.deleteOne();
    await user.save();
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
};

const discoverUsers = async (req, res, next) => {
  try {
    const {
      q = '',
      skillType = 'all',
      category = '',
      level = '',
      minRating = 0,
      sort = 'rating',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { status: 'active' };
    if (req.user) {
      filter._id = { $ne: req.user._id };
    }

    const andConditions = [];

    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (skillType === 'teach') {
        andConditions.push({ 'skillsToTeach.name': regex });
      } else if (skillType === 'learn') {
        andConditions.push({ 'skillsToLearn.name': regex });
      } else {
        andConditions.push({
          $or: [
            { name: regex },
            { headline: regex },
            { bio: regex },
            { interests: regex },
            { 'skillsToTeach.name': regex },
            { 'skillsToLearn.name': regex },
          ],
        });
      }
    }

    if (category) {
      if (skillType === 'teach') {
        andConditions.push({ 'skillsToTeach.category': category });
      } else if (skillType === 'learn') {
        andConditions.push({ 'skillsToLearn.category': category });
      } else {
        andConditions.push({
          $or: [
            { 'skillsToTeach.category': category },
            { 'skillsToLearn.category': category },
          ],
        });
      }
    }

    if (level) {
      if (skillType === 'learn') {
        andConditions.push({ 'skillsToLearn.level': level });
      } else {
        andConditions.push({ 'skillsToTeach.level': level });
      }
    }

    const parsedMinRating = Number(minRating);
    if (parsedMinRating > 0) {
      andConditions.push({ averageRating: { $gte: parsedMinRating } });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    let sortObj = { averageRating: -1, reviewCount: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'active') sortObj = { completedExchanges: -1, lastActiveAt: -1 };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(36, Math.max(1, Number(limit)));

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      User.countDocuments(filter),
    ]);

    const enriched = users.map((u) => {
      const obj = u.toObject();
      if (req.user) {
        obj.match = computeMatch(req.user, obj);
      }
      return obj;
    });

    res.json({
      users: enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getSmartMatches = async (req, res, next) => {
  try {
    const { filter = 'all' } = req.query;
    const candidates = await User.find({
      _id: { $ne: req.user._id },
      status: 'active',
    }).select('-password');

    let matches = candidates
      .map((candidate) => {
        const obj = candidate.toObject();
        const match = computeMatch(req.user, obj);
        return {
          user: obj,
          ...match,
        };
      })
      .filter((item) => item.score > 0);

    if (filter === 'mutual') {
      matches = matches.filter((m) => m.matchType === 'mutual');
    } else if (filter === 'they_teach_you') {
      matches = matches.filter(
        (m) => m.matchType === 'they_teach_you' || m.matchType === 'mutual'
      );
    } else if (filter === 'you_teach_them') {
      matches = matches.filter(
        (m) => m.matchType === 'you_teach_them' || m.matchType === 'mutual'
      );
    }

    matches.sort((a, b) => b.score - a.score);

    res.json({
      matches,
      needsSkills:
        (req.user.skillsToTeach?.length || 0) === 0 ||
        (req.user.skillsToLearn?.length || 0) === 0,
    });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user || (user.status === 'suspended' && req.user?.role !== 'admin')) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const reviews = await Review.find({ reviewee: user._id })
      .populate('reviewer', 'name avatar headline')
      .sort({ createdAt: -1 })
      .limit(20);

    const obj = user.toObject();
    let existingExchange = null;
    let match = null;

    if (req.user && String(req.user._id) !== String(user._id)) {
      match = computeMatch(req.user, obj);
      existingExchange = await ExchangeRequest.findOne({
        $or: [
          { sender: req.user._id, recipient: user._id },
          { sender: user._id, recipient: req.user._id },
        ],
        status: { $in: ['pending', 'accepted'] },
      });
    }

    res.json({
      user: obj,
      reviews,
      match,
      existingExchange,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMeta,
  updateProfile,
  uploadAvatar,
  addSkill,
  updateSkill,
  removeSkill,
  discoverUsers,
  getSmartMatches,
  getUserById,
};

