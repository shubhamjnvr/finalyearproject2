/**
 * Document Loader for RAG Pipeline
 * Loads company JSON documents, flattens nested data into chunks,
 * and prepares them for embedding and vector storage.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');

/**
 * Load all company documents from the data directory
 */
export const loadAllDocuments = () => {
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  const documents = [];

  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const chunks = chunkDocument(data);
    documents.push(...chunks);
  }

  console.log(`📄 Loaded ${documents.length} document chunks from ${files.length} company files`);
  return documents;
};

/**
 * Chunk a company JSON into meaningful text segments for embedding.
 * Each chunk contains metadata about the source company and topic.
 */
const chunkDocument = (data) => {
  const company = data.company;
  const chunks = [];

  // Overview chunk
  chunks.push({
    content: `${company} (${data.fullName}) Overview: ${data.overview}`,
    metadata: { company, topic: 'overview', source: `${company.toLowerCase()}.json` },
  });

  // Recruitment process chunks (one per round)
  if (data.recruitmentProcess) {
    const processOverview = data.recruitmentProcess
      .map((r) => `Round ${r.round}: ${r.name} - ${r.description}`)
      .join('\n');
    chunks.push({
      content: `${company} Recruitment Process:\n${processOverview}`,
      metadata: { company, topic: 'recruitment_process', source: `${company.toLowerCase()}.json` },
    });

    for (const round of data.recruitmentProcess) {
      chunks.push({
        content: `${company} Round ${round.round} - ${round.name}: ${round.description}\nTips: ${round.tips}`,
        metadata: { company, topic: `round_${round.round}`, source: `${company.toLowerCase()}.json` },
      });
    }
  }

  // Eligibility chunk
  if (data.eligibility) {
    const elig = data.eligibility;
    chunks.push({
      content: `${company} Eligibility Criteria: CGPA: ${elig.cgpa}, Backlogs Allowed: ${elig.backlogsAllowed}, Eligible Branches: ${elig.branches?.join(', ')}, Gap Policy: ${elig.gap}`,
      metadata: { company, topic: 'eligibility', source: `${company.toLowerCase()}.json` },
    });
  }

  // Salary package chunk
  if (data.salaryPackage) {
    const salaryText = Object.entries(data.salaryPackage)
      .map(([key, val]) => `${key}: CTC ${val.ctc}, Role: ${val.role}`)
      .join('\n');
    chunks.push({
      content: `${company} Salary Packages:\n${salaryText}`,
      metadata: { company, topic: 'salary', source: `${company.toLowerCase()}.json` },
    });
  }

  // Most asked topics chunks
  if (data.mostAskedTopics) {
    for (const [type, topics] of Object.entries(data.mostAskedTopics)) {
      chunks.push({
        content: `${company} Most Asked ${type.charAt(0).toUpperCase() + type.slice(1)} Topics: ${topics.join(', ')}`,
        metadata: { company, topic: `most_asked_${type}`, source: `${company.toLowerCase()}.json` },
      });
    }
  }

  // Common HR questions chunk
  if (data.commonHRQuestions) {
    chunks.push({
      content: `${company} Common HR Interview Questions:\n${data.commonHRQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`,
      metadata: { company, topic: 'hr_questions', source: `${company.toLowerCase()}.json` },
    });
  }

  // Interview experiences chunks
  if (data.interviewExperiences) {
    for (const exp of data.interviewExperiences) {
      chunks.push({
        content: `${company} Interview Experience (${exp.year}): ${exp.title}\n${exp.content}\nResult: ${exp.result}`,
        metadata: { company, topic: 'interview_experience', source: `${company.toLowerCase()}.json` },
      });
    }
  }

  // Preparation tips chunk
  if (data.preparationTips) {
    chunks.push({
      content: `${company} Preparation Tips:\n${data.preparationTips.map((t, i) => `${i + 1}. ${t}`).join('\n')}`,
      metadata: { company, topic: 'preparation_tips', source: `${company.toLowerCase()}.json` },
    });
  }

  return chunks;
};

export default { loadAllDocuments };
