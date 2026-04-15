const Paper = require('../models/Paper');

// Simulated AI analysis engine (replace with OpenAI/Gemini API in production)
const generateAIAnalysis = (paper) => {
  const wordCount = paper.abstract.split(' ').length;
  const keywordDensity = paper.keywords.length / wordCount;
  
  // Simulate intelligent scoring based on paper metadata
  const noveltyScore = Math.min(10, Math.max(4, 7 + (paper.keywords.length * 0.2) - (wordCount < 100 ? 1 : 0)));
  const clarityScore = Math.min(10, Math.max(5, wordCount > 150 ? 8.2 : 6.5));
  const methodologyScore = Math.min(10, Math.max(5, 7.5 + Math.random() * 1.5));
  const plagiarismScore = Math.round(Math.random() * 15);
  const overallScore = ((noveltyScore + clarityScore + methodologyScore) / 3).toFixed(1);

  const strengthsPool = [
    'Well-structured abstract with clear problem statement',
    'Comprehensive keyword coverage indicating domain expertise',
    'Novel approach to an existing problem',
    'Strong theoretical foundation evident from abstract',
    'Clear research contributions stated',
    'Good relevance to current research trends',
    'Methodological rigor apparent from description',
  ];

  const weaknessesPool = [
    'Abstract could be more specific about experimental results',
    'Comparison with state-of-the-art methods not mentioned',
    'Scalability analysis may need more depth',
    'Dataset details would strengthen the submission',
    'Related work section may need expansion',
    'Evaluation metrics should be explicitly stated in abstract',
  ];

  const suggestionsPool = [
    'Include quantitative results in the abstract for stronger impact',
    'Add explicit comparison benchmarks against baseline methods',
    'Consider expanding the reproducibility section',
    'Ensure all figures have detailed captions',
    'Strengthen the conclusion with future work directions',
    'Add a limitations section to improve reviewer trust',
  ];

  const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

  return {
    plagiarismScore,
    noveltyScore: parseFloat(noveltyScore.toFixed(1)),
    clarityScore: parseFloat(clarityScore.toFixed(1)),
    methodologyScore: parseFloat(methodologyScore.toFixed(1)),
    overallScore: parseFloat(overallScore),
    summary: `This paper presents a ${noveltyScore > 7 ? 'highly innovative' : 'solid'} contribution to the field. The abstract demonstrates ${clarityScore > 7 ? 'excellent' : 'adequate'} clarity and the research methodology appears ${methodologyScore > 7 ? 'rigorous and well-structured' : 'reasonable'}. The plagiarism analysis shows ${plagiarismScore < 10 ? 'minimal similarity' : 'some overlap'} with existing literature (${plagiarismScore}% similarity index).`,
    strengths: shuffle(strengthsPool).slice(0, 3),
    weaknesses: shuffle(weaknessesPool).slice(0, 2),
    suggestions: shuffle(suggestionsPool).slice(0, 3),
    analysedAt: new Date(),
  };
};

exports.analyzePaper = async (paperId) => {
  const paper = await Paper.findById(paperId);
  if (!paper) throw new Error('Paper not found');

  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const analysis = generateAIAnalysis(paper);
  paper.aiAnalysis = analysis;
  await paper.save();

  return analysis;
};

exports.generateReviewSuggestions = async (paperId) => {
  const paper = await Paper.findById(paperId);
  
  const questions = [
    `How does the proposed method in "${paper.title}" compare to existing approaches?`,
    'Are the experimental results statistically significant?',
    'Is the methodology reproducible with the provided information?',
    'Does the paper adequately address potential limitations?',
    'Are the claims supported by sufficient evidence?',
  ];

  return {
    summary: `AI-assisted review summary for: ${paper.title}`,
    potentialWeaknesses: ['Experimental validation scope', 'Comparison baseline selection', 'Reproducibility concerns'],
    suggestedQuestions: questions.slice(0, 3),
  };
};

exports.matchReviewers = async (paperId) => {
  const paper = await Paper.findById(paperId);
  const User = require('../models/User');
  
  const reviewers = await User.find({ role: { $in: ['reviewer', 'chair'] } });
  
  // Score reviewers based on keyword match
  const scored = reviewers.map(r => ({
    reviewer: r,
    score: r.expertise.filter(e => paper.keywords.some(k => k.toLowerCase().includes(e.toLowerCase()))).length,
  }));

  return scored.sort((a, b) => b.score - a.score).slice(0, 5).map(s => s.reviewer);
};
