export const getResumeAnalysisPrompt = (targetRole, resumeText, jobDescription = '') => {
  const jdSection = jobDescription ? `\nHere is the target Job Description to compare against:\n${jobDescription}\n` : '';
  return `You are an expert ATS resume analyst and career coach.

Analyze the following resume for the role: ${targetRole}
${jdSection}
Return ONLY a valid JSON object with no extra text, no markdown, no explanation, and no surrounding \`\`\`json blocks. If the input resume content appears completely blank or garbage, output low scores and placeholder feedback indicating that parsing was unsuccessful.

Structure of the required JSON:
{
  "ats_score": number between 0 and 100,
  "section_scores": {
    "summary": number between 0 and 100,
    "experience": number between 0 and 100,
    "skills": number between 0 and 100,
    "education": number between 0 and 100
  },
  "keyword_match": {
    "matched": ["keyword1", "keyword2"],
    "missing": ["keyword3", "keyword4"]
  },
  "strengths": ["strength1", "strength2"],
  "improvements": ["fix1", "fix2"],
  "suggested_skills": ["skill1", "skill2"],
  "rewritten_summary": "Improved summary text here"
}

Resume Content:
${resumeText}`;
};

export const getSectionEnhancerPrompt = (sectionType, targetRole, originalContent) => {
  return `You are a professional resume writer specializing in tech roles.

Rewrite the following resume section using strong action verbs, quantified impact, and STAR (Situation, Task, Action, Result) format where applicable.

Section Type: ${sectionType}
Target Role: ${targetRole}
Original Content:
${originalContent}

Return only the improved version with no explanation, no markdown tags, and no extra text.`;
};

export const getSkillSuggesterPrompt = (targetRole, existingSkills = []) => {
  const existingStr = existingSkills.length > 0 ? `Current skills: ${existingSkills.join(', ')}` : 'No skills listed yet';
  return `You are a professional technical recruiter and talent analyst.
Suggest 5 to 10 highly relevant skills for a candidate targeting the role of: "${targetRole}".
${existingStr}

Return ONLY a JSON array of strings containing the suggested skills. Do not return any markdown code blocks, explanation or extra text. Example response: ["React.js", "Redux", "TypeScript"]`;
};
