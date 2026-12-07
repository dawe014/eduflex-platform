require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcrypt");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

async function main() {
  try {
    // ============================================================
    // CLEAR EXISTING DATA
    // ============================================================
    await db.userProgress.deleteMany();
    await db.review.deleteMany();
    await db.wishlist.deleteMany();
    await db.enrollment.deleteMany();
    await db.lesson.deleteMany();
    await db.chapter.deleteMany();
    await db.course.deleteMany();
    await db.category.deleteMany();
    await db.contactMessage.deleteMany();
    await db.setting.deleteMany();
    await db.session.deleteMany();
    await db.account.deleteMany();
    await db.user.deleteMany();
    console.log("🧹 Previous data cleared.");

    // ============================================================
    // HELPER: hash password
    // ============================================================
    const hash = (pw: string): Promise<string> => bcrypt.hash(pw, 10);

    // ============================================================
    // SEED USERS
    // ============================================================
    const adminPassword = await hash("demo123");
    const instructorPassword = await hash("Instructor123!");
    const studentPassword = await hash("Student123!");

    const admin = await db.user.create({
      data: {
        name: "Demo Admin",
        email: "demo@eduflex.com",
        emailVerified: new Date(),
        hashedPassword: adminPassword,
        role: "ADMIN",
        bio: "Platform administrator and founder of EduFlex.",
        notifications: {
          email: true,
          push: true,
          newEnrollments: true,
          newReviews: true,
        },
      },
    });
    console.log(`👑 Admin created: ${admin.email}`);

    const instructor1 = await db.user.create({
      data: {
        name: "Sarah Johnson",
        email: "sarah.instructor@eduflex.test",
        emailVerified: new Date(),
        hashedPassword: instructorPassword,
        role: "INSTRUCTOR",
        bio: "Full-stack developer with 10+ years of experience in React, Next.js, and Node.js. Passionate about teaching modern web development.",
        notifications: { email: true, push: true, newEnrollments: true },
      },
    });

    const instructor2 = await db.user.create({
      data: {
        name: "Michael Chen",
        email: "michael.instructor@eduflex.test",
        emailVerified: new Date(),
        hashedPassword: instructorPassword,
        role: "INSTRUCTOR",
        bio: "Data scientist and machine learning engineer. Former Google engineer with expertise in Python, TensorFlow, and statistical modeling.",
        notifications: { email: true, push: true, newEnrollments: true },
      },
    });

    const instructor3 = await db.user.create({
      data: {
        name: "Emily Rodriguez",
        email: "emily.instructor@eduflex.test",
        emailVerified: new Date(),
        hashedPassword: instructorPassword,
        role: "INSTRUCTOR",
        bio: "Senior UI/UX designer with a decade of experience designing products for startups and Fortune 500 companies.",
        notifications: { email: true, push: true, newEnrollments: true },
      },
    });

    console.log(
      `👨‍🏫 Instructors created: ${instructor1.email}, ${instructor2.email}, ${instructor3.email}`,
    );

    const studentData = [
      {
        name: "Alice Williams",
        email: "alice@student.test",
        bio: "Aspiring web developer learning full-stack technologies.",
      },
      {
        name: "Bob Martinez",
        email: "bob@student.test",
        bio: "Career switcher from marketing to data science.",
      },
      {
        name: "Carol Thompson",
        email: "carol@student.test",
        bio: "Design enthusiast exploring UI/UX principles.",
      },
      {
        name: "David Kim",
        email: "david@student.test",
        bio: "Computer science student passionate about programming.",
      },
      {
        name: "Eva Müller",
        email: "eva@student.test",
        bio: "Frontend developer expanding into full-stack.",
      },
      {
        name: "Frank Okafor",
        email: "frank@student.test",
        bio: "Backend developer interested in TypeScript and Prisma.",
      },
      {
        name: "Grace Lee",
        email: "grace@student.test",
        bio: "Product manager learning technical skills.",
      },
      {
        name: "Henry Davis",
        email: "henry@student.test",
        bio: "Recent graduate looking to build practical skills.",
      },
    ];

    const students: any[] = [];
    for (const s of studentData) {
      const student = await db.user.create({
        data: {
          name: s.name,
          email: s.email,
          emailVerified: new Date(),
          hashedPassword: studentPassword,
          role: "STUDENT",
          bio: s.bio,
          notifications: { email: true, push: false },
        },
      });
      students.push(student);
    }
    console.log(`🎓 ${students.length} students created.`);

    const newUser = await db.user.create({
      data: {
        name: "New User",
        email: "newuser@eduflex.test",
        hashedPassword: await hash("NewUser123!"),
        role: "NEW_USER",
      },
    });
    console.log(`🆕 New user created: ${newUser.email}`);

    // ============================================================
    // SEED CATEGORIES
    // ============================================================
    const categoryNames = [
      "Web Development",
      "Data Science",
      "UI/UX Design",
      "Marketing",
      "Finance & Accounting",
      "Programming",
      "Design",
      "Cloud Computing",
      "Mobile Development",
      "Machine Learning",
    ];

    await db.category.createMany({
      data: categoryNames.map((name) => ({ name })),
    });

    const categories: Record<string, any> = {};
    for (const name of categoryNames) {
      const cat = await db.category.findUnique({ where: { name } });
      categories[name] = cat;
    }
    console.log("✅ Seeded categories successfully.");

    // ============================================================
    // SEED COURSES
    // ============================================================
    const courses: any[] = [];

    const nextJsCourse = await db.course.create({
      data: {
        instructorId: instructor1.id,
        categoryId: categories["Web Development"].id,
        title: "The Ultimate Next.js 14 Course",
        description:
          "Master full-stack development with Next.js 14, building production-ready applications with modern tools and best practices.",
        imageUrl: "/images/course-nextjs.jpg",
        price: 49.99,
        isPublished: true,
        learnings: [
          "Develop full-stack applications using Next.js 14",
          "Leverage Server and Client Components effectively",
          "Implement secure authentication with NextAuth.js",
          "Integrate Prisma for type-safe database operations",
          "Deploy applications to Vercel with CI/CD pipelines",
          "Handle file uploads and process payments with Stripe",
          "Optimize performance with ISR and SSG",
        ],
        requirements: [
          "Basic knowledge of HTML, CSS, and JavaScript",
          "Familiarity with React (components, props, state, hooks)",
          "Node.js basics and npm/yarn package management",
        ],
        includes: [
          "15 hours of on-demand HD video content",
          "Downloadable source code and project templates",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile, tablet, and TV",
          "Exclusive community access for Q&A",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Getting Started",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "Course Introduction and Overview",
                    description:
                      "Get an overview of the course structure, objectives, and what you'll build.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=intro_nextjs",
                    duration: "10:30",
                  },
                  {
                    title: "Setting Up Your Development Environment",
                    description:
                      "Install Node.js, VS Code, and set up a Next.js project.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=setup_nextjs",
                    duration: "15:45",
                  },
                  {
                    title: "Next.js Project Structure",
                    description:
                      "Explore the Next.js file structure and key configuration files.",
                    position: 3,
                    isPublished: true,
                    isFree: true,
                    duration: "12:00",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Core Concepts",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Understanding Server Components",
                    description:
                      "Learn how Server Components work and their benefits in Next.js.",
                    position: 1,
                    isPublished: true,
                    videoUrl:
                      "https://www.youtube.com/watch?v=server_components",
                    duration: "20:15",
                  },
                  {
                    title: "Routing with App Router",
                    description:
                      "Master the App Router for dynamic and static routing in Next.js.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=app_router",
                    duration: "18:50",
                  },
                  {
                    title: "Dynamic Routes and API Routes",
                    description:
                      "Create dynamic routes and serverless API endpoints in Next.js.",
                    position: 3,
                    isPublished: true,
                    duration: "15:20",
                  },
                ],
              },
            },
            {
              title: "Chapter 3: Advanced Features",
              position: 3,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Authentication with NextAuth.js",
                    description:
                      "Implement secure user authentication using NextAuth.js.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=nextauth",
                    duration: "25:00",
                  },
                  {
                    title: "Integrating Prisma ORM",
                    description:
                      "Connect your Next.js app to a database using Prisma.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=prisma_intro",
                    duration: "22:30",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(nextJsCourse);
    console.log(`📚 Created course: ${nextJsCourse.title}`);

    const tsCourse = await db.course.create({
      data: {
        instructorId: instructor1.id,
        categoryId: categories["Programming"].id,
        title: "Advanced TypeScript for Professionals",
        description:
          "Elevate your TypeScript expertise with advanced techniques for building scalable and maintainable applications.",
        imageUrl: "/images/course-ts.jpg",
        price: 39.99,
        isPublished: true,
        learnings: [
          "Master advanced TypeScript types and interfaces",
          "Implement generic types and conditional types",
          "Use TypeScript with React and Node.js",
          "Write type-safe APIs with Express",
          "Optimize TypeScript for large codebases",
          "Debug complex TypeScript errors effectively",
        ],
        requirements: [
          "Basic JavaScript knowledge",
          "Familiarity with TypeScript basics",
          "Experience with Node.js or React is a plus",
        ],
        includes: [
          "10 hours of on-demand video",
          "Downloadable code examples and cheat sheets",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
          "Exclusive TypeScript community access",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: TypeScript Fundamentals",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "Introduction to TypeScript",
                    description:
                      "Understand the basics of TypeScript and its benefits.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=ts_intro",
                    duration: "12:20",
                  },
                  {
                    title: "Setting Up TypeScript",
                    description:
                      "Install TypeScript and configure your development environment.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=ts_setup",
                    duration: "10:00",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Advanced Types",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Generics and Conditional Types",
                    description:
                      "Learn to use generics and conditional types for flexible code.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=ts_generics",
                    duration: "18:40",
                  },
                  {
                    title: "Utility Types and Mapped Types",
                    description:
                      "Explore TypeScript's utility and mapped types for advanced typing.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=ts_utility",
                    duration: "15:25",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(tsCourse);
    console.log(`📚 Created course: ${tsCourse.title}`);

    const prismaCourse = await db.course.create({
      data: {
        instructorId: instructor1.id,
        categoryId: categories["Programming"].id,
        title: "Mastering Prisma ORM",
        description:
          "Learn to build efficient, type-safe database applications using Prisma ORM with real-world projects.",
        imageUrl: "/images/course-prisma.jpg",
        price: 29.99,
        isPublished: true,
        learnings: [
          "Set up Prisma with various databases",
          "Write type-safe database queries",
          "Handle database migrations with Prisma Migrate",
          "Integrate Prisma with Express and Next.js",
          "Optimize database performance",
          "Implement real-time features with Prisma",
        ],
        requirements: [
          "Basic JavaScript or TypeScript knowledge",
          "Familiarity with Node.js",
          "Basic understanding of relational databases",
        ],
        includes: [
          "8 hours of on-demand video",
          "Downloadable project files",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Prisma Basics",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "What is Prisma?",
                    description:
                      "Introduction to Prisma ORM and its role in modern development.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=prisma_basics",
                    duration: "10:00",
                  },
                  {
                    title: "Setting Up Prisma",
                    description:
                      "Configure Prisma with your database and Node.js project.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=prisma_setup",
                    duration: "12:15",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Advanced Prisma",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Database Migrations",
                    description:
                      "Learn to manage schema changes with Prisma Migrate.",
                    position: 1,
                    isPublished: true,
                    videoUrl:
                      "https://www.youtube.com/watch?v=prisma_migrations",
                    duration: "15:30",
                  },
                  {
                    title: "Prisma with REST APIs",
                    description: "Build REST APIs with Prisma and Express.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=prisma_rest",
                    duration: "20:00",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(prismaCourse);
    console.log(`📚 Created course: ${prismaCourse.title}`);

    const uiuxCourse = await db.course.create({
      data: {
        instructorId: instructor3.id,
        categoryId: categories["UI/UX Design"].id,
        title: "Complete UI/UX Design Bootcamp",
        description:
          "Master UI/UX design principles, tools, and workflows to create user-friendly, visually appealing interfaces.",
        imageUrl: "/images/course-uiux.jpg",
        price: 34.99,
        isPublished: true,
        learnings: [
          "Understand core UI/UX design principles",
          "Create wireframes and prototypes with Figma",
          "Conduct user research and usability testing",
          "Design responsive interfaces for web and mobile",
          "Collaborate with developers for implementation",
          "Build a professional design portfolio",
        ],
        requirements: [
          "No prior design experience required",
          "Basic computer literacy",
          "Access to Figma or similar design tools",
        ],
        includes: [
          "12 hours of on-demand video",
          "Downloadable design assets and templates",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
          "Exclusive design community access",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Introduction to UI/UX",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "What is UI/UX Design?",
                    description:
                      "Learn the fundamentals of UI/UX design and its importance.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=uiux_intro",
                    duration: "8:45",
                  },
                  {
                    title: "Setting Up Figma",
                    description:
                      "Install and configure Figma for UI/UX design projects.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=figma_setup",
                    duration: "10:30",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Design Fundamentals",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Color Theory and Typography",
                    description:
                      "Explore color theory and typography for effective designs.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=uiux_colors",
                    duration: "15:00",
                  },
                  {
                    title: "Creating Wireframes",
                    description:
                      "Learn to create wireframes for web and mobile interfaces.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=uiux_wireframes",
                    duration: "12:20",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(uiuxCourse);
    console.log(`📚 Created course: ${uiuxCourse.title}`);

    const dataScienceCourse = await db.course.create({
      data: {
        instructorId: instructor2.id,
        categoryId: categories["Data Science"].id,
        title: "Python for Data Science",
        description:
          "Learn Python programming for data analysis, visualization, and machine learning with real-world datasets.",
        imageUrl: "/images/course-datascience.jpg",
        price: 44.99,
        isPublished: true,
        learnings: [
          "Master Python for data analysis",
          "Work with Pandas and NumPy for data manipulation",
          "Create stunning visualizations with Matplotlib and Seaborn",
          "Build machine learning models with Scikit-learn",
          "Handle large datasets efficiently",
          "Apply data science techniques to real-world problems",
        ],
        requirements: [
          "Basic programming knowledge",
          "Familiarity with Python basics is a plus",
          "A computer with Python installed",
        ],
        includes: [
          "14 hours of on-demand video",
          "Downloadable datasets and notebooks",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Python Basics for Data Science",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "Introduction to Data Science",
                    description:
                      "Understand the role of Python in data science workflows.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl:
                      "https://www.youtube.com/watch?v=datascience_intro",
                    duration: "10:00",
                  },
                  {
                    title: "Setting Up Python Environment",
                    description:
                      "Install Python, Jupyter, and essential data science libraries.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=python_setup",
                    duration: "12:00",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Data Analysis with Pandas",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Pandas DataFrames and Series",
                    description:
                      "Learn to manipulate data using Pandas DataFrames and Series.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=pandas_intro",
                    duration: "15:30",
                  },
                  {
                    title: "Data Cleaning and Preparation",
                    description:
                      "Master techniques for cleaning and preparing datasets.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=data_cleaning",
                    duration: "18:00",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(dataScienceCourse);
    console.log(`📚 Created course: ${dataScienceCourse.title}`);

    const mlCourse = await db.course.create({
      data: {
        instructorId: instructor2.id,
        categoryId: categories["Machine Learning"].id,
        title: "Machine Learning A-Z: Hands-On Python",
        description:
          "A comprehensive, hands-on guide to machine learning using Python, scikit-learn, and TensorFlow with real datasets.",
        imageUrl: "/images/course-ml.jpg",
        price: 59.99,
        isPublished: true,
        learnings: [
          "Understand supervised and unsupervised learning",
          "Build regression and classification models",
          "Use scikit-learn and TensorFlow effectively",
          "Evaluate and tune machine learning models",
          "Deploy ML models to production",
          "Work with real-world datasets",
        ],
        requirements: [
          "Basic Python programming",
          "High school level math",
          "No prior machine learning experience needed",
        ],
        includes: [
          "20 hours of on-demand video",
          "Downloadable datasets and notebooks",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: ML Fundamentals",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "What is Machine Learning?",
                    description:
                      "Understand the core concepts and types of machine learning.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=ml_intro",
                    duration: "11:20",
                  },
                  {
                    title: "Setting Up Your ML Environment",
                    description:
                      "Install Python, scikit-learn, TensorFlow, and Jupyter.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=ml_setup",
                    duration: "13:00",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Supervised Learning",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Linear Regression",
                    description:
                      "Learn linear regression and implement it from scratch.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=ml_linreg",
                    duration: "20:00",
                  },
                  {
                    title: "Logistic Regression",
                    description:
                      "Build a logistic regression classifier for binary classification.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=ml_logreg",
                    duration: "18:30",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(mlCourse);
    console.log(`📚 Created course: ${mlCourse.title}`);

    const mobileCourse = await db.course.create({
      data: {
        instructorId: instructor1.id,
        categoryId: categories["Mobile Development"].id,
        title: "React Native: Build iOS & Android Apps",
        description:
          "Build cross-platform mobile apps for iOS and Android using React Native and Expo.",
        imageUrl: "/images/course-reactnative.jpg",
        price: 42.99,
        isPublished: true,
        learnings: [
          "Build cross-platform mobile apps with React Native",
          "Use Expo for rapid development and testing",
          "Implement navigation with React Navigation",
          "Integrate REST APIs and local storage",
          "Publish apps to App Store and Google Play",
          "Handle push notifications and deep linking",
        ],
        requirements: [
          "Basic React knowledge",
          "JavaScript fundamentals",
          "A computer with Node.js installed",
        ],
        includes: [
          "16 hours of on-demand video",
          "Downloadable source code",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Getting Started with React Native",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "Introduction to React Native",
                    description:
                      "Understand what React Native is and how it works.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=rn_intro",
                    duration: "10:00",
                  },
                  {
                    title: "Setting Up Expo",
                    description:
                      "Install Expo and create your first React Native app.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=expo_setup",
                    duration: "12:30",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Building Your First App",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "Core Components",
                    description:
                      "Learn about View, Text, Image, and other core components.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=rn_core",
                    duration: "18:00",
                  },
                  {
                    title: "Styling in React Native",
                    description: "Style your app using StyleSheet and flexbox.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=rn_styling",
                    duration: "15:00",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(mobileCourse);
    console.log(`📚 Created course: ${mobileCourse.title}`);

    const cloudCourse = await db.course.create({
      data: {
        instructorId: instructor2.id,
        categoryId: categories["Cloud Computing"].id,
        title: "AWS Cloud Practitioner Essentials",
        description:
          "Prepare for the AWS Cloud Practitioner certification and learn core AWS services and best practices.",
        imageUrl: "/images/course-aws.jpg",
        price: 54.99,
        isPublished: true,
        learnings: [
          "Understand AWS core services and pricing",
          "Deploy applications on EC2 and S3",
          "Configure IAM for secure access",
          "Use RDS, Lambda, and CloudFront",
          "Monitor and optimize costs",
          "Prepare for the AWS Cloud Practitioner exam",
        ],
        requirements: [
          "Basic IT knowledge",
          "No prior AWS experience required",
          "Access to an AWS free tier account",
        ],
        includes: [
          "12 hours of on-demand video",
          "Practice exams and quizzes",
          "Certificate of completion",
          "Lifetime access to course materials",
          "Access on mobile and TV",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: AWS Fundamentals",
              position: 1,
              isPublished: true,
              isFree: true,
              lessons: {
                create: [
                  {
                    title: "Introduction to AWS",
                    description:
                      "Overview of AWS and the cloud computing landscape.",
                    position: 1,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=aws_intro",
                    duration: "9:30",
                  },
                  {
                    title: "Setting Up Your AWS Account",
                    description: "Create and secure an AWS free tier account.",
                    position: 2,
                    isPublished: true,
                    isFree: true,
                    videoUrl: "https://www.youtube.com/watch?v=aws_setup",
                    duration: "11:00",
                  },
                ],
              },
            },
            {
              title: "Chapter 2: Core AWS Services",
              position: 2,
              isPublished: true,
              lessons: {
                create: [
                  {
                    title: "EC2 and S3",
                    description: "Learn to use EC2 instances and S3 storage.",
                    position: 1,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=aws_ec2_s3",
                    duration: "20:00",
                  },
                  {
                    title: "IAM and Security",
                    description:
                      "Understand IAM users, roles, and policies for secure access.",
                    position: 2,
                    isPublished: true,
                    videoUrl: "https://www.youtube.com/watch?v=aws_iam",
                    duration: "17:45",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(cloudCourse);
    console.log(`📚 Created course: ${cloudCourse.title}`);

    const marketingCourse = await db.course.create({
      data: {
        instructorId: instructor3.id,
        categoryId: categories["Marketing"].id,
        title: "Digital Marketing Masterclass",
        description:
          "Learn SEO, social media marketing, email campaigns, and paid advertising to grow any business online.",
        imageUrl: "/images/course-marketing.jpg",
        price: 36.99,
        isPublished: false,
        learnings: [
          "Master SEO and content marketing",
          "Run effective social media campaigns",
          "Build email marketing funnels",
          "Manage Google and Facebook ads",
          "Analyze marketing performance with analytics",
        ],
        requirements: [
          "No prior marketing experience needed",
          "Basic computer literacy",
        ],
        includes: [
          "10 hours of on-demand video",
          "Downloadable templates and checklists",
          "Certificate of completion",
        ],
        chapters: {
          create: [
            {
              title: "Chapter 1: Marketing Foundations",
              position: 1,
              isPublished: false,
              lessons: {
                create: [
                  {
                    title: "Marketing Fundamentals",
                    description:
                      "Learn the core principles of digital marketing.",
                    position: 1,
                    isPublished: false,
                    duration: "12:00",
                  },
                ],
              },
            },
          ],
        },
      },
      include: {
        chapters: {
          include: { lessons: true },
          orderBy: { position: "asc" },
        },
      },
    });
    courses.push(marketingCourse);
    console.log(`📚 Created draft course: ${marketingCourse.title}`);

    // ============================================================
    // SEED ENROLLMENTS
    // ============================================================
    const enrollmentPlan = [
      { student: students[0], course: nextJsCourse, daysAgo: 30 },
      { student: students[0], course: tsCourse, daysAgo: 20 },
      { student: students[0], course: prismaCourse, daysAgo: 10 },
      { student: students[1], course: dataScienceCourse, daysAgo: 25 },
      { student: students[1], course: mlCourse, daysAgo: 15 },
      { student: students[1], course: cloudCourse, daysAgo: 5 },
      { student: students[2], course: uiuxCourse, daysAgo: 40 },
      { student: students[2], course: nextJsCourse, daysAgo: 12 },
      { student: students[3], course: tsCourse, daysAgo: 35 },
      { student: students[3], course: prismaCourse, daysAgo: 18 },
      { student: students[3], course: mobileCourse, daysAgo: 8 },
      { student: students[4], course: nextJsCourse, daysAgo: 22 },
      { student: students[4], course: uiuxCourse, daysAgo: 14 },
      { student: students[4], course: mobileCourse, daysAgo: 6 },
      { student: students[5], course: tsCourse, daysAgo: 28 },
      { student: students[5], course: prismaCourse, daysAgo: 16 },
      { student: students[5], course: cloudCourse, daysAgo: 4 },
      { student: students[6], course: dataScienceCourse, daysAgo: 20 },
      { student: students[6], course: mlCourse, daysAgo: 9 },
      { student: students[7], course: nextJsCourse, daysAgo: 7 },
      { student: students[7], course: uiuxCourse, daysAgo: 3 },
    ];

    const enrollments: any[] = [];
    for (const plan of enrollmentPlan) {
      const enrollment = await db.enrollment.create({
        data: {
          userId: plan.student.id,
          courseId: plan.course.id,
          createdAt: new Date(Date.now() - plan.daysAgo * 24 * 60 * 60 * 1000),
        },
      });
      enrollments.push(enrollment);
    }
    console.log(`📝 Created ${enrollments.length} enrollments.`);

    // ============================================================
    // SEED USER PROGRESS
    // ============================================================
    function getLessons(course: any): any[] {
      const lessons: any[] = [];
      for (const ch of course.chapters) {
        for (const lesson of ch.lessons) {
          lessons.push(lesson);
        }
      }
      return lessons;
    }

    async function seedProgress(
      student: any,
      course: any,
      completedCount: number,
      skippedIndices: number[] = [],
    ): Promise<any[]> {
      const lessons = getLessons(course);
      const progressRecords: any[] = [];
      let completed = 0;
      for (let i = 0; i < lessons.length; i++) {
        if (completed >= completedCount) break;
        if (skippedIndices.includes(i)) continue;
        const record = await db.userProgress.create({
          data: {
            userId: student.id,
            lessonId: lessons[i].id,
            isCompleted: true,
          },
        });
        progressRecords.push(record);
        completed++;
      }
      return progressRecords;
    }

    await seedProgress(students[0], nextJsCourse, 4);
    await seedProgress(students[0], tsCourse, 2);
    await seedProgress(students[0], prismaCourse, 1);
    await seedProgress(students[1], dataScienceCourse, 3);
    await seedProgress(students[1], mlCourse, 1);
    await seedProgress(students[2], uiuxCourse, 3);
    await seedProgress(students[2], nextJsCourse, 1);
    await seedProgress(students[3], tsCourse, 4);
    await seedProgress(students[3], prismaCourse, 2);
    await seedProgress(students[3], mobileCourse, 1);
    await seedProgress(students[4], nextJsCourse, 2);
    await seedProgress(students[4], uiuxCourse, 2);
    await seedProgress(students[5], tsCourse, 3);
    await seedProgress(students[5], prismaCourse, 2);
    await seedProgress(students[6], dataScienceCourse, 1);
    await seedProgress(students[7], uiuxCourse, 1);

    console.log("📊 Seeded user progress for students.");

    // ============================================================
    // SEED REVIEWS
    // ============================================================
    const reviewData = [
      {
        userId: students[0].id,
        courseId: nextJsCourse.id,
        rating: 5,
        comment:
          "Absolutely fantastic course! Sarah explains everything clearly and the projects are very practical. Highly recommend.",
        daysAgo: 20,
      },
      {
        userId: students[2].id,
        courseId: nextJsCourse.id,
        rating: 4,
        comment:
          "Great content and well-structured. Would love more advanced deployment topics, but overall excellent.",
        daysAgo: 8,
      },
      {
        userId: students[4].id,
        courseId: nextJsCourse.id,
        rating: 5,
        comment:
          "The best Next.js course I've taken. The authentication and Prisma sections alone are worth the price.",
        daysAgo: 5,
      },
      {
        userId: students[0].id,
        courseId: tsCourse.id,
        rating: 5,
        comment:
          "This course took my TypeScript skills to the next level. The generics and conditional types sections are gold.",
        daysAgo: 15,
      },
      {
        userId: students[3].id,
        courseId: tsCourse.id,
        rating: 5,
        comment:
          "Perfect for intermediate developers wanting to master TypeScript. Clear explanations and great examples.",
        daysAgo: 25,
      },
      {
        userId: students[5].id,
        courseId: tsCourse.id,
        rating: 4,
        comment:
          "Very good content. Some sections were a bit fast, but rewatching helped. Highly recommended.",
        daysAgo: 10,
      },
      {
        userId: students[0].id,
        courseId: prismaCourse.id,
        rating: 5,
        comment:
          "Prisma is a game-changer and this course teaches it perfectly. The migrations and REST API sections are excellent.",
        daysAgo: 5,
      },
      {
        userId: students[3].id,
        courseId: prismaCourse.id,
        rating: 4,
        comment:
          "Good practical course. Would like more on real-time features but the fundamentals are solid.",
        daysAgo: 12,
      },
      {
        userId: students[2].id,
        courseId: uiuxCourse.id,
        rating: 5,
        comment:
          "Emily is an amazing instructor! The design principles and Figma workflows are explained so well. Loved it.",
        daysAgo: 30,
      },
      {
        userId: students[4].id,
        courseId: uiuxCourse.id,
        rating: 5,
        comment:
          "Highly recommend for anyone starting in UI/UX. The wireframing section is very thorough.",
        daysAgo: 10,
      },
      {
        userId: students[1].id,
        courseId: dataScienceCourse.id,
        rating: 5,
        comment:
          "Michael is a fantastic data science instructor. The Pandas and data cleaning sections are extremely practical.",
        daysAgo: 18,
      },
      {
        userId: students[6].id,
        courseId: dataScienceCourse.id,
        rating: 4,
        comment:
          "Great intro to data science with Python. The pace is good and the examples are relevant.",
        daysAgo: 7,
      },
      {
        userId: students[1].id,
        courseId: mlCourse.id,
        rating: 5,
        comment:
          "Comprehensive and well-taught. The hands-on approach with real datasets makes learning ML much easier.",
        daysAgo: 8,
      },
      {
        userId: students[5].id,
        courseId: cloudCourse.id,
        rating: 4,
        comment:
          "Good preparation for the Cloud Practitioner exam. Covers all the key AWS services.",
        daysAgo: 3,
      },
    ];

    for (const r of reviewData) {
      await db.review.create({
        data: {
          userId: r.userId,
          courseId: r.courseId,
          rating: r.rating,
          comment: r.comment,
          createdAt: new Date(Date.now() - r.daysAgo * 24 * 60 * 60 * 1000),
        },
      });
    }

    // One reported review for testing moderation
    await db.review.create({
      data: {
        userId: students[7].id,
        courseId: mobileCourse.id,
        rating: 1,
        comment: "This course was not what I expected. Too basic.",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isReported: true,
        reportReason: "Inappropriate language or content",
      },
    });
    console.log(`⭐ Created ${reviewData.length + 1} reviews (1 reported).`);

    // ============================================================
    // SEED WISHLIST
    // ============================================================
    const wishlistData = [
      { userId: students[0].id, courseId: mlCourse.id },
      { userId: students[0].id, courseId: cloudCourse.id },
      { userId: students[1].id, courseId: nextJsCourse.id },
      { userId: students[2].id, courseId: tsCourse.id },
      { userId: students[2].id, courseId: prismaCourse.id },
      { userId: students[3].id, courseId: nextJsCourse.id },
      { userId: students[4].id, courseId: mlCourse.id },
      { userId: students[5].id, courseId: nextJsCourse.id },
      { userId: students[6].id, courseId: uiuxCourse.id },
      { userId: students[7].id, courseId: dataScienceCourse.id },
    ];

    await db.wishlist.createMany({ data: wishlistData });
    console.log(`💝 Created ${wishlistData.length} wishlist items.`);

    // ============================================================
    // SEED CONTACT MESSAGES
    // ============================================================
    await db.contactMessage.createMany({
      data: [
        {
          name: "Alice Williams",
          email: "alice@student.test",
          subject: "Question about Next.js course",
          message:
            "Hi, I'm enrolled in the Next.js course and I have a question about the authentication section. Could you clarify how to handle refresh tokens?",
          status: "UNREAD",
          userId: students[0].id,
        },
        {
          name: "John Doe",
          email: "john.doe@example.com",
          subject: "Partnership inquiry",
          message:
            "Hello, I represent a coding bootcamp and we're interested in partnering with EduFlex. Please reach out to discuss.",
          status: "UNREAD",
        },
        {
          name: "Bob Martinez",
          email: "bob@student.test",
          subject: "Certificate issue",
          message:
            "I completed the Python for Data Science course but haven't received my certificate yet. Can you help?",
          status: "READ",
          userId: students[1].id,
        },
        {
          name: "Jane Smith",
          email: "jane.smith@example.com",
          subject: "Bug report",
          message:
            "I found a bug in the course player. The video doesn't resume from where I left off. Please fix.",
          status: "ARCHIVED",
        },
      ],
    });
    console.log("📬 Created contact messages.");

    // ============================================================
    // SEED SETTINGS
    // ============================================================
    await db.setting.createMany({
      data: [
        { key: "site_name", value: "EduFlex" },
        {
          key: "site_description",
          value:
            "EduFlex is a modern learning platform for web development, data science, and design.",
        },
        { key: "allow_registrations", value: true },
        { key: "default_currency", value: "USD" },
        { key: "support_email", value: "support@eduflex.com" },
        {
          key: "featured_courses",
          value: [nextJsCourse.id, dataScienceCourse.id, mlCourse.id],
        },
        { key: "maintenance_mode", value: false },
      ],
    });
    console.log("⚙️ Created platform settings.");

    // ============================================================
    // DONE
    // ============================================================
    console.log("\n🎉 Success! Database has been fully seeded.");
    console.log("\n==========================================");
    console.log("  LOGIN CREDENTIALS");
    console.log("==========================================");
    console.log("  Admin:");
    console.log("    Email:    demo@eduflex.com");
    console.log("    Password: demo123");
    console.log("  Instructors:");
    console.log("    sarah.instructor@eduflex.test  / Instructor123!");
    console.log("    michael.instructor@eduflex.test / Instructor123!");
    console.log("    emily.instructor@eduflex.test   / Instructor123!");
    console.log("  Students:");
    console.log("    alice@student.test   / Student123!");
    console.log("    bob@student.test     / Student123!");
    console.log("    carol@student.test   / Student123!");
    console.log("    david@student.test   / Student123!");
    console.log("    eva@student.test     / Student123!");
    console.log("    frank@student.test   / Student123!");
    console.log("    grace@student.test   / Student123!");
    console.log("    henry@student.test   / Student123!");
    console.log("==========================================\n");
  } catch (error) {
    console.error("❌ Error seeding the database:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
