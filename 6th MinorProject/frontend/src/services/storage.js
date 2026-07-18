const STORAGE_KEYS = {
  auth: "student-portfolio-auth",
  users: "student-portfolio-users",
  academics: "student-portfolio-academics",
  resume: "student-portfolio-resume",
  certificate: "student-portfolio-certificate",
  github: "student-portfolio-github",
  linkedin: "student-portfolio-linkedin",
  platform: "student-portfolio-platform",
  academicsAnalysis: "student-portfolio-academics-analysis",
  resumeAnalysis: "student-portfolio-resume-analysis",
  certificateAnalysis: "student-portfolio-certificate-analysis",
  githubAnalysis: "student-portfolio-github-analysis",
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const storage = {
  getAuth() {
    return read(STORAGE_KEYS.auth, null);
  },
  setAuth(value) {
    write(STORAGE_KEYS.auth, value);
  },
  clearAuth() {
    localStorage.removeItem(STORAGE_KEYS.auth);
  },
  getUsers() {
    return read(STORAGE_KEYS.users, []);
  },
  saveUser(user) {
    const users = read(STORAGE_KEYS.users, []);
    const nextUsers = [...users, user];
    write(STORAGE_KEYS.users, nextUsers);
    return user;
  },
  findUserByEmail(email) {
    const users = read(STORAGE_KEYS.users, []);
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
  },
  getFiles(type) {
    return read(STORAGE_KEYS[type], []);
  },
  setFiles(type, files) {
    write(STORAGE_KEYS[type], files);
  },
  updateFileVerification(type, fileId, fields) {
    const files = this.getFiles(type);
    const nextFiles = files.map((file) => 
      file.id === fileId ? { ...file, ...fields } : file
    );
    this.setFiles(type, nextFiles);
    return nextFiles;
  },
  getGithub() {
    return read(STORAGE_KEYS.github, null);
  },
  setGithub(value) {
    write(STORAGE_KEYS.github, value);
  },
  getLinkedIn() {
    return read(STORAGE_KEYS.linkedin, null);
  },
  setLinkedIn(value) {
    write(STORAGE_KEYS.linkedin, value);
  },
  getPlatform() {
    return read(STORAGE_KEYS.platform, []);
  },
  setPlatform(value) {
    write(STORAGE_KEYS.platform, value);
  },
  getAnalysis(type) {
    return read(STORAGE_KEYS[type], null);
  },
  setAnalysis(type, value) {
    write(STORAGE_KEYS[type], value);
  },
};
