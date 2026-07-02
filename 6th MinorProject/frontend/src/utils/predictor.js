export function calculateJobReadiness({
  academics,
  resume,
  certificate,
  github,
  linkedin,
  platform,
  academicsAnalysis,
  resumeAnalysis,
  certificateAnalysis,
  githubAnalysis,
}) {
  const academicsScore = academicsAnalysis
    ? Math.min(Math.round((academicsAnalysis.score || 0) * 0.24), 24)
    : Math.min(academics.length * 12, 24);

  const resumeScore = resumeAnalysis
    ? Math.min(Math.round((resumeAnalysis.overall?.score || 0) * 0.22), 22)
    : Math.min(resume.length * 22, 22);

  const certificateScore = certificateAnalysis
    ? Math.min(Math.round((certificateAnalysis.totalScore || 0) * 1.5), 20)
    : Math.min(certificate.length * 10, 20);

  const githubScore = githubAnalysis
    ? Math.min(Math.round((githubAnalysis.githubScore || 0) * 0.18), 18)
    : github
      ? 18
      : 0;

  const score =
    academicsScore +
    resumeScore +
    certificateScore +
    githubScore +
    (linkedin ? 8 : 0) +
    Math.min(platform.length * 4, 8);

  const normalizedScore = Math.min(score, 100);

  let status = "Low";
  if (normalizedScore >= 75) status = "High";
  else if (normalizedScore >= 45) status = "Medium";

  const suggestions = [];
  if (!github) suggestions.push("Improve GitHub by adding a profile and public repositories.");
  if (githubAnalysis?.weaknesses?.length) suggestions.push(githubAnalysis.weaknesses[0]);
  if (certificate.length < 2) suggestions.push("Add more certificates to strengthen proof of skills.");
  if (certificateAnalysis?.certificates?.some((item) => item.status !== "VERIFIED")) {
    suggestions.push("Use certificates with verifiable IDs or verification URLs.");
  }
  if (!resume.length) suggestions.push("Upload a resume to improve recruiter readiness.");
  if (resumeAnalysis?.topImprovements?.length) suggestions.push(resumeAnalysis.topImprovements[0]);
  if (academics.length < 2) suggestions.push("Add more academic documents for a fuller academic profile.");
  if (academicsAnalysis?.hasBacklogs) suggestions.push("Clear backlog subjects and improve semester consistency.");
  if (!linkedin) suggestions.push("Link a LinkedIn profile for stronger professional presence.");

  return {
    score: normalizedScore,
    status,
    suggestions: suggestions.length
      ? suggestions
      : [
          "Your portfolio looks strong. Keep GitHub repositories updated and tailor your resume for each role.",
        ],
  };
}
