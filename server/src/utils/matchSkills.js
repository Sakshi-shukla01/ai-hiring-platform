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

const fuzzySkillMatch = (jobSkill, resumeSkill) => {
  return (
    resumeSkill === jobSkill ||
    resumeSkill.includes(jobSkill) ||
    jobSkill.includes(resumeSkill)
  );
};

export const matchSkills = (resumeSkills = [], jobSkills = []) => {
  const normalizedResumeSkills = [...new Set(resumeSkills.map(normalizeSkill))];
  const normalizedJobSkills = [...new Set(jobSkills.map(normalizeSkill))];

  const matchedSkills = normalizedJobSkills.filter((jobSkill) =>
    normalizedResumeSkills.some((resumeSkill) =>
      fuzzySkillMatch(jobSkill, resumeSkill)
    )
  );

  const missingSkills = normalizedJobSkills.filter(
    (jobSkill) =>
      !normalizedResumeSkills.some((resumeSkill) =>
        fuzzySkillMatch(jobSkill, resumeSkill)
      )
  );

  const extraSkills = normalizedResumeSkills.filter(
    (resumeSkill) =>
      !normalizedJobSkills.some((jobSkill) =>
        fuzzySkillMatch(jobSkill, resumeSkill)
      )
  );

  const matchScore =
    normalizedJobSkills.length === 0
      ? 0
      : Math.round((matchedSkills.length / normalizedJobSkills.length) * 100);

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    extraSkills,
  };
};