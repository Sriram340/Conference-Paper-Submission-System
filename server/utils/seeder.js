const mongoose = require('mongoose');
const User = require('../models/User');
const Conference = require('../models/Conference');
const Paper = require('../models/Paper');
require('dotenv').config();

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/acpsrs');
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Conference.deleteMany(), Paper.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const admin = await User.create({
    name: 'Admin User', email: 'admin@acpsrs.com', password: 'Admin@123',
    role: 'admin', institution: 'ACPSRS HQ', country: 'US', isVerified: true,
    expertise: ['Machine Learning', 'AI', 'Data Science'],
  });

  const chair = await User.create({
    name: 'Dr. Sarah Chen', email: 'chair@acpsrs.com', password: 'Chair@123',
    role: 'chair', institution: 'MIT', country: 'US', isVerified: true,
    expertise: ['Deep Learning', 'Computer Vision', 'Neural Networks'],
    bio: 'Professor of Computer Science with 20+ years of research experience.',
  });

  const reviewer1 = await User.create({
    name: 'Prof. James Wilson', email: 'reviewer1@acpsrs.com', password: 'Review@123',
    role: 'reviewer', institution: 'Stanford University', country: 'US', isVerified: true,
    expertise: ['NLP', 'Transformers', 'Large Language Models'],
  });

  const reviewer2 = await User.create({
    name: 'Dr. Priya Sharma', email: 'reviewer2@acpsrs.com', password: 'Review@123',
    role: 'reviewer', institution: 'IIT Delhi', country: 'IN', isVerified: true,
    expertise: ['Reinforcement Learning', 'Robotics', 'Optimization'],
  });

  const author1 = await User.create({
    name: 'Alex Thompson', email: 'author@acpsrs.com', password: 'Author@123',
    role: 'author', institution: 'University of Toronto', country: 'CA', isVerified: true,
    expertise: ['Graph Neural Networks', 'Knowledge Graphs'],
  });

  const author2 = await User.create({
    name: 'Maria Garcia', email: 'author2@acpsrs.com', password: 'Author@123',
    role: 'author', institution: 'ETH Zurich', country: 'CH', isVerified: true,
    expertise: ['Federated Learning', 'Privacy-preserving ML'],
  });

  // Create conference
  const conference = await Conference.create({
    name: 'International Conference on Advanced AI & Machine Learning 2025',
    acronym: 'ICAAML',
    description: 'Premier venue for cutting-edge research in AI, ML, and related fields.',
    website: 'https://icaaml2025.org',
    venue: { city: 'San Francisco', country: 'US', virtual: false },
    dates: {
      conferenceStart: new Date('2025-09-15'),
      conferenceEnd: new Date('2025-09-18'),
      submissionDeadline: new Date('2025-05-01'),
      reviewDeadline: new Date('2025-06-15'),
      notificationDate: new Date('2025-07-01'),
      cameraReadyDeadline: new Date('2025-07-31'),
    },
    tracks: [
      { name: 'Deep Learning', description: 'Neural architectures and training techniques' },
      { name: 'NLP & LLMs', description: 'Natural language processing and large language models' },
      { name: 'Computer Vision', description: 'Image recognition and visual understanding' },
      { name: 'Reinforcement Learning', description: 'RL algorithms and applications' },
    ],
    chairs: [chair._id],
    programCommittee: [reviewer1._id, reviewer2._id],
    topics: ['Deep Learning', 'NLP', 'Computer Vision', 'Reinforcement Learning', 'Federated Learning', 'Graph Neural Networks'],
    status: 'open',
    settings: { maxPaperLength: 10, reviewsPerPaper: 3, anonymousReview: true, aiReviewAssist: true },
  });

  // Create sample papers
  const papers = await Paper.insertMany([
    {
      title: 'Adaptive Graph Transformer Networks for Dynamic Knowledge Representation',
      abstract: 'We propose a novel adaptive graph transformer architecture that dynamically adjusts attention patterns based on evolving knowledge graph structures. Our model achieves state-of-the-art performance on five benchmark datasets while maintaining computational efficiency through sparse attention mechanisms. Experimental results demonstrate a 12.3% improvement over existing baselines.',
      keywords: ['Graph Neural Networks', 'Transformers', 'Knowledge Graphs', 'Attention Mechanisms'],
      authors: [{ user: author1._id, name: 'Alex Thompson', email: 'author@acpsrs.com', institution: 'University of Toronto', isCorresponding: true, order: 1 }],
      submittedBy: author1._id,
      conference: conference._id,
      track: 'Deep Learning',
      fileUrl: '/uploads/sample-paper-1.pdf',
      fileName: 'paper-adaptive-graph-transformer.pdf',
      fileSize: 1024000,
      status: 'under_review',
      decision: 'pending',
      assignedReviewers: [reviewer1._id, reviewer2._id],
      submissionNumber: 'ACPSRS-2025-0001',
      aiAnalysis: {
        plagiarismScore: 4,
        noveltyScore: 8.7,
        clarityScore: 8.2,
        methodologyScore: 8.9,
        overallScore: 8.6,
        summary: 'Highly innovative paper with strong methodology and clear writing. The proposed adaptive mechanism is novel and well-motivated.',
        strengths: ['Novel adaptive attention mechanism', 'Strong experimental validation', 'Well-structured abstract'],
        weaknesses: ['Ablation study could be more comprehensive', 'Comparison with more recent baselines needed'],
        suggestions: ['Include complexity analysis', 'Add visualization of learned attention patterns'],
        analysedAt: new Date(),
      },
    },
    {
      title: 'FedPriv: Privacy-Preserving Federated Learning with Differential Privacy Guarantees',
      abstract: 'This paper introduces FedPriv, a federated learning framework that provides rigorous differential privacy guarantees without significant accuracy degradation. We develop a novel noise calibration technique that adapts privacy budgets based on gradient sensitivity, achieving ε-differential privacy with 94.2% of centralized accuracy.',
      keywords: ['Federated Learning', 'Differential Privacy', 'Privacy-preserving ML', 'Distributed Systems'],
      authors: [{ user: author2._id, name: 'Maria Garcia', email: 'author2@acpsrs.com', institution: 'ETH Zurich', isCorresponding: true, order: 1 }],
      submittedBy: author2._id,
      conference: conference._id,
      track: 'Deep Learning',
      fileUrl: '/uploads/sample-paper-2.pdf',
      fileName: 'paper-fedpriv.pdf',
      fileSize: 987000,
      status: 'submitted',
      decision: 'pending',
      submissionNumber: 'ACPSRS-2025-0002',
      aiAnalysis: {
        plagiarismScore: 7,
        noveltyScore: 9.1,
        clarityScore: 8.8,
        methodologyScore: 9.2,
        overallScore: 9.0,
        summary: 'Exceptional contribution addressing critical privacy concerns in federated learning. The theoretical guarantees are solid.',
        strengths: ['Strong theoretical foundations', 'Practical applicability', 'Clear privacy guarantees'],
        weaknesses: ['Scalability at very large federation sizes not tested'],
        suggestions: ['Consider additional threat model analysis', 'Test on real-world federated datasets'],
        analysedAt: new Date(),
      },
    },
    {
      title: 'MediVision: Multimodal Clinical Report Generation from Medical Imaging',
      abstract: 'We present MediVision, a multimodal AI system that automatically generates comprehensive clinical reports from medical imaging data. Combining vision transformers with domain-specific language models, MediVision achieves radiologist-level accuracy on chest X-ray report generation and demonstrates strong transfer learning capabilities.',
      keywords: ['Medical Imaging', 'Report Generation', 'Multimodal Learning', 'Vision Transformers'],
      authors: [{ user: author1._id, name: 'Alex Thompson', email: 'author@acpsrs.com', institution: 'University of Toronto', isCorresponding: true, order: 1 }],
      submittedBy: author1._id,
      conference: conference._id,
      track: 'Computer Vision',
      fileUrl: '/uploads/sample-paper-3.pdf',
      fileName: 'paper-medivision.pdf',
      fileSize: 1156000,
      status: 'under_review',
      decision: 'accept',
      assignedReviewers: [reviewer1._id, reviewer2._id],
      submissionNumber: 'ACPSRS-2025-0003',
      aiAnalysis: {
        plagiarismScore: 3,
        noveltyScore: 9.3,
        clarityScore: 9.0,
        methodologyScore: 8.8,
        overallScore: 9.1,
        summary: 'Outstanding paper with clear clinical significance. The multimodal approach is innovative and the evaluation is comprehensive.',
        strengths: ['High clinical relevance', 'Rigorous evaluation', 'Novel multimodal fusion'],
        weaknesses: ['Dataset diversity could be improved'],
        suggestions: ['Include error analysis for edge cases', 'Test on more imaging modalities'],
        analysedAt: new Date(),
      },
    },
  ]);

  // Create some reviews
  const Review = require('../models/Review');
  await Review.create({
    paper: papers[0]._id,
    reviewer: reviewer1._id,
    conference: conference._id,
    scores: { originality: 9, technicalQuality: 8, presentation: 8, relevance: 9, significance: 8, overall: 8 },
    confidence: 'high',
    recommendation: 'accept',
    summaryReview: 'This paper presents a genuinely novel approach to dynamic graph representation. The adaptive attention mechanism is well-motivated and the experimental results are convincing.',
    detailedComments: 'The proposed AGTN model demonstrates clear advantages over existing baselines. The ablation study effectively isolates the contribution of each component. Minor concerns: the computational complexity analysis could be more thorough.',
    confidentialComments: 'Strong accept. This work makes a significant contribution to the field.',
    status: 'submitted',
    dueDate: new Date('2025-06-15'),
    submittedAt: new Date(),
  });

  console.log('\n✅ Seed data created successfully!\n');
  console.log('📧 Test Accounts:');
  console.log('  Admin:    admin@acpsrs.com    / Admin@123');
  console.log('  Chair:    chair@acpsrs.com    / Chair@123');
  console.log('  Reviewer: reviewer1@acpsrs.com / Review@123');
  console.log('  Author:   author@acpsrs.com   / Author@123');
  console.log('\n🏛️ Conference: ICAAML 2025 created');
  console.log('📄 3 Sample papers created\n');

  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
