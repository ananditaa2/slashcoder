const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${BACKEND_URL}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    throw new Error(payload?.detail || payload?.message || "Backend request failed");
  }

  return payload;
}

async function postFiles(path, fieldName, files) {
  const formData = new FormData();
  files.forEach((file) => formData.append(fieldName, file));
  return request(path, {
    method: "POST",
    body: formData,
  });
}

export const backendApi = {
  analyzeAcademics(files) {
    return postFiles("/analyze/cgpa", "marksheetFile", files);
  },
  analyzeCertificates(files) {
    return postFiles("/analyze/certifications", "certFiles", files);
  },
  analyzeResume(file) {
    return postFiles("/analyze/resume", "resumeFile", [file]);
  },
  analyzeGithub(githubUsername) {
    return request("/analyze/github", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ githubUsername }),
    });
  },
};
