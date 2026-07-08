// Seed script - run with: pnpm --filter @workspace/api-server exec tsx src/seed.ts
import bcrypt from "bcryptjs";
import {
  db,
  organizationsTable,
  usersTable,
  coursesTable,
  lessonsTable,
  quizzesTable,
  questionsTable,
  answersTable,
  enrollmentsTable,
  progressTable,
  certificatesTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Starting LearnFlow seed...");

  // Clean up existing demo data
  await db.delete(certificatesTable);
  await db.delete(enrollmentsTable);
  await db.delete(answersTable);
  await db.delete(questionsTable);
  await db.delete(quizzesTable);
  await db.delete(lessonsTable);
  await db.delete(coursesTable);
  await db.delete(usersTable);
  await db.delete(organizationsTable);

  console.log("✓ Cleared existing data");

  // Create organization
  const [org] = await db
    .insert(organizationsTable)
    .values({
      name: "Acme Academy",
      slug: "acme-academy",
      logoUrl: null,
    })
    .returning();

  console.log(`✓ Created organization: ${org.name}`);

  // Hash password
  const passwordHash = await bcrypt.hash("Demo123!", 10);

  // Create users
  const [admin] = await db
    .insert(usersTable)
    .values({
      email: "admin@learnflow.com",
      passwordHash,
      firstName: "Alex",
      lastName: "Admin",
      role: "ADMIN",
      organizationId: org.id,
    })
    .returning();

  const [instructor] = await db
    .insert(usersTable)
    .values({
      email: "teacher@learnflow.com",
      passwordHash,
      firstName: "Sam",
      lastName: "Teacher",
      role: "INSTRUCTOR",
      organizationId: org.id,
    })
    .returning();

  const [student] = await db
    .insert(usersTable)
    .values({
      email: "student@learnflow.com",
      passwordHash,
      firstName: "Jordan",
      lastName: "Student",
      role: "STUDENT",
      organizationId: org.id,
    })
    .returning();

  // Extra students for realistic analytics
  await db.insert(usersTable).values([
    {
      email: "alice@learnflow.com",
      passwordHash,
      firstName: "Alice",
      lastName: "Johnson",
      role: "STUDENT",
      organizationId: org.id,
    },
    {
      email: "bob@learnflow.com",
      passwordHash,
      firstName: "Bob",
      lastName: "Smith",
      role: "STUDENT",
      organizationId: org.id,
    },
  ]);

  console.log("✓ Created users (admin, teacher, 3 students)");

  // --- Courses ---
  const courseData = [
    {
      title: "React 18 Complete Guide",
      description:
        "Master React 18 from fundamentals to advanced patterns. Learn hooks, context, concurrent features, and build production-ready applications.",
      category: "Web Development",
      difficulty: "INTERMEDIATE" as const,
      status: "PUBLISHED" as const,
      thumbnail: null,
    },
    {
      title: "TypeScript for Professionals",
      description:
        "Take your TypeScript skills to the next level. Deep dive into generics, utility types, decorators, and enterprise patterns.",
      category: "Programming",
      difficulty: "ADVANCED" as const,
      status: "PUBLISHED" as const,
      thumbnail: null,
    },
    {
      title: "Node.js Backend Development",
      description:
        "Build scalable backend APIs with Node.js, Express, and PostgreSQL. Learn authentication, middleware, and deployment best practices.",
      category: "Backend",
      difficulty: "INTERMEDIATE" as const,
      status: "PUBLISHED" as const,
      thumbnail: null,
    },
    {
      title: "Introduction to Python",
      description:
        "Start your programming journey with Python. Perfect for absolute beginners — covers syntax, data structures, and building real projects.",
      category: "Programming",
      difficulty: "BEGINNER" as const,
      status: "PUBLISHED" as const,
      thumbnail: null,
    },
    {
      title: "UX Design Fundamentals",
      description:
        "Learn the principles of great user experience design. Covers user research, wireframing, prototyping, and usability testing.",
      category: "Design",
      difficulty: "BEGINNER" as const,
      status: "DRAFT" as const,
      thumbnail: null,
    },
  ];

  const courses = [];
  for (const data of courseData) {
    const [course] = await db
      .insert(coursesTable)
      .values({
        ...data,
        organizationId: org.id,
        createdById: instructor.id,
      })
      .returning();
    courses.push(course);
  }

  console.log(`✓ Created ${courses.length} courses`);

  // --- Lessons for React course ---
  const reactLessons = [
    {
      title: "Getting Started with React 18",
      content:
        "React 18 introduces a new concurrent rendering engine that fundamentally changes how React processes updates. In this lesson, we'll set up your first React 18 project and explore what makes this version special.\n\nWe'll install Node.js and create a new project using Vite, the fastest way to get started with React development. You'll learn about the project structure, how to run the development server, and make your first component.\n\nBy the end of this lesson, you'll have a working React 18 application and understand the basic component model.",
      videoUrl: null,
      position: 0,
      duration: 15,
    },
    {
      title: "React Hooks Deep Dive",
      content:
        "Hooks are the foundation of modern React development. In this lesson, we explore the built-in hooks that come with React 18 and learn when and how to use each one effectively.\n\nWe'll cover useState for local state management, useEffect for side effects and lifecycle events, useCallback and useMemo for performance optimization, and useRef for DOM manipulation and persistent values.\n\nYou'll build practical examples that demonstrate each hook in real-world scenarios, giving you the confidence to use them in your own projects.",
      videoUrl: null,
      position: 1,
      duration: 25,
    },
    {
      title: "Context API and State Management",
      content:
        "As your React applications grow, managing state across components becomes increasingly important. The Context API provides a built-in solution for sharing state without prop drilling.\n\nIn this lesson, we build a complete theme and authentication system using Context. You'll learn how to create contexts, provide values, and consume them in child components using the useContext hook.\n\nWe'll also discuss when to use Context vs external state management libraries, giving you the knowledge to make the right architectural decisions.",
      videoUrl: null,
      position: 2,
      duration: 20,
    },
    {
      title: "React 18 Concurrent Features",
      content:
        "React 18's most exciting addition is Concurrent Mode — a new way for React to prepare multiple versions of your UI simultaneously. This unlocks powerful new patterns for building responsive applications.\n\nWe'll explore Suspense for data fetching, the new useTransition hook for non-blocking state updates, and useDeferredValue for optimizing expensive renders. These tools let you build apps that stay responsive even during heavy computation.\n\nBy the end, you'll understand how to use these features to dramatically improve your application's perceived performance.",
      videoUrl: null,
      position: 3,
      duration: 30,
    },
    {
      title: "Performance Optimization Patterns",
      content:
        "Even well-written React apps can become slow as they grow. This lesson covers the systematic approach to identifying and fixing performance bottlenecks in React applications.\n\nYou'll learn to use React DevTools Profiler to identify slow renders, apply memo and useMemo strategically, implement virtualization for long lists, and use code splitting to reduce bundle size.\n\nWith these techniques, you'll be equipped to keep your React applications fast as they scale.",
      videoUrl: null,
      position: 4,
      duration: 22,
    },
  ];

  const reactLessonRecords = [];
  for (const lessonData of reactLessons) {
    const [lesson] = await db
      .insert(lessonsTable)
      .values({ ...lessonData, courseId: courses[0].id })
      .returning();
    reactLessonRecords.push(lesson);
  }

  // Quiz for lesson 1 (React)
  const [quiz1] = await db
    .insert(quizzesTable)
    .values({ lessonId: reactLessonRecords[0].id, title: "React 18 Basics Quiz" })
    .returning();
  const [q1] = await db
    .insert(questionsTable)
    .values({
      quizId: quiz1.id,
      questionText: "Which command creates a new React project with Vite?",
      position: 0,
    })
    .returning();
  await db.insert(answersTable).values([
    { questionId: q1.id, text: "npm create vite@latest", isCorrect: true },
    { questionId: q1.id, text: "npx create-react-app", isCorrect: false },
    { questionId: q1.id, text: "npm install react", isCorrect: false },
    { questionId: q1.id, text: "yarn add react-dom", isCorrect: false },
  ]);

  // Quiz for lesson 2 (Hooks)
  const [quiz2] = await db
    .insert(quizzesTable)
    .values({ lessonId: reactLessonRecords[1].id, title: "React Hooks Quiz" })
    .returning();
  const [q2] = await db
    .insert(questionsTable)
    .values({
      quizId: quiz2.id,
      questionText: "Which hook is used for side effects?",
      position: 0,
    })
    .returning();
  await db.insert(answersTable).values([
    { questionId: q2.id, text: "useEffect", isCorrect: true },
    { questionId: q2.id, text: "useState", isCorrect: false },
    { questionId: q2.id, text: "useRef", isCorrect: false },
    { questionId: q2.id, text: "useCallback", isCorrect: false },
  ]);
  const [q3] = await db
    .insert(questionsTable)
    .values({
      quizId: quiz2.id,
      questionText: "useMemo is used to memoize:",
      position: 1,
    })
    .returning();
  await db.insert(answersTable).values([
    { questionId: q3.id, text: "Computed values", isCorrect: true },
    { questionId: q3.id, text: "Callback functions", isCorrect: false },
    { questionId: q3.id, text: "Component state", isCorrect: false },
    { questionId: q3.id, text: "DOM refs", isCorrect: false },
  ]);

  // --- Lessons for TypeScript course ---
  const tsLessons = [
    {
      title: "TypeScript Generics Mastery",
      content:
        "Generics are TypeScript's most powerful feature for writing reusable, type-safe code. This lesson takes you from basic generic functions to advanced constraint patterns that professional TypeScript developers use every day.",
      videoUrl: null,
      position: 0,
      duration: 30,
    },
    {
      title: "Utility Types and Type Manipulation",
      content:
        "TypeScript's built-in utility types like Partial, Required, Pick, and Omit let you transform existing types without duplication. Master these and you'll write more expressive, maintainable type definitions.",
      videoUrl: null,
      position: 1,
      duration: 25,
    },
    {
      title: "Decorators and Metadata",
      content:
        "Decorators provide a way to add annotations and meta-programming syntax to class declarations. Used extensively in frameworks like NestJS and Angular, understanding decorators unlocks a whole world of enterprise patterns.",
      videoUrl: null,
      position: 2,
      duration: 20,
    },
    {
      title: "Type-Safe API Design",
      content:
        "The true power of TypeScript emerges when you use it to create fully type-safe APIs. Learn how to design data schemas, generate runtime validators, and ensure end-to-end type safety across your entire application stack.",
      videoUrl: null,
      position: 3,
      duration: 35,
    },
  ];

  const tsLessonRecords = [];
  for (const lessonData of tsLessons) {
    const [lesson] = await db
      .insert(lessonsTable)
      .values({ ...lessonData, courseId: courses[1].id })
      .returning();
    tsLessonRecords.push(lesson);
  }

  const [tsQuiz] = await db
    .insert(quizzesTable)
    .values({ lessonId: tsLessonRecords[0].id, title: "Generics Quiz" })
    .returning();
  const [tsQ1] = await db
    .insert(questionsTable)
    .values({
      quizId: tsQuiz.id,
      questionText: "What does <T> represent in TypeScript generics?",
      position: 0,
    })
    .returning();
  await db.insert(answersTable).values([
    { questionId: tsQ1.id, text: "A type parameter placeholder", isCorrect: true },
    { questionId: tsQ1.id, text: "A template string", isCorrect: false },
    { questionId: tsQ1.id, text: "A variable declaration", isCorrect: false },
    { questionId: tsQ1.id, text: "A function parameter", isCorrect: false },
  ]);

  // --- Lessons for Node.js course ---
  const nodeLessons = [
    {
      title: "Express.js Fundamentals",
      content:
        "Express.js is the most widely used Node.js web framework. This lesson covers setting up an Express server, defining routes, handling requests and responses, and organizing your application with routers.",
      videoUrl: null,
      position: 0,
      duration: 20,
    },
    {
      title: "Authentication and JWT",
      content:
        "Secure APIs require robust authentication. We'll implement JWT-based authentication from scratch, covering token generation, verification middleware, refresh token patterns, and secure storage best practices.",
      videoUrl: null,
      position: 1,
      duration: 28,
    },
    {
      title: "Database Design with PostgreSQL",
      content:
        "Great APIs are built on well-designed databases. This lesson covers relational database design principles, PostgreSQL features, writing efficient queries, and using an ORM to interact with your database safely.",
      videoUrl: null,
      position: 2,
      duration: 32,
    },
    {
      title: "API Testing and Documentation",
      content:
        "Professional APIs come with tests and documentation. Learn how to write integration tests with Supertest, document your API with OpenAPI/Swagger, and set up automated testing pipelines.",
      videoUrl: null,
      position: 3,
      duration: 22,
    },
  ];

  const nodeLessonRecords = [];
  for (const lessonData of nodeLessons) {
    const [lesson] = await db
      .insert(lessonsTable)
      .values({ ...lessonData, courseId: courses[2].id })
      .returning();
    nodeLessonRecords.push(lesson);
  }

  // --- Lessons for Python course ---
  const pythonLessons = [
    {
      title: "Python Basics: Variables and Data Types",
      content:
        "Python is renowned for its readable syntax and gentle learning curve. In this first lesson, we'll get Python installed, explore the interactive interpreter, and learn about Python's fundamental data types.",
      videoUrl: null,
      position: 0,
      duration: 18,
    },
    {
      title: "Control Flow and Functions",
      content:
        "Programs need to make decisions and repeat actions. This lesson covers if/elif/else statements, while and for loops, and how to write reusable functions with parameters and return values.",
      videoUrl: null,
      position: 1,
      duration: 22,
    },
    {
      title: "Lists, Dictionaries, and Data Structures",
      content:
        "Python's built-in data structures are expressive and powerful. We'll master lists, tuples, dictionaries, and sets, learning how to choose the right structure for each situation.",
      videoUrl: null,
      position: 2,
      duration: 20,
    },
    {
      title: "Object-Oriented Python",
      content:
        "Object-oriented programming is a powerful paradigm for organizing complex programs. Learn how to define classes, create objects, use inheritance, and apply OOP principles in Python.",
      videoUrl: null,
      position: 3,
      duration: 25,
    },
    {
      title: "Working with Files and APIs",
      content:
        "Real programs interact with the outside world. This lesson covers reading and writing files, parsing JSON, making HTTP requests, and building your first command-line application that consumes a real API.",
      videoUrl: null,
      position: 4,
      duration: 24,
    },
  ];

  const pythonLessonRecords = [];
  for (const lessonData of pythonLessons) {
    const [lesson] = await db
      .insert(lessonsTable)
      .values({ ...lessonData, courseId: courses[3].id })
      .returning();
    pythonLessonRecords.push(lesson);
  }

  const [pythonQuiz] = await db
    .insert(quizzesTable)
    .values({
      lessonId: pythonLessonRecords[0].id,
      title: "Python Basics Quiz",
    })
    .returning();
  const [pq1] = await db
    .insert(questionsTable)
    .values({
      quizId: pythonQuiz.id,
      questionText: "What is the correct way to print 'Hello World' in Python?",
      position: 0,
    })
    .returning();
  await db.insert(answersTable).values([
    { questionId: pq1.id, text: "print('Hello World')", isCorrect: true },
    { questionId: pq1.id, text: "console.log('Hello World')", isCorrect: false },
    { questionId: pq1.id, text: "echo 'Hello World'", isCorrect: false },
    { questionId: pq1.id, text: "printf('Hello World')", isCorrect: false },
  ]);

  console.log("✓ Created lessons and quizzes");

  // --- Enrollments ---
  // Student enrolls in React and Python courses
  const [enrollment1] = await db
    .insert(enrollmentsTable)
    .values({ userId: student.id, courseId: courses[0].id })
    .returning();
  const [enrollment2] = await db
    .insert(enrollmentsTable)
    .values({ userId: student.id, courseId: courses[3].id })
    .returning();

  // Alice enrolls in React and TypeScript
  const aliceRow = await db.query.usersTable.findFirst({
    where: eq(usersTable.email, "alice@learnflow.com"),
  });
  if (aliceRow) {
    await db.insert(enrollmentsTable).values({ userId: aliceRow.id, courseId: courses[0].id });
    await db.insert(enrollmentsTable).values({ userId: aliceRow.id, courseId: courses[1].id });
  }

  // Bob enrolls in Node.js
  const bobRow = await db.query.usersTable.findFirst({
    where: eq(usersTable.email, "bob@learnflow.com"),
  });
  if (bobRow) {
    await db.insert(enrollmentsTable).values({ userId: bobRow.id, courseId: courses[2].id });
  }

  console.log("✓ Created enrollments");

  // Student has completed first 3 React lessons
  for (const lesson of reactLessonRecords.slice(0, 3)) {
    await db.insert(progressTable).values({
      userId: student.id,
      lessonId: lesson.id,
      completed: true,
      completedAt: new Date(),
    }).onConflictDoNothing();
  }

  // Student completed ALL Python lessons → award certificate
  for (const lesson of pythonLessonRecords) {
    await db.insert(progressTable).values({
      userId: student.id,
      lessonId: lesson.id,
      completed: true,
      completedAt: new Date(),
    }).onConflictDoNothing();
  }

  const certNumber = `CERT-PYTHON-${Date.now().toString(36).toUpperCase()}`;
  await db.insert(certificatesTable).values({
    userId: student.id,
    courseId: courses[3].id,
    certificateNumber: certNumber,
  });

  console.log("✓ Created progress and certificate");

  console.log("\n🎉 Seed completed successfully!");
  console.log("\nDemo accounts:");
  console.log("  Admin:   admin@learnflow.com / Demo123!");
  console.log("  Teacher: teacher@learnflow.com / Demo123!");
  console.log("  Student: student@learnflow.com / Demo123!");
  console.log("\nOrganization slug for registration: acme-academy");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
