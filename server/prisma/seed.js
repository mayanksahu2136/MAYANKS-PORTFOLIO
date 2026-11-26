const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@mayank.dev';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@Portfolio2024';
  const existing = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: { email: adminEmail, passwordHash: hash, name: 'Mayank Sahu' },
    });
    console.log('✅ Admin user created:', adminEmail);
  } else {
    console.log('ℹ️  Admin user already exists:', adminEmail);
  }

  // Profile
  await prisma.profile.deleteMany();
  await prisma.profile.create({
    data: {
      name: 'Mayank Sahu',
      title: 'AI/ML Developer & Software Engineer',
      tagline: 'Building intelligent systems at the intersection of AI, software, and human experience.',
      bio: "I'm a final-year B.Tech Computer Science student at MNNIT Allahabad with a deep passion for machine learning, full-stack development, and building real-world AI-powered applications. I love exploring complex problems, designing clean systems, and turning ideas into production-ready software.",
      detailedBio: "Currently pursuing B.Tech in Computer Science at MNNIT Allahabad (graduating 2026). My technical journey spans machine learning research, full-stack web development, and system design. I've worked on ML internships, contributed to open-source, participated in hackathons, and built several projects ranging from AI-powered applications to web platforms. When I'm not coding, I'm exploring new papers in ML, contributing to communities, or experimenting with new technologies.",
      email: 'mayank@example.com',
      location: 'Allahabad, India',
      availability: 'Open to opportunities',
      githubUrl: 'https://github.com/mayank',
      linkedinUrl: 'https://linkedin.com/in/mayank-sahu',
      leetcodeUrl: 'https://leetcode.com/mayank',
    },
  });
  console.log('✅ Profile seeded');

  // Website settings
  await prisma.websiteSettings.deleteMany();
  await prisma.websiteSettings.create({
    data: {
      siteTitle: 'Mayank Sahu — AI/ML Developer',
      siteDescription: 'AI/ML Developer & Software Engineer based in India.',
      publicEmail: 'mayank@example.com',
      location: 'Allahabad, India',
      contactVisible: true,
    },
  });
  console.log('✅ Website settings seeded');

  // Skill categories and skills
  await prisma.skill.deleteMany();
  await prisma.skillCategory.deleteMany();
  const categories = [
    {
      name: 'Languages',
      displayOrder: 1,
      skills: ['Python', 'JavaScript', 'TypeScript', 'C++', 'Java', 'SQL'],
    },
    {
      name: 'AI / ML',
      displayOrder: 2,
      skills: ['TensorFlow', 'PyTorch', 'scikit-learn', 'Pandas', 'NumPy', 'Hugging Face', 'OpenCV', 'NLTK'],
    },
    {
      name: 'Web Development',
      displayOrder: 3,
      skills: ['React', 'Node.js', 'Express', 'Next.js', 'FastAPI', 'HTML/CSS', 'Tailwind CSS'],
    },
    {
      name: 'Databases',
      displayOrder: 4,
      skills: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis'],
    },
    {
      name: 'Tools & Platforms',
      displayOrder: 5,
      skills: ['Git', 'Docker', 'Linux', 'VS Code', 'Jupyter', 'Postman', 'AWS (basics)', 'Firebase'],
    },
  ];
  for (const cat of categories) {
    const created = await prisma.skillCategory.create({
      data: { name: cat.name, displayOrder: cat.displayOrder },
    });
    for (let i = 0; i < cat.skills.length; i++) {
      await prisma.skill.create({
        data: { name: cat.skills[i], categoryId: created.id, displayOrder: i + 1 },
      });
    }
  }
  console.log('✅ Skills seeded');

  // Education
  await prisma.education.deleteMany();
  await prisma.education.createMany({
    data: [
      {
        institution: 'MNNIT Allahabad',
        degree: 'B.Tech',
        field: 'Computer Science & Engineering',
        startYear: 2022,
        endYear: 2026,
        current: true,
        location: 'Allahabad, India',
        description: 'Final-year undergraduate focusing on AI/ML, algorithms, and software engineering.',
        displayOrder: 1,
      },
      {
        institution: 'Delhi Public School',
        degree: 'Class XII',
        field: 'Science (PCM + CS)',
        board: 'CBSE',
        startYear: 2020,
        endYear: 2022,
        location: 'India',
        displayOrder: 2,
      },
      {
        institution: 'Delhi Public School',
        degree: 'Class X',
        field: 'General',
        board: 'CBSE',
        startYear: 2018,
        endYear: 2020,
        location: 'India',
        displayOrder: 3,
      },
    ],
  });
  console.log('✅ Education seeded');

  // Experience
  await prisma.experience.deleteMany();
  await prisma.experience.create({
    data: {
      title: 'AI/ML Research Intern',
      organization: 'MNNIT Allahabad',
      location: 'Allahabad, India',
      employmentType: 'internship',
      startDate: new Date('2024-05-01'),
      endDate: new Date('2024-07-31'),
      description: 'Worked on machine learning research projects under faculty guidance.',
      responsibilities: [
        'Developed and evaluated ML models for classification tasks',
        'Processed and analyzed large datasets using Python and Pandas',
        'Collaborated on research documentation and experiments',
      ],
      technologies: ['Python', 'scikit-learn', 'TensorFlow', 'Pandas', 'NumPy'],
      displayOrder: 1,
    },
  });
  console.log('✅ Experience seeded');

  // Projects
  await prisma.project.deleteMany();
  await prisma.project.createMany({
    data: [
      {
        title: 'AI-Powered Code Review Tool',
        shortDesc: 'An intelligent code review assistant that uses LLMs to detect bugs, suggest improvements, and explain code.',
        technologies: ['Python', 'FastAPI', 'React', 'OpenAI API', 'PostgreSQL'],
        category: 'AI/ML',
        githubUrl: 'https://github.com/mayank/code-review-ai',
        featured: true,
        status: 'completed',
        displayOrder: 1,
      },
      {
        title: 'Real-Time Sentiment Analysis Dashboard',
        shortDesc: 'A streaming dashboard that analyzes sentiment of social media posts in real time using NLP.',
        technologies: ['Python', 'NLTK', 'React', 'WebSocket', 'MongoDB'],
        category: 'AI/ML',
        githubUrl: 'https://github.com/mayank/sentiment-dashboard',
        featured: true,
        status: 'completed',
        displayOrder: 2,
      },
      {
        title: 'Portfolio CMS',
        shortDesc: 'A full-stack portfolio management system with admin dashboard, file uploads, and PostgreSQL backend.',
        technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma'],
        category: 'Web',
        githubUrl: 'https://github.com/mayank/portfolio-cms',
        featured: true,
        status: 'in-progress',
        displayOrder: 3,
      },
      {
        title: 'DSA Visualizer',
        shortDesc: 'An interactive web app to visualize sorting algorithms, graphs, and tree traversals.',
        technologies: ['React', 'JavaScript', 'CSS Animations'],
        category: 'Web',
        githubUrl: 'https://github.com/mayank/dsa-visualizer',
        featured: false,
        status: 'completed',
        displayOrder: 4,
      },
    ],
  });
  console.log('✅ Projects seeded');

  // Certifications
  await prisma.certification.deleteMany();
  await prisma.certification.createMany({
    data: [
      {
        title: 'Machine Learning Specialization',
        issuer: 'Coursera / DeepLearning.AI',
        category: 'AI/ML',
        displayOrder: 1,
      },
      {
        title: 'Deep Learning Specialization',
        issuer: 'Coursera / DeepLearning.AI',
        category: 'AI/ML',
        displayOrder: 2,
      },
      {
        title: 'TensorFlow Developer Certificate',
        issuer: 'Google',
        category: 'AI/ML',
        displayOrder: 3,
      },
      {
        title: 'JavaScript Algorithms and Data Structures',
        issuer: 'freeCodeCamp',
        category: 'Programming',
        displayOrder: 4,
      },
      {
        title: 'React - The Complete Guide',
        issuer: 'Udemy',
        category: 'Web Development',
        displayOrder: 5,
      },
    ],
  });
  console.log('✅ Certifications seeded');

  // Achievements
  await prisma.achievement.deleteMany();
  await prisma.achievement.createMany({
    data: [
      {
        title: 'Top 10 Finalist',
        event: 'Smart India Hackathon 2023',
        description: 'Reached the top 10 finalists in Smart India Hackathon 2023 with an AI-based solution for agricultural yield prediction.',
        type: 'hackathon',
        year: 2023,
        displayOrder: 1,
      },
      {
        title: 'Best Project Award',
        event: 'MNNIT Annual Tech Fest',
        description: 'Awarded Best Project at the annual tech fest for an NLP-based document summarizer.',
        type: 'award',
        year: 2024,
        displayOrder: 2,
      },
      {
        title: '5-Star Problem Solver',
        event: 'HackerRank',
        description: 'Achieved 5-star rating in Python and Problem Solving on HackerRank.',
        type: 'competitive',
        year: 2023,
        displayOrder: 3,
      },
    ],
  });
  console.log('✅ Achievements seeded');

  console.log('\n🎉 Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
