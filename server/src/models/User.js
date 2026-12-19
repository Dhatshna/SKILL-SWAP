const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const SKILL_CATEGORIES = [
  'Programming',
  'Design',
  'Data Science',
  'Marketing',
  'Business',
  'Languages',
  'Music',
  'Photography',
  'Writing',
  'Fitness',
  'Crafts',
  'Other',
];

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [60, 'Skill name cannot exceed 60 characters'],
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      default: 'Other',
    },
    level: {
      type: String,
      enum: PROFICIENCY_LEVELS,
      default: 'Intermediate',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Skill description cannot exceed 200 characters'],
      default: '',
    },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [100, 'Headline cannot exceed 100 characters'],
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [600, 'Bio cannot exceed 600 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, 'Location cannot exceed 80 characters'],
      default: '',
    },
    availability: {
      type: String,
      trim: true,
      maxlength: [120, 'Availability cannot exceed 120 characters'],
      default: 'Flexible',
    },
    interests: {
      type: [String],
      default: [],
    },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },
    skillsToTeach: {
      type: [skillSchema],
      default: [],
    },
    skillsToLearn: {
      type: [skillSchema],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedExchanges: {
      type: Number,
      default: 0,
      min: 0,
    },
    hoursLearned: {
      type: Number,
      default: 0,
      min: 0,
    },
    hoursTaught: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

userSchema.index({ name: 'text', bio: 'text', interests: 'text' });
userSchema.index({ 'skillsToTeach.name': 1 });
userSchema.index({ 'skillsToLearn.name': 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
module.exports.SKILL_CATEGORIES = SKILL_CATEGORIES;
module.exports.PROFICIENCY_LEVELS = PROFICIENCY_LEVELS;

