const skillAliases = {
  "react.js": "react",
  "reactjs": "react",
  "node.js": "node",
  "nodejs": "node",
  "express.js": "express",
  "expressjs": "express",
  "js": "javascript",
  "py": "python",
  "scikit learn": "scikit-learn",
  "sklearn": "scikit-learn",
  "tf": "tensorflow",
  "power bi": "powerbi",
  "ms excel": "excel",
  "mongo": "mongodb",
};

const normalizeSkill = (skill = "") => {
  const cleaned = skill
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[()]/g, "");

  return skillAliases[cleaned] || cleaned;
};

const exactMatch = (jobSkill, resumeSkill) => jobSkill === resumeSkill;

const fuzzyMatch = (jobSkill, resumeSkill) => {
  return (
    resumeSkill === jobSkill ||
    resumeSkill.includes(jobSkill) ||
    jobSkill.includes(resumeSkill)
  );
};

export const calculateDeterministicScore = (resumeSkills = [], jobSkills = []) => {
  const normalizedResumeSkills = [...new Set(resumeSkills.map(normalizeSkill))];
  const normalizedJobSkills = [...new Set(jobSkills.map(normalizeSkill))];

  const matchedSkills = normalizedJobSkills.filter((jobSkill) =>
    normalizedResumeSkills.some((resumeSkill) =>
      exactMatch(jobSkill, resumeSkill)
    )
  );

  const missingSkills = normalizedJobSkills.filter(
    (jobSkill) =>
      !normalizedResumeSkills.some((resumeSkill) =>
        exactMatch(jobSkill, resumeSkill)
      )
  );

  const score =
    normalizedJobSkills.length === 0
      ? 0
      : Math.round((matchedSkills.length / normalizedJobSkills.length) * 100);

  return {
    score,
    matchedSkills,
    missingSkills,
    normalizedResumeSkills,
    normalizedJobSkills,
  };
};

export const calculateFuzzyScore = (resumeSkills = [], jobSkills = []) => {
  const normalizedResumeSkills = [...new Set(resumeSkills.map(normalizeSkill))];
  const normalizedJobSkills = [...new Set(jobSkills.map(normalizeSkill))];

  const fuzzyMatchedSkills = normalizedJobSkills.filter((jobSkill) =>
    normalizedResumeSkills.some((resumeSkill) =>
      fuzzyMatch(jobSkill, resumeSkill)
    )
  );

  const fuzzyMissingSkills = normalizedJobSkills.filter(
    (jobSkill) =>
      !normalizedResumeSkills.some((resumeSkill) =>
        fuzzyMatch(jobSkill, resumeSkill)
      )
  );

  const score =
    normalizedJobSkills.length === 0
      ? 0
      : Math.round((fuzzyMatchedSkills.length / normalizedJobSkills.length) * 100);

  return {
    score,
    fuzzyMatchedSkills,
    fuzzyMissingSkills,
  };
};

export const calculateFinalResumeScore = ({
  deterministicScore = 0,
  fuzzyScore = 0,
  aiSemanticScore = 0,
}) => {
  return Math.round(
    0.5 * deterministicScore +
    0.2 * fuzzyScore +
    0.3 * aiSemanticScore
  );
};