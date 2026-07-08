export const typeDefs = `#graphql
  type Organization {
    id: ID!
    name: String!
    slug: String!
    logoUrl: String
    createdAt: String!
  }

  type User {
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    fullName: String!
    role: UserRole!
    organizationId: ID!
    avatarUrl: String
    createdAt: String!
  }

  enum UserRole {
    ADMIN
    INSTRUCTOR
    STUDENT
  }

  enum CourseDifficulty {
    BEGINNER
    INTERMEDIATE
    ADVANCED
  }

  enum CourseStatus {
    DRAFT
    PUBLISHED
    ARCHIVED
  }

  type Course {
    id: ID!
    title: String!
    description: String
    thumbnail: String
    category: String
    difficulty: CourseDifficulty!
    status: CourseStatus!
    organizationId: ID!
    createdById: ID
    createdAt: String!
    updatedAt: String!
    lessons: [Lesson!]!
    lessonCount: Int!
    enrollmentCount: Int!
    isEnrolled: Boolean!
    progress: Float!
  }

  type Lesson {
    id: ID!
    courseId: ID!
    title: String!
    content: String
    videoUrl: String
    position: Int!
    duration: Int
    quiz: Quiz
    isCompleted: Boolean!
  }

  type Quiz {
    id: ID!
    lessonId: ID!
    title: String!
    questions: [Question!]!
  }

  type Question {
    id: ID!
    quizId: ID!
    questionText: String!
    position: Int!
    answers: [Answer!]!
  }

  type Answer {
    id: ID!
    questionId: ID!
    text: String!
    isCorrect: Boolean!
  }

  type Enrollment {
    id: ID!
    userId: ID!
    courseId: ID!
    enrolledAt: String!
    course: Course!
    progress: Float!
  }

  type Progress {
    id: ID!
    userId: ID!
    lessonId: ID!
    completed: Boolean!
    completedAt: String
  }

  type Certificate {
    id: ID!
    userId: ID!
    courseId: ID!
    certificateNumber: String!
    issuedAt: String!
    course: Course!
    user: User!
  }

  type AuthPayload {
    token: String!
    refreshToken: String!
    user: User!
  }

  type ActivityDataPoint {
    date: String!
    count: Int!
  }

  type CourseCompletionDataPoint {
    month: String!
    completed: Int!
    enrolled: Int!
  }

  type CoursePopularity {
    courseId: ID!
    title: String!
    enrollmentCount: Int!
    completionRate: Float!
  }

  type DashboardStats {
    totalUsers: Int!
    activeStudents: Int!
    totalCourses: Int!
    completionRate: Float!
    userActivityData: [ActivityDataPoint!]!
    courseCompletionData: [CourseCompletionDataPoint!]!
    popularCourses: [CoursePopularity!]!
  }

  type QuizResult {
    score: Int!
    total: Int!
    percentage: Float!
    passed: Boolean!
  }

  type AIGeneratedAnswer {
    text: String!
    isCorrect: Boolean!
  }

  type AIGeneratedQuestion {
    questionText: String!
    answers: [AIGeneratedAnswer!]!
  }

  type AIGeneratedQuiz {
    title: String!
    questions: [AIGeneratedQuestion!]!
  }

  type AIGeneratedLesson {
    title: String!
    content: String!
    quiz: AIGeneratedQuiz
  }

  type AIGeneratedCourse {
    title: String!
    description: String!
    lessons: [AIGeneratedLesson!]!
  }

  input QuestionInput {
    questionText: String!
    answers: [AnswerInput!]!
  }

  input AnswerInput {
    text: String!
    isCorrect: Boolean!
  }

  input AnswerSubmission {
    questionId: ID!
    answerId: ID!
  }

  type Query {
    currentUser: User
    users: [User!]!
    courses(status: CourseStatus, category: String): [Course!]!
    course(id: ID!): Course
    myCourses: [Enrollment!]!
    myProgress(courseId: ID!): [Progress!]!
    myCertificates: [Certificate!]!
    dashboardStats: DashboardStats!
    quiz(id: ID!): Quiz
    organizations: [Organization!]!
  }

  type Mutation {
    register(
      email: String!
      password: String!
      firstName: String!
      lastName: String!
      organizationSlug: String!
    ): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    refreshToken(refreshToken: String!): AuthPayload!

    createCourse(
      title: String!
      description: String
      thumbnail: String
      category: String
      difficulty: CourseDifficulty
    ): Course!
    updateCourse(
      id: ID!
      title: String
      description: String
      thumbnail: String
      category: String
      difficulty: CourseDifficulty
      status: CourseStatus
    ): Course!
    deleteCourse(id: ID!): Boolean!
    publishCourse(id: ID!): Course!

    createLesson(
      courseId: ID!
      title: String!
      content: String
      videoUrl: String
      position: Int
      duration: Int
    ): Lesson!
    updateLesson(
      id: ID!
      title: String
      content: String
      videoUrl: String
      position: Int
      duration: Int
    ): Lesson!
    deleteLesson(id: ID!): Boolean!
    reorderLessons(courseId: ID!, lessonIds: [ID!]!): [Lesson!]!
    completeLesson(lessonId: ID!): Progress!

    createQuiz(
      lessonId: ID!
      title: String!
      questions: [QuestionInput!]!
    ): Quiz!
    submitQuiz(quizId: ID!, answers: [AnswerSubmission!]!): QuizResult!

    enrollCourse(courseId: ID!): Enrollment!

    generateCertificate(courseId: ID!): Certificate!

    generateAICourse(
      prompt: String!
      category: String
      difficulty: CourseDifficulty
    ): AIGeneratedCourse!

    createUser(
      email: String!
      password: String!
      firstName: String!
      lastName: String!
      role: UserRole!
    ): User!
    updateUser(
      id: ID!
      role: UserRole
      firstName: String
      lastName: String
    ): User!
    deleteUser(id: ID!): Boolean!
  }
`;
