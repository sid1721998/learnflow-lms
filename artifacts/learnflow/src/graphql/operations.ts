import { gql } from '@apollo/client';

export const LOGIN_MUTATION = gql`mutation Login($email: String!, $password: String!) {
  login(email: $email, password: $password) {
    token refreshToken user { id email firstName lastName fullName role organizationId }
  }
}`;

export const REGISTER_MUTATION = gql`mutation Register($email: String!, $password: String!, $firstName: String!, $lastName: String!, $organizationSlug: String!) {
  register(email: $email, password: $password, firstName: $firstName, lastName: $lastName, organizationSlug: $organizationSlug) {
    token refreshToken user { id email firstName lastName fullName role organizationId }
  }
}`;

export const CURRENT_USER_QUERY = gql`query CurrentUser { currentUser { id email firstName lastName fullName role organizationId } }`;

export const COURSES_QUERY = gql`query Courses($status: CourseStatus, $category: String) {
  courses(status: $status, category: $category) { id title description thumbnail category difficulty status lessonCount enrollmentCount isEnrolled progress createdAt }
}`;

export const COURSE_QUERY = gql`query Course($id: ID!) {
  course(id: $id) { id title description thumbnail category difficulty status lessonCount enrollmentCount isEnrolled progress createdAt
    lessons { id title position duration isCompleted quiz { id } }
  }
}`;

export const MY_COURSES_QUERY = gql`query MyCourses {
  myCourses { id courseId enrolledAt progress course { id title thumbnail description category difficulty lessonCount } }
}`;

export const MY_CERTIFICATES_QUERY = gql`query MyCertificates {
  myCertificates { id courseId certificateNumber issuedAt course { id title } }
}`;

export const DASHBOARD_STATS_QUERY = gql`query DashboardStats {
  dashboardStats { totalUsers activeStudents totalCourses completionRate
    userActivityData { date count }
    courseCompletionData { month completed enrolled }
    popularCourses { courseId title enrollmentCount completionRate }
  }
}`;

export const USERS_QUERY = gql`query Users { users { id email firstName lastName fullName role createdAt } }`;

export const QUIZ_QUERY = gql`query Quiz($id: ID!) {
  quiz(id: $id) { id title questions { id questionText position answers { id text isCorrect } } }
}`;

export const CREATE_COURSE_MUTATION = gql`mutation CreateCourse($title: String!, $description: String, $thumbnail: String, $category: String, $difficulty: CourseDifficulty) {
  createCourse(title: $title, description: $description, thumbnail: $thumbnail, category: $category, difficulty: $difficulty) { id title difficulty status }
}`;

export const UPDATE_COURSE_MUTATION = gql`mutation UpdateCourse($id: ID!, $title: String, $description: String, $thumbnail: String, $category: String, $difficulty: CourseDifficulty, $status: CourseStatus) {
  updateCourse(id: $id, title: $title, description: $description, thumbnail: $thumbnail, category: $category, difficulty: $difficulty, status: $status) { id title status }
}`;

export const DELETE_COURSE_MUTATION = gql`mutation DeleteCourse($id: ID!) { deleteCourse(id: $id) }`;
export const PUBLISH_COURSE_MUTATION = gql`mutation PublishCourse($id: ID!) { publishCourse(id: $id) { id status } }`;

export const CREATE_LESSON_MUTATION = gql`mutation CreateLesson($courseId: ID!, $title: String!, $content: String, $videoUrl: String, $position: Int, $duration: Int) {
  createLesson(courseId: $courseId, title: $title, content: $content, videoUrl: $videoUrl, position: $position, duration: $duration) { id title position duration content videoUrl }
}`;

export const UPDATE_LESSON_MUTATION = gql`mutation UpdateLesson($id: ID!, $title: String, $content: String, $videoUrl: String, $duration: Int) {
  updateLesson(id: $id, title: $title, content: $content, videoUrl: $videoUrl, duration: $duration) { id title content videoUrl duration }
}`;

export const DELETE_LESSON_MUTATION = gql`mutation DeleteLesson($id: ID!) { deleteLesson(id: $id) }`;
export const REORDER_LESSONS_MUTATION = gql`mutation ReorderLessons($courseId: ID!, $lessonIds: [ID!]!) { reorderLessons(courseId: $courseId, lessonIds: $lessonIds) { id position } }`;

export const COMPLETE_LESSON_MUTATION = gql`mutation CompleteLesson($lessonId: ID!) { completeLesson(lessonId: $lessonId) { id completed completedAt } }`;

export const ENROLL_COURSE_MUTATION = gql`mutation EnrollCourse($courseId: ID!) { enrollCourse(courseId: $courseId) { id courseId enrolledAt } }`;

export const GENERATE_CERTIFICATE_MUTATION = gql`mutation GenerateCertificate($courseId: ID!) { generateCertificate(courseId: $courseId) { id certificateNumber issuedAt } }`;

export const GENERATE_AI_COURSE_MUTATION = gql`mutation GenerateAICourse($prompt: String!, $category: String, $difficulty: CourseDifficulty) {
  generateAICourse(prompt: $prompt, category: $category, difficulty: $difficulty) {
    title description lessons { title content quiz { title questions { questionText answers { text isCorrect } } } }
  }
}`;

export const CREATE_USER_MUTATION = gql`mutation CreateUser($email: String!, $password: String!, $firstName: String!, $lastName: String!, $role: UserRole!) {
  createUser(email: $email, password: $password, firstName: $firstName, lastName: $lastName, role: $role) { id email firstName lastName role }
}`;

export const UPDATE_USER_MUTATION = gql`mutation UpdateUser($id: ID!, $role: UserRole, $firstName: String, $lastName: String) {
  updateUser(id: $id, role: $role, firstName: $firstName, lastName: $lastName) { id email role }
}`;

export const DELETE_USER_MUTATION = gql`mutation DeleteUser($id: ID!) { deleteUser(id: $id) }`;

export const CREATE_QUIZ_MUTATION = gql`mutation CreateQuiz($lessonId: ID!, $title: String!, $questions: [QuestionInput!]!) {
  createQuiz(lessonId: $lessonId, title: $title, questions: $questions) { id title }
}`;

export const SUBMIT_QUIZ_MUTATION = gql`mutation SubmitQuiz($quizId: ID!, $answers: [AnswerSubmission!]!) {
  submitQuiz(quizId: $quizId, answers: $answers) { score total percentage passed }
}`;
