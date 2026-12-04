import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Skill } from './models/Skill.js';
import { Slot } from './models/Slot.js';
import { SwapRequest } from './models/SwapRequest.js';
import { Message } from './models/Message.js';
import { Report } from './models/Report.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    console.log('Connected to database for seeding...');

    // Drop old indexes if any from previous database projects
    try {
      await User.collection.dropIndexes();
    } catch (e) {
      // ignore
    }

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Skill.deleteMany({}),
      Slot.deleteMany({}),
      SwapRequest.deleteMany({}),
      Message.deleteMany({}),
      Report.deleteMany({}),
    ]);
    console.log('Cleared existing collections.');

    // 1. Create Categories
    const categoriesData = [
      { name: 'Web Development' },
      { name: 'Data Science & AI' },
      { name: 'Mobile App Development' },
      { name: 'UI/UX Design' },
      { name: 'Cloud & DevOps' },
      { name: 'Algorithms & Data Structures' },
      { name: 'Cybersecurity' },
      { name: 'Database Systems' },
    ];
    const categories = await Category.insertMany(categoriesData);
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name] = c._id;
    });
    console.log(`Created ${categories.length} categories.`);

    // 2. Create Admin and 10 Sample Members
    const usersData = [
      {
        firebaseUid: 'admin-seed-uid',
        name: 'Campus Admin',
        email: 'admin@skillswap.edu',
        role: 'admin',
        bio: 'University Information Systems administrator overseeing student skill swaps and platform safety.',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      },
      {
        firebaseUid: 'user-alex-uid',
        name: 'Alex Rivera',
        email: 'alex@student.edu',
        role: 'member',
        bio: 'Full-stack enthusiast experienced in HTML, CSS, and modern React. Eager to master Machine Learning foundations.',
        photoURL: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      },
      {
        firebaseUid: 'user-sophia-uid',
        name: 'Sophia Chen',
        email: 'sophia@student.edu',
        role: 'member',
        bio: 'Data Science sophomore proficient in Python, pandas, and data visualization. Looking to build clean web frontends.',
        photoURL: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      },
      {
        firebaseUid: 'user-marcus-uid',
        name: 'Marcus Johnson',
        email: 'marcus@student.edu',
        role: 'member',
        bio: 'Design student skilled in Figma prototyping, user empathy mapping, and design systems. Looking to learn mobile apps.',
        photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      {
        firebaseUid: 'user-elena-uid',
        name: 'Elena Rostova',
        email: 'elena@student.edu',
        role: 'member',
        bio: 'Competitive programmer tutoring in C++ and Algorithm complexity. Wanting to learn Docker and cloud deployment.',
        photoURL: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150',
      },
      {
        firebaseUid: 'user-david-uid',
        name: 'David Kim',
        email: 'david@student.edu',
        role: 'member',
        bio: 'iOS and Swift enthusiast who loves building responsive mobile user interfaces. Eager to connect with Node.js developers.',
        photoURL: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      },
      {
        firebaseUid: 'user-priya-uid',
        name: 'Priya Patel',
        email: 'priya@student.edu',
        role: 'member',
        bio: 'Cloud computing hobbyist experienced in Linux sysadmin, Docker, and CI/CD pipelines. Seeking UI/UX guidance.',
        photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      },
      {
        firebaseUid: 'user-liam-uid',
        name: 'Liam O\'Connor',
        email: 'liam@student.edu',
        role: 'member',
        bio: 'Junior interested in network defense, Wireshark, and Linux fundamentals. Looking to exchange for Python scripting.',
        photoURL: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
      },
      {
        firebaseUid: 'user-zoe-uid',
        name: 'Zoe Tanaka',
        email: 'zoe@student.edu',
        role: 'member',
        bio: 'Frontend builder comfortable with Tailwind CSS, accessible markup, and responsive components. Wanting backend skills.',
        photoURL: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      },
      {
        firebaseUid: 'user-daniel-uid',
        name: 'Daniel Santos',
        email: 'daniel@student.edu',
        role: 'member',
        bio: 'Database systems learner fluent in MongoDB Aggregation and relational indexing. Looking to learn React hooks.',
        photoURL: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
      },
      {
        firebaseUid: 'user-sara-uid',
        name: 'Sara Al-Mansoor',
        email: 'sara@student.edu',
        role: 'member',
        bio: 'Software engineering student with strong Git collaboration practices and unit testing habits. Looking to learn Figma.',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      },
    ];

    const users = await User.insertMany(usersData);
    console.log(`Created ${users.length} users (1 admin, 10 student members).`);

    const alex = users.find((u) => u.name === 'Alex Rivera');
    const sophia = users.find((u) => u.name === 'Sophia Chen');
    const marcus = users.find((u) => u.name === 'Marcus Johnson');
    const elena = users.find((u) => u.name === 'Elena Rostova');
    const david = users.find((u) => u.name === 'David Kim');
    const priya = users.find((u) => u.name === 'Priya Patel');
    const liam = users.find((u) => u.name === 'Liam O\'Connor');
    const zoe = users.find((u) => u.name === 'Zoe Tanaka');
    const daniel = users.find((u) => u.name === 'Daniel Santos');
    const sara = users.find((u) => u.name === 'Sara Al-Mansoor');

    // 3. Create Skills
    const skillsData = [
      {
        owner: alex._id,
        title: 'Modern React & Component Architecture',
        category: catMap['Web Development'],
        level: 'Intermediate',
        description: 'I can guide you through React 18, custom hooks, state management with Context, and building interactive web components.',
        wantedSkills: ['Python', 'Machine Learning', 'Data Analysis'],
      },
      {
        owner: alex._id,
        title: 'HTML5 & Responsive CSS Foundations',
        category: catMap['Web Development'],
        level: 'Beginner',
        description: 'Semantic markup, flexbox layout, CSS grid, and mobile-first responsive design best practices.',
        wantedSkills: ['Docker', 'Linux Commands'],
      },
      {
        owner: sophia._id,
        title: 'Python for Data Analysis with Pandas',
        category: catMap['Data Science & AI'],
        level: 'Intermediate',
        description: 'Data wrangling, cleaning dirty datasets, exploratory analysis with Pandas, and plotting with Matplotlib.',
        wantedSkills: ['React', 'JavaScript', 'CSS'],
      },
      {
        owner: sophia._id,
        title: 'Introduction to Machine Learning Models',
        category: catMap['Data Science & AI'],
        level: 'Beginner',
        description: 'Linear regression, classification, decision trees, and model evaluation using Scikit-Learn.',
        wantedSkills: ['Web Development', 'React'],
      },
      {
        owner: marcus._id,
        title: 'Figma UI/UX Prototyping & Wireframing',
        category: catMap['UI/UX Design'],
        level: 'Intermediate',
        description: 'Learn how to create interactive clickable prototypes, design reusable component variants, and organize design tokens.',
        wantedSkills: ['Swift', 'Mobile App Development', 'Flutter'],
      },
      {
        owner: elena._id,
        title: 'Data Structures & Algorithms in C++',
        category: catMap['Algorithms & Data Structures'],
        level: 'Advanced',
        description: 'Deep dive into binary trees, dynamic programming, graph traversal (BFS/DFS), and algorithmic time complexity analysis.',
        wantedSkills: ['Cloud & DevOps', 'Docker', 'Kubernetes'],
      },
      {
        owner: david._id,
        title: 'iOS App Development with SwiftUI',
        category: catMap['Mobile App Development'],
        level: 'Intermediate',
        description: 'Build native iOS interfaces, navigation stacks, and connect to JSON REST APIs using SwiftUI and Combine.',
        wantedSkills: ['Node.js', 'Express', 'Backend APIs'],
      },
      {
        owner: priya._id,
        title: 'Docker Containerization & Linux Basics',
        category: catMap['Cloud & DevOps'],
        level: 'Intermediate',
        description: 'Writing clean Dockerfiles, managing multi-container apps with docker-compose, and essential Bash terminal commands.',
        wantedSkills: ['Figma', 'UI/UX Design', 'Design Systems'],
      },
      {
        owner: liam._id,
        title: 'Network Packet Analysis & Wireshark',
        category: catMap['Cybersecurity'],
        level: 'Beginner',
        description: 'Understanding TCP/IP handshakes, DNS inspection, detecting plaintext traffic, and security reconnaissance basics.',
        wantedSkills: ['Python Scripting', 'Automation'],
      },
      {
        owner: zoe._id,
        title: 'Tailwind CSS & Responsive Layout Mastery',
        category: catMap['Web Development'],
        level: 'Intermediate',
        description: 'Rapid UI styling with Tailwind utility classes, custom design systems, responsive breakpoints, and dark mode theming.',
        wantedSkills: ['TypeScript', 'Testing', 'Jest'],
      },
      {
        owner: daniel._id,
        title: 'MongoDB Schema Design & Aggregation',
        category: catMap['Database Systems'],
        level: 'Intermediate',
        description: 'Structuring NoSQL collections, indexing strategies for performance, and building aggregation pipelines.',
        wantedSkills: ['React', 'Frontend Components'],
      },
      {
        owner: sara._id,
        title: 'Git Version Control & GitHub Team Workflows',
        category: catMap['Web Development'],
        level: 'Beginner',
        description: 'Mastering branching strategies, conflict resolution, pull request reviews, and interactive rebase.',
        wantedSkills: ['Figma', 'UI Design'],
      },
    ];

    const skills = await Skill.insertMany(skillsData);
    console.log(`Created ${skills.length} skills.`);

    // 4. Create Availability Slots for members
    const slotsData = [
      // Alex slots
      {
        user: alex._id,
        days: ['Monday', 'Wednesday'],
        startTime: '18:00',
        endTime: '20:00',
        repeat: 'weekly',
        status: 'booked', // Booked for swap with Sophia
      },
      {
        user: alex._id,
        days: ['Saturday'],
        startTime: '10:00',
        endTime: '12:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Sophia slots
      {
        user: sophia._id,
        days: ['Tuesday', 'Thursday'],
        startTime: '19:00',
        endTime: '21:00',
        repeat: 'weekly',
        status: 'free',
      },
      {
        user: sophia._id,
        days: ['Sunday'],
        startTime: '15:00',
        endTime: '17:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Marcus slots
      {
        user: marcus._id,
        days: ['Monday', 'Friday'],
        startTime: '16:00',
        endTime: '18:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Elena slots
      {
        user: elena._id,
        days: ['Wednesday', 'Saturday'],
        startTime: '14:00',
        endTime: '16:00',
        repeat: 'weekly',
        status: 'free',
      },
      // David slots
      {
        user: david._id,
        days: ['Thursday'],
        startTime: '17:00',
        endTime: '19:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Priya slots
      {
        user: priya._id,
        days: ['Monday', 'Wednesday', 'Friday'],
        startTime: '20:00',
        endTime: '22:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Liam slots
      {
        user: liam._id,
        days: ['Saturday'],
        startTime: '13:00',
        endTime: '15:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Zoe slots
      {
        user: zoe._id,
        days: ['Sunday'],
        startTime: '11:00',
        endTime: '13:00',
        repeat: 'weekly',
        status: 'free',
      },
      // Daniel slots
      {
        user: daniel._id,
        days: ['Tuesday'],
        startTime: '18:30',
        endTime: '20:30',
        repeat: 'weekly',
        status: 'free',
      },
      // Sara slots
      {
        user: sara._id,
        days: ['Thursday'],
        startTime: '15:00',
        endTime: '17:00',
        repeat: 'weekly',
        status: 'free',
      },
    ];

    const slots = await Slot.insertMany(slotsData);
    console.log(`Created ${slots.length} availability slots.`);

    // 5. Create Swap Requests & Sessions
    const alexReactSkill = skills.find((s) => s.title.includes('Modern React'));
    const sophiaPandasSkill = skills.find((s) => s.title.includes('Python for Data Analysis'));
    const marcusFigmaSkill = skills.find((s) => s.title.includes('Figma'));
    const priyaDockerSkill = skills.find((s) => s.title.includes('Docker'));
    const alexSlot = slots.find((sl) => sl.user.toString() === alex._id.toString() && sl.status === 'booked');
    const sophiaSlot = slots.find((sl) => sl.user.toString() === sophia._id.toString() && sl.status === 'free');

    const swap1 = await SwapRequest.create({
      from: sophia._id,
      to: alex._id,
      offeredSkill: sophiaPandasSkill._id,
      wantedSkill: alexReactSkill._id,
      slot: alexSlot._id,
      day: 'Monday',
      message: 'Hi Alex! I would love to learn React component architecture in exchange for Python data analysis.',
      status: 'accepted',
    });

    const swap2 = await SwapRequest.create({
      from: priya._id,
      to: marcus._id,
      offeredSkill: priyaDockerSkill._id,
      wantedSkill: marcusFigmaSkill._id,
      slot: slots.find((sl) => sl.user.toString() === marcus._id.toString())._id,
      day: 'Friday',
      message: 'Hello Marcus, I can teach you containerization with Docker if you can help me design a cleaner interface for my project.',
      status: 'pending',
    });

    const swap3 = await SwapRequest.create({
      from: alex._id,
      to: sophia._id,
      offeredSkill: alexReactSkill._id,
      wantedSkill: sophiaPandasSkill._id,
      slot: sophiaSlot._id,
      day: 'Tuesday',
      message: 'Great collaborating with you last month! Let us complete the pandas modules.',
      status: 'completed',
    });

    console.log('Created sample swap requests (accepted, pending, completed).');

    // 6. Messages for the accepted swap between Sophia and Alex
    await Message.insertMany([
      {
        swapRequest: swap1._id,
        sender: sophia._id,
        text: 'Hello Alex! Thanks for accepting the swap. Looking forward to our session this Monday.',
      },
      {
        swapRequest: swap1._id,
        sender: alex._id,
        text: 'Hey Sophia! Glad to connect. Have you already set up Node.js on your computer?',
      },
      {
        swapRequest: swap1._id,
        sender: sophia._id,
        text: 'Yes, Node v20 is installed and I also have VS Code ready.',
      },
      {
        swapRequest: swap1._id,
        sender: alex._id,
        text: 'Awesome. We will start with JSX syntax and simple useState counters!',
      },
    ]);
    console.log('Created sample chat messages.');

    // 7. Create a Sample Report for Admin to review
    await Report.create({
      reporter: daniel._id,
      targetType: 'skill',
      targetId: priyaDockerSkill._id,
      reason: 'Contains an outdated link in description that redirects to 404.',
      status: 'open',
    });
    console.log('Created sample report for administrative review.');

    console.log('--- DATABASE SEEDING COMPLETED SUCCESSFULLY ---');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
};

seedData();
