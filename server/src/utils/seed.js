require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const Message = require('../models/Message');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Report = require('../models/Report');

const seedDatabase = async ({ silentClear = false } = {}) => {
  if (!silentClear) {
    console.log('[Seed] Clearing existing collections...');
  }
  await Promise.all([
    User.deleteMany({}),
    ExchangeRequest.deleteMany({}),
    Message.deleteMany({}),
    Session.deleteMany({}),
    Review.deleteMany({}),
    Report.deleteMany({}),
  ]);

    const usersPayload = [
      {
        name: 'Alice Johnson',
        email: 'alice@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Backend Java Engineer eager to master UI/UX design',
        bio: '6+ years building distributed services in Java and Spring Boot. I love mentoring developers on clean OOP, architecture, and interview prep, and I am looking to sharpen my product design intuition.',
        location: 'Austin, TX',
        availability: 'Weekday evenings & Saturday mornings',
        interests: ['Design Systems', 'Open Source', 'Coffee', 'Hiking', 'Tech Mentoring'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'Java', category: 'Programming', level: 'Expert', description: 'Core Java, Streams, OOP, Spring Boot APIs' },
          { name: 'System Design', category: 'Programming', level: 'Advanced', description: 'Scalable backends, caching, databases' },
          { name: 'SQL', category: 'Data Science', level: 'Advanced', description: 'Query optimization and schema modeling' },
        ],
        skillsToLearn: [
          { name: 'UI/UX Design', category: 'Design', level: 'Beginner', description: 'User flows, wireframing, Figma fundamentals' },
          { name: 'Acoustic Guitar', category: 'Music', level: 'Beginner', description: 'Basic chords and fingerpicking' },
        ],
        completedExchanges: 4,
        hoursLearned: 7.5,
        hoursTaught: 9.0,
      },
      {
        name: 'Ben Carter',
        email: 'ben@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Senior Product Designer learning Java & backend fundamentals',
        bio: 'Lead UI/UX designer specializing in Figma design systems, usability testing, and micro-interactions. Ready to trade hands-on design critiques for practical Java programming sessions.',
        location: 'Seattle, WA',
        availability: 'Tue/Thu evenings & Sundays',
        interests: ['Design Systems', 'Typography', 'Indie Games', 'Specialty Coffee', 'Open Source'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'UI/UX Design', category: 'Design', level: 'Expert', description: 'Wireframing, prototyping, visual hierarchy' },
          { name: 'Figma', category: 'Design', level: 'Expert', description: 'Auto-layout, components, design tokens' },
        ],
        skillsToLearn: [
          { name: 'Java', category: 'Programming', level: 'Beginner', description: 'Syntax, OOP principles, building small apps' },
          { name: 'Python', category: 'Programming', level: 'Beginner', description: 'Automation scripts and data basics' },
        ],
        completedExchanges: 5,
        hoursLearned: 6.0,
        hoursTaught: 10.5,
      },
      {
        name: 'Maya Patel',
        email: 'maya@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Data Scientist & Python Mentor',
        bio: 'I turn messy datasets into clear stories using Python, Pandas, and visualization tools. Looking to level up my conversational Spanish and photography skills.',
        location: 'Chicago, IL',
        availability: 'Mon/Wed evenings',
        interests: ['Machine Learning', 'Travel', 'Photography', 'Books'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'Python', category: 'Programming', level: 'Expert', description: 'Python fundamentals, scripting, Pandas' },
          { name: 'Machine Learning', category: 'Data Science', level: 'Advanced', description: 'Scikit-learn, model evaluation' },
        ],
        skillsToLearn: [
          { name: 'Spanish', category: 'Languages', level: 'Intermediate', description: 'Everyday conversation practice' },
          { name: 'Portrait Photography', category: 'Photography', level: 'Beginner', description: 'Lighting and composition' },
        ],
        completedExchanges: 3,
        hoursLearned: 4.5,
        hoursTaught: 6.0,
      },
      {
        name: 'Diego Morales',
        email: 'diego@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Native Spanish Tutor & Street Photographer',
        bio: 'Bilingual storyteller from Madrid now living in NYC. Happy to teach natural conversational Spanish or DSLR photography in exchange for Python or React tips.',
        location: 'New York, NY',
        availability: 'Weekends & Friday afternoons',
        interests: ['Travel', 'Photography', 'Cinema', 'Cooking'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'Spanish', category: 'Languages', level: 'Expert', description: 'Speaking, grammar, cultural nuances' },
          { name: 'Portrait Photography', category: 'Photography', level: 'Advanced', description: 'Natural light, Lightroom editing' },
        ],
        skillsToLearn: [
          { name: 'Python', category: 'Programming', level: 'Beginner', description: 'Data analysis and small automation' },
          { name: 'React', category: 'Programming', level: 'Beginner', description: 'Building a personal photo portfolio' },
        ],
        completedExchanges: 6,
        hoursLearned: 8.0,
        hoursTaught: 12.0,
      },
      {
        name: 'Chloe Kim',
        email: 'chloe@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Full-Stack React Dev & Acoustic Guitarist',
        bio: 'I build modern web apps with React and Node.js during the day and teach fingerstyle acoustic guitar on weekends. Curious about digital marketing and copywriting!',
        location: 'San Francisco, CA',
        availability: 'Flexible evenings',
        interests: ['Indie Music', 'Open Source', 'Surfing', 'Design Systems'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'React', category: 'Programming', level: 'Expert', description: 'Hooks, state management, Tailwind CSS' },
          { name: 'Acoustic Guitar', category: 'Music', level: 'Advanced', description: 'Chords, strumming, fingerstyle basics' },
        ],
        skillsToLearn: [
          { name: 'Digital Marketing', category: 'Marketing', level: 'Beginner', description: 'SEO and content strategy' },
          { name: 'UI/UX Design', category: 'Design', level: 'Intermediate', description: 'Making cleaner side-project interfaces' },
        ],
        completedExchanges: 2,
        hoursLearned: 3.0,
        hoursTaught: 5.0,
      },
      {
        name: 'Liam Brooks',
        email: 'liam@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Growth Marketer & Copywriter',
        bio: 'Helping early-stage startups sharpen messaging, SEO, and landing page conversion. Would love to learn React and basic SQL to build prototypes and query analytics myself.',
        location: 'Denver, CO',
        availability: 'Mornings (MT) & Thursdays',
        interests: ['Startups', 'Running', 'Books', 'Tech Mentoring'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'Digital Marketing', category: 'Marketing', level: 'Expert', description: 'Growth funnels, SEO, analytics' },
          { name: 'Copywriting', category: 'Writing', level: 'Advanced', description: 'Landing pages, emails, storytelling' },
        ],
        skillsToLearn: [
          { name: 'React', category: 'Programming', level: 'Beginner', description: 'Interactive landing pages' },
          { name: 'SQL', category: 'Data Science', level: 'Beginner', description: 'Writing queries for product metrics' },
        ],
        completedExchanges: 3,
        hoursLearned: 4.0,
        hoursTaught: 6.5,
      },
      {
        name: 'Sofia Nguyen',
        email: 'sofia@skillswap.dev',
        password: 'password123',
        role: 'user',
        headline: 'Product Manager & Public Speaking Coach',
        bio: 'Former consultant turned PM. I help people structure crisp presentations, ace behavioral interviews, and build roadmaps. Looking to learn Figma and System Design.',
        location: 'Boston, MA',
        availability: 'Weekday evenings',
        interests: ['Startups', 'Public Speaking', 'Travel', 'Cooking'],
        avatar: {
          url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face',
          publicId: '',
        },
        skillsToTeach: [
          { name: 'Public Speaking', category: 'Business', level: 'Expert', description: 'Confident pitching, storytelling, slide structure' },
          { name: 'Product Strategy', category: 'Business', level: 'Advanced', description: 'Prioritization, PRDs, user discovery' },
        ],
        skillsToLearn: [
          { name: 'Figma', category: 'Design', level: 'Beginner', description: 'Quick wireframes for stakeholder reviews' },
          { name: 'System Design', category: 'Programming', level: 'Beginner', description: 'Better technical collaboration with engineers' },
        ],
        completedExchanges: 2,
        hoursLearned: 3.5,
        hoursTaught: 4.5,
      },
      {
        name: 'Admin User',
        email: 'admin@skillswap.dev',
        password: 'admin1234',
        role: 'admin',
        headline: 'SkillSwap Platform Administrator',
        bio: 'Keeping the SkillSwap community friendly, safe, and productive for every learner and teacher.',
        location: 'Remote',
        availability: 'Always on duty',
        interests: ['Community', 'Education', 'Open Source'],
        skillsToTeach: [
          { name: 'Community Management', category: 'Business', level: 'Expert', description: 'Moderation and platform onboarding' },
        ],
        skillsToLearn: [],
      },
    ];

    const createdUsers = [];
    for (const u of usersPayload) {
      createdUsers.push(await User.create(u));
    }

    const byEmail = Object.fromEntries(createdUsers.map((u) => [u.email, u]));
    const alice = byEmail['alice@skillswap.dev'];
    const ben = byEmail['ben@skillswap.dev'];
    const maya = byEmail['maya@skillswap.dev'];
    const diego = byEmail['diego@skillswap.dev'];
    const chloe = byEmail['chloe@skillswap.dev'];
    const liam = byEmail['liam@skillswap.dev'];
    const sofia = byEmail['sofia@skillswap.dev'];

    // Exchanges
    const exAliceBen = await ExchangeRequest.create({
      sender: alice._id,
      recipient: ben._id,
      offeredSkill: 'Java',
      requestedSkill: 'UI/UX Design',
      message: 'Hey Ben! I saw you want to learn Java and I would love to learn UI/UX design fundamentals from you. Want to do weekly 1-hour swaps?',
      status: 'accepted',
      respondedAt: new Date(Date.now() - 5 * 86400000),
    });

    await ExchangeRequest.create({
      sender: chloe._id,
      recipient: alice._id,
      offeredSkill: 'Acoustic Guitar',
      requestedSkill: 'System Design',
      message: 'Hi Alice! I can teach you beginner acoustic guitar chords and fingerpicking if you can walk me through system design basics!',
      status: 'pending',
    });

    const exMayaDiego = await ExchangeRequest.create({
      sender: maya._id,
      recipient: diego._id,
      offeredSkill: 'Python',
      requestedSkill: 'Spanish',
      message: 'Hola Diego! Happy to teach Python scripting in exchange for conversational Spanish practice.',
      status: 'completed',
      respondedAt: new Date(Date.now() - 20 * 86400000),
      completedAt: new Date(Date.now() - 3 * 86400000),
      completedBy: [maya._id, diego._id],
    });

    await ExchangeRequest.create({
      sender: liam._id,
      recipient: chloe._id,
      offeredSkill: 'Digital Marketing',
      requestedSkill: 'React',
      message: 'Would love to trade SEO & growth strategy sessions for React basics.',
      status: 'accepted',
      respondedAt: new Date(Date.now() - 2 * 86400000),
    });

    // Messages between Alice and Ben
    const abKey = Message.buildConversationKey(alice._id, ben._id);
    const msgs = [
      { sender: alice._id, recipient: ben._id, content: 'Thanks for accepting the swap, Ben! Excited to learn UI/UX design from you.', offsetH: 48 },
      { sender: ben._id, recipient: alice._id, content: 'Likewise Alice! I have been putting off learning Java OOP for months so this is perfect.', offsetH: 47 },
      { sender: alice._id, recipient: ben._id, content: 'Should we start with a Figma fundamentals session this week, then cover Java classes and objects next?', offsetH: 20 },
      { sender: ben._id, recipient: alice._id, content: 'Sounds great! I just sent over the invite for our upcoming session. Bring a rough app idea we can wireframe together.', offsetH: 18, unread: false },
    ];
    for (const m of msgs) {
      await Message.create({
        conversationKey: abKey,
        sender: m.sender,
        recipient: m.recipient,
        content: m.content,
        createdAt: new Date(Date.now() - m.offsetH * 3600000),
        readAt: m.unread === false ? null : new Date(Date.now() - (m.offsetH - 1) * 3600000),
      });
    }

    // Sessions (upcoming + past completed for dashboard charts)
    const now = Date.now();
    await Session.create([
      {
        exchange: exAliceBen._id,
        organizer: ben._id,
        partner: alice._id,
        title: 'UI/UX Wireframing & Figma Basics',
        skillTopic: 'UI/UX Design',
        teacher: ben._id,
        learner: alice._id,
        scheduledAt: new Date(now + 2 * 86400000),
        durationMinutes: 60,
        mode: 'online',
        meetingLinkOrLocation: 'https://meet.google.com/skill-swap-demo',
        notes: 'We will walk through framing, auto-layout, and building a clean landing page wireframe.',
        status: 'confirmed',
      },
      {
        exchange: exAliceBen._id,
        organizer: alice._id,
        partner: ben._id,
        title: 'Java OOP & Collections Deep Dive',
        skillTopic: 'Java',
        teacher: alice._id,
        learner: ben._id,
        scheduledAt: new Date(now + 5 * 86400000),
        durationMinutes: 60,
        mode: 'online',
        meetingLinkOrLocation: 'https://meet.google.com/java-swap-demo',
        notes: 'Bring IntelliJ or VS Code with JDK 17+ installed.',
        status: 'pending',
      },
      {
        exchange: exAliceBen._id,
        organizer: alice._id,
        partner: ben._id,
        title: 'Java Syntax & Environment Setup',
        skillTopic: 'Java',
        teacher: alice._id,
        learner: ben._id,
        scheduledAt: new Date(now - 6 * 86400000),
        durationMinutes: 60,
        mode: 'online',
        meetingLinkOrLocation: 'https://meet.google.com/past-session-1',
        status: 'completed',
        completedAt: new Date(now - 6 * 86400000),
      },
      {
        exchange: exAliceBen._id,
        organizer: ben._id,
        partner: alice._id,
        title: 'Visual Hierarchy & Color Theory',
        skillTopic: 'UI/UX Design',
        teacher: ben._id,
        learner: alice._id,
        scheduledAt: new Date(now - 13 * 86400000),
        durationMinutes: 90,
        mode: 'online',
        status: 'completed',
        completedAt: new Date(now - 13 * 86400000),
      },
      {
        exchange: exAliceBen._id,
        organizer: alice._id,
        partner: ben._id,
        title: 'Designing Clean Interfaces',
        skillTopic: 'UI/UX Design',
        teacher: ben._id,
        learner: alice._id,
        scheduledAt: new Date(now - 24 * 86400000),
        durationMinutes: 60,
        mode: 'online',
        status: 'completed',
        completedAt: new Date(now - 24 * 86400000),
      },
      {
        exchange: exMayaDiego._id,
        organizer: maya._id,
        partner: diego._id,
        title: 'Conversational Spanish Practice',
        skillTopic: 'Spanish',
        teacher: diego._id,
        learner: maya._id,
        scheduledAt: new Date(now - 10 * 86400000),
        durationMinutes: 60,
        mode: 'online',
        status: 'completed',
        completedAt: new Date(now - 10 * 86400000),
      },
    ]);

    // Reviews
    const reviewsData = [
      {
        reviewer: ben._id,
        reviewee: alice._id,
        exchange: exAliceBen._id,
        skillExchanged: 'Java',
        rating: 5,
        comment: 'Alice explains complex Java concepts in such a calm, practical way. I finally understand inheritance and interfaces!',
      },
      {
        reviewer: sofia._id,
        reviewee: alice._id,
        skillExchanged: 'System Design',
        rating: 5,
        comment: 'Super clear walkthrough of databases and caching strategies. Best peer mentor I have worked with.',
      },
      {
        reviewer: alice._id,
        reviewee: ben._id,
        exchange: exAliceBen._id,
        skillExchanged: 'UI/UX Design',
        rating: 5,
        comment: 'Ben completely transformed how I think about spacing and visual hierarchy. His Figma tips saved me hours!',
      },
      {
        reviewer: maya._id,
        reviewee: diego._id,
        exchange: exMayaDiego._id,
        skillExchanged: 'Spanish',
        rating: 5,
        comment: 'Fun, encouraging Spanish conversation practice. Diego gently corrects mistakes and shares real idioms.',
      },
      {
        reviewer: diego._id,
        reviewee: maya._id,
        exchange: exMayaDiego._id,
        skillExchanged: 'Python',
        rating: 4,
        comment: 'Great structured Python intro with real-world examples. Excited for our next exchange!',
      },
      {
        reviewer: chloe._id,
        reviewee: liam._id,
        skillExchanged: 'Digital Marketing',
        rating: 5,
        comment: 'Liam gave me a sharp SEO checklist I applied the very same evening.',
      },
    ];
    for (const r of reviewsData) {
      await Review.create(r);
    }

    // Sample Report for Admin Panel moderation view
    await Report.create({
      reporter: sofia._id,
      targetType: 'user',
      targetId: liam._id,
      reportedUser: liam._id,
      reason: 'Other',
      details: 'Sample report for testing admin moderation tools — user accidentally linked a promotional newsletter instead of meeting notes.',
      status: 'pending',
    });

  console.log('\n[Seed] Success! Sample accounts created:');
  console.log('  • User (Alice — Java ↔ UI/UX): alice@skillswap.dev / password123');
  console.log('  • User (Ben — UI/UX ↔ Java):   ben@skillswap.dev   / password123');
  console.log('  • Admin:                       admin@skillswap.dev / admin1234\n');
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      console.error('[Seed] Failed:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };

