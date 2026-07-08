import { logger } from "../lib/logger";

interface AIGeneratedAnswer {
  text: string;
  isCorrect: boolean;
}

interface AIGeneratedQuestion {
  questionText: string;
  answers: AIGeneratedAnswer[];
}

interface AIGeneratedQuiz {
  title: string;
  questions: AIGeneratedQuestion[];
}

interface AIGeneratedLesson {
  title: string;
  content: string;
  quiz: AIGeneratedQuiz | null;
}

interface AIGeneratedCourse {
  title: string;
  description: string;
  lessons: AIGeneratedLesson[];
}

export class AIService {
  private readonly apiKey: string | undefined;
  private readonly apiUrl =
    process.env.OPENAI_API_BASE_URL ||
    "https://api.openai.com/v1/chat/completions";

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
  }

  async generateCourse(
    prompt: string,
    category?: string,
    difficulty?: string,
  ): Promise<AIGeneratedCourse> {
    if (this.apiKey) {
      try {
        const response = await fetch(this.apiUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "user",
                content: `Generate a complete course structure as JSON for: "${prompt}".
Category: ${category || "General"}. Difficulty: ${difficulty || "BEGINNER"}.

Return ONLY valid JSON with this exact structure, no markdown:
{
  "title": "Course Title",
  "description": "Course description (2-3 sentences)",
  "lessons": [
    {
      "title": "Lesson Title",
      "content": "Detailed lesson content (3-4 paragraphs)",
      "quiz": {
        "title": "Quiz Title",
        "questions": [
          {
            "questionText": "Question?",
            "answers": [
              {"text": "Correct answer", "isCorrect": true},
              {"text": "Wrong answer", "isCorrect": false},
              {"text": "Wrong answer", "isCorrect": false},
              {"text": "Wrong answer", "isCorrect": false}
            ]
          }
        ]
      }
    }
  ]
}

Include 4-5 lessons. Add a quiz to 2-3 of them.`,
              },
            ],
            temperature: 0.7,
            max_tokens: 3000,
          }),
        });

        if (response.ok) {
          const data = (await response.json()) as {
            choices: Array<{ message: { content: string } }>;
          };
          const content = data.choices[0].message.content.trim();
          const parsed = JSON.parse(content) as AIGeneratedCourse;
          return parsed;
        }
      } catch (err) {
        logger.warn({ err }, "OpenAI generation failed, using fallback");
      }
    }

    return this.generateFallback(prompt, category, difficulty);
  }

  private generateFallback(
    prompt: string,
    category?: string,
    difficulty?: string,
  ): AIGeneratedCourse {
    const topic =
      prompt
        .split(" ")
        .filter((w) => w.length > 3)
        .slice(-2)
        .join(" ") || prompt;
    const diffLabel = (difficulty || "BEGINNER").toLowerCase();
    const catLabel = category || "General";

    return {
      title: `Complete ${topic} Course`,
      description: `A comprehensive ${diffLabel}-level course on ${prompt}. This ${catLabel} course covers everything from fundamentals to practical applications, giving you the skills to confidently work with ${topic}.`,
      lessons: [
        {
          title: `Introduction to ${topic}`,
          content: `Welcome to this course on ${prompt}! In this opening lesson, we explore what ${topic} is and why it matters in today's world.\n\nWe'll start with the core concepts that form the foundation of everything you'll learn. Understanding these basics will make everything else much easier.\n\nBy the end of this lesson, you'll have a solid understanding of the landscape and be ready to dive deeper in subsequent lessons.`,
          quiz: {
            title: `${topic} Fundamentals Quiz`,
            questions: [
              {
                questionText: `Which of the following best describes ${topic}?`,
                answers: [
                  { text: "A foundational concept in the field", isCorrect: true },
                  { text: "A deprecated technology", isCorrect: false },
                  { text: "Only relevant for experts", isCorrect: false },
                  { text: "Limited to one specific use case", isCorrect: false },
                ],
              },
              {
                questionText: "What is the first step when learning a new skill?",
                answers: [
                  { text: "Understanding the fundamentals", isCorrect: true },
                  { text: "Skipping to advanced topics", isCorrect: false },
                  { text: "Memorizing everything at once", isCorrect: false },
                  { text: "Avoiding practice exercises", isCorrect: false },
                ],
              },
            ],
          },
        },
        {
          title: `Core Concepts of ${topic}`,
          content: `Building on our introduction, this lesson dives into the core concepts that every practitioner must master.\n\nWe examine the key principles and how they relate to each other. Understanding these relationships is what separates beginners from intermediate practitioners.\n\nThrough clear examples and analogies, these abstract concepts will become intuitive and easy to apply in real situations.`,
          quiz: null,
        },
        {
          title: `Practical ${topic} Techniques`,
          content: `Theory without practice is incomplete. In this lesson, we bridge the gap with hands-on techniques you can apply immediately.\n\nWe walk through step-by-step examples that reinforce the concepts from previous lessons. Each technique is explained in context, showing not just how but why it works.\n\nBy practicing these techniques, you'll build confidence and develop the muscle memory needed to work efficiently.`,
          quiz: {
            title: "Practical Knowledge Check",
            questions: [
              {
                questionText: "What is the best approach to learning new techniques?",
                answers: [
                  { text: "Practice consistently with real examples", isCorrect: true },
                  { text: "Only read about them without trying", isCorrect: false },
                  { text: "Wait until you feel 100% ready", isCorrect: false },
                  { text: "Copy solutions without understanding", isCorrect: false },
                ],
              },
            ],
          },
        },
        {
          title: `Advanced ${topic} Patterns`,
          content: `With the basics mastered, we're ready to explore advanced patterns that professional practitioners use every day.\n\nThese patterns represent the accumulated wisdom of many practitioners and solve common challenges elegantly. Learning to recognize when and how to apply them is a hallmark of expertise.\n\nWe'll analyze several real-world scenarios and see how these patterns make complex problems manageable.`,
          quiz: null,
        },
        {
          title: `${topic} in Production`,
          content: `The final lesson brings everything together by examining how ${topic} is used in production environments.\n\nWe cover best practices for reliability, performance, and maintainability. These considerations separate toy projects from professional-grade work.\n\nYou'll leave this lesson with a comprehensive understanding of ${prompt} and a clear path forward for continuing to develop your skills. Congratulations on completing the course!`,
          quiz: {
            title: "Course Completion Quiz",
            questions: [
              {
                questionText: "What distinguishes production-ready work from a prototype?",
                answers: [
                  { text: "Reliability, maintainability, and performance", isCorrect: true },
                  { text: "Only the programming language used", isCorrect: false },
                  { text: "The number of features", isCorrect: false },
                  { text: "How quickly it was built", isCorrect: false },
                ],
              },
              {
                questionText: "What should you do after completing this course?",
                answers: [
                  { text: "Build real projects to reinforce learning", isCorrect: true },
                  { text: "Stop learning immediately", isCorrect: false },
                  { text: "Forget everything and start over", isCorrect: false },
                  { text: "Only use textbook examples", isCorrect: false },
                ],
              },
            ],
          },
        },
      ],
    };
  }
}

export const aiService = new AIService();
