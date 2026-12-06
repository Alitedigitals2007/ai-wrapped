import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const analysis = {
  profile: { username: "Alite", aiUsed: "ChatGPT", generatedDate: "2026" },
  personality: {
    personalityType: "Visionary Builder",
    aiArchetype: "The Systems Architect",
    communicationStyle: "Direct and warm",
    thinkingStyle: "First-principles",
    learningStyle: "Build to learn",
    decisionStyle: "Data-informed intuition",
    leadershipStyle: "Player-coach",
    confidenceLevel: "High",
    curiosityLevel: "Very High",
    creativityLevel: "High",
  },
  scores: {
    creativity: 92, leadership: 84, communication: 78, learning: 95,
    productivity: 88, problemSolving: 90, criticalThinking: 86, innovation: 93, overall: 88,
  },
  language: {
    mostUsedWord: "build",
    mostUsedPhrase: "make it feel inevitable",
    vocabularyLevel: "Rich",
    writingStyle: "Direct, punchy",
    promptStyle: "Context-stacked",
    questionStyle: "Constraint-driven",
    averageComplexity: "High",
  },
  interests: {
    topTopics: ["AI agents", "Product design", "Fintech", "Afrobeats", "Typography", "Distribution", "Systems thinking", "Storytelling"],
    topSubjects: ["Artificial Intelligence"],
    favoriteDomain: "AI product design",
    mostDiscussedArea: "Agentic workflows",
  },
  productivity: {
    estimatedHoursSaved: "12 hours/week",
    mostCommonUse: "Turning rough ideas into shipped prototypes",
    researchLevel: "High", writingLevel: "High", codingLevel: "High",
  },
  career: {
    topMatch: "AI Product Architect",
    secondMatch: "Founder-in-Residence",
    thirdMatch: "Design Engineer",
  },
  strengths: ["Systems thinking", "Taste and craft", "Shipping speed", "Clear writing", "Cross-functional empathy"],
  improvement: ["Saying no", "Delegation", "Patience with process"],
  fun: {
    signaturePrompt: "Here's the context, the constraints, and the vibe — now surprise me",
    mostUnexpectedPrompt: "Redesign airport boarding through the lens of a concert",
    biggestRabbitHole: "Why some products feel alive and others feel dead",
    wildestQuestion: "If Spotify Wrapped but for your entire life, what would my top genre be?",
    mostCreativeMoment: "3am repositioning deck that actually worked",
    funniestInsight: "You ask AI for opinions, then argue with them until you find your own",
  },
  achievements: ["Ship It Saturday", "Prompt Architect", "Taste Maker", "Night Owl Builder"],
  prediction: {
    nextSkill: "Multi-agent orchestration",
    nextChallenge: "Ship a product that makes money while you sleep",
    bookRecommendation: "The Mom Test",
    projectRecommendation: "A vertical AI agent for creators",
    learningRecommendation: "Deep dive into evals and agent reliability",
  },
};

const row = await prisma.submission.upsert({
  where: { id: "test-wrap-1" },
  update: { analysisJson: analysis, username: "Alite", aiUsed: "ChatGPT" },
  create: {
    id: "test-wrap-1",
    username: "Alite",
    aiUsed: "ChatGPT",
    prompt: "test",
    response: "test",
    analysisJson: analysis,
    code: "KC7F2M",
  },
});
console.log("submission", row.id);

const url = (id) => `https://open.spotify.com/track/${id}`;
const tracks = {
  Wizkid: Array(5).fill(url("0VjIjW4GlUZAMYd2vXMi3b")),
  "Burna Boy": Array(5).fill(url("0VjIjW4GlUZAMYd2vXMi3b")),
  Asake: Array(5).fill(url("0VjIjW4GlUZAMYd2vXMi3b")),
};
for (const [artist, urls] of Object.entries(tracks)) {
  await prisma.musicTrack.upsert({
    where: { artist },
    update: { urls },
    create: { artist, urls },
  });
}
console.log("tracks", Object.keys(tracks).join(", "));
await prisma.$disconnect();
