  # Project Hand-Off Document

  ## Project Title

  **Student Portfolio and Placement Readiness Analysis System**

  ## Document Purpose

  This document is a complete hand-off guide for developers, evaluators, research-paper authors, and AI assistants who need to understand, maintain, explain, or extend this project.

  The project combines a modern web dashboard with a Python backend that analyzes student career-readiness inputs such as academic marksheets, resume PDFs, certificates, GitHub profile data, LinkedIn profile links, and coding platform links. The final output is a student-facing portfolio dashboard and a placement/job-readiness score.

  ## Executive Summary

  The system is a full-stack student portfolio application. It helps students collect and evaluate career-related evidence in one place:

  - Academic documents
  - Resume files
  - Certificates
  - GitHub profile
  - LinkedIn profile
  - Coding platform or portfolio links

  The frontend is built with **React, Vite, Tailwind CSS, Framer Motion, and Lucide React icons**. It provides authentication, document upload, profile-link previews, dashboards, and readiness prediction.

  The backend is built with **FastAPI**. It provides document and profile analysis APIs. The backend uses PDF parsing, OCR fallback, OpenAI-based analysis, and GitHub REST API scoring.

  The application is currently local-first. Most frontend data is stored in browser `localStorage`. Backend analysis results are also saved in `localStorage` after API calls. There is no database and no production authentication server in the current version.

  ## High-Level Goals

  The project aims to:

  1. Provide students with a centralized portfolio workspace.
  2. Convert raw student documents into useful employability metrics.
  3. Give a placement-readiness score based on academic strength, resume quality, certificates, GitHub activity, LinkedIn presence, and platform links.
  4. Demonstrate how AI-assisted document analysis can support career-readiness assessment.
  5. Offer a research-friendly architecture for evaluating automated employability profiling.

  ## Technology Stack

  ### Frontend

  | Area | Technology |
  |---|---|
  | UI framework | React 18 |
  | Build tool | Vite |
  | Routing | React Router DOM |
  | Styling | Tailwind CSS v4 |
  | Animation | Framer Motion |
  | Icons | Lucide React |
  | Data persistence | Browser `localStorage` |
  | API calls | Native `fetch` |

  ### Backend

  | Area | Technology |
  |---|---|
  | API framework | FastAPI |
  | Server | Uvicorn |
  | PDF parsing | pdfplumber, pypdf |
  | OCR fallback | pdf2image, pytesseract, Pillow |
  | External profile data | GitHub REST API |
  | AI analysis | OpenAI API |
  | HTTP calls | requests, urllib |
  | Environment config | python-dotenv |

  ## Folder Structure

  ```text
  6th MinorProject/
    package.json
    package-lock.json
    frontend-dev.log
    frontend-dev-error.log
    PROJECT_HANDOFF_DOCUMENT.md

    frontend/
      package.json
      vite.config.js
      postcss.config.js
      index.html
      src/
        main.jsx
        App.jsx
        index.css
        components/
        context/
        hooks/
        pages/
        services/
        utils/
      dist/
      node_modules/

    backend/
      README.md
      requirements.txt
      main.py
      app/
        __init__.py
        routes.py
        agents/
          Academic_agent.py
          resume_agent.py
          github_agent.py
          certificate_agent/
            __init__.py
            certificate_agent.py
  ```

  Generated and dependency folders such as `node_modules/` and `frontend/dist/` are not core source files, although `dist/` contains a built frontend bundle.

  ## System Architecture

  ### Conceptual Architecture

  ```text
  User
    |
    v
  React Frontend
    |
    | stores login, files, links, analysis results
    v
  Browser localStorage

  React Frontend
    |
    | HTTP requests
    v
  FastAPI Backend
    |
    | document parsing, OCR, scoring, API calls
    v
  Analyzer Agents
    |
    | optional external calls
    v
  OpenAI API / GitHub API
  ```

  ### Component Architecture

  ```text
  Frontend Layer
    App.jsx
      Defines all routes
    AppShell.jsx
      Shared authenticated dashboard layout
    Pages
      DashboardPage
      AcademicsPage
      ResumePage
      CertificatePage
      GithubPage
      LinkedInPage
      PlatformPage
      JobReadinessPage
    Services
      storage.js
      backendApi.js
      mockProfiles.js
    Utils
      predictor.js
      file.js
      navigation.js

  Backend Layer
    main.py
      Creates FastAPI app and CORS config
    routes.py
      Defines /analyze endpoints
    agents/
      Academic_agent.py
      resume_agent.py
      github_agent.py
      certificate_agent.py
  ```

  ### Runtime Flow

  ```text
  1. User opens frontend.
  2. User creates local account or logs in.
  3. Frontend stores auth state in localStorage.
  4. User uploads PDFs or adds profile links.
  5. Uploaded PDFs are converted to data URLs and stored in localStorage.
  6. User clicks analysis buttons.
  7. Frontend converts saved data URLs back to File objects.
  8. Frontend sends files/profile data to FastAPI backend.
  9. Backend analyzer agent processes the input.
  10. Backend returns structured JSON.
  11. Frontend displays analysis and stores result in localStorage.
  12. Job readiness page combines all available evidence into a final score.
  ```

  ## Frontend Detailed Explanation

  ### Entry Point

  File: `frontend/src/main.jsx`

  Responsibilities:

  - Mounts the React application.
  - Wraps the app with:
    - `BrowserRouter`
    - `ThemeProvider`
    - `ToastProvider`
  - Imports global styles from `index.css`.

  ### Routing

  File: `frontend/src/App.jsx`

  Routes:

  | Route | Page | Protected |
  |---|---|---|
  | `/login` | LoginPage | No |
  | `/` | DashboardPage | Yes |
  | `/academics` | AcademicsPage | Yes |
  | `/resume` | ResumePage | Yes |
  | `/certificate` | CertificatePage | Yes |
  | `/github` | GithubPage | Yes |
  | `/linkedin` | LinkedInPage | Yes |
  | `/platform` | PlatformPage | Yes |
  | `/job-readiness` | JobReadinessPage | Yes |
  | `*` | Redirects to `/` | Yes via destination |

  ### Authentication

  Files:

  - `frontend/src/pages/LoginPage.jsx`
  - `frontend/src/components/ProtectedRoute.jsx`
  - `frontend/src/hooks/useAuthUser.js`
  - `frontend/src/services/storage.js`

  Current authentication is local-only:

  - Signup creates a user object in `localStorage`.
  - Login checks email and password against saved local users.
  - Auth state is stored under `student-portfolio-auth`.
  - Protected routes redirect unauthenticated users to `/login`.

  Important limitation:

  Passwords are stored in plain text in browser `localStorage`. This is acceptable for a prototype but not secure for production.

  ### Layout

  File: `frontend/src/components/AppShell.jsx`

  Responsibilities:

  - Provides sidebar navigation.
  - Shows current user information.
  - Supports light/dark theme toggle.
  - Provides logout button.
  - Provides responsive mobile menu.
  - Wraps all authenticated pages.

  ### Theme System

  File: `frontend/src/context/ThemeContext.jsx`

  Details:

  - Theme is either `dark` or `light`.
  - Theme is stored in `localStorage` under `student-portfolio-theme`.
  - The `dark` class is toggled on `document.documentElement`.
  - Default theme is dark.

  ### Toast Notification System

  File: `frontend/src/context/ToastContext.jsx`

  Details:

  - Provides `showToast`.
  - Supports success, error, and info styles.
  - Toasts auto-dismiss after 3200 ms.
  - Uses Framer Motion for animation.

  ### Styling

  File: `frontend/src/index.css`

  The app uses Tailwind CSS v4 with custom theme variables:

  - `--color-primary: #4f46e5`
  - `--color-secondary: #22c55e`
  - `--font-sans: Inter`

  The common visual style is a glassmorphism layout through the `.glass` class.

  ## Core Frontend Pages

  ### Dashboard Page

  File: `frontend/src/pages/DashboardPage.jsx`

  Purpose:

  - Displays portfolio overview.
  - Shows document counts, connected profiles, and readiness score.
  - Links to all major sections.

  Inputs:

  - Academic files
  - Resume files
  - Certificate files
  - GitHub profile
  - LinkedIn profile
  - Platform links

  Output:

  - Summary stat cards
  - Smart insight text
  - Navigation cards

  ### Academics Page

  File: `frontend/src/pages/AcademicsPage.jsx`

  Purpose:

  - Upload academic PDFs such as marksheets or transcripts.
  - Send uploaded files to backend endpoint `/analyze/cgpa`.
  - Display CGPA, academic score, backlog status, semester-wise SGPA, trend, and summary.

  Backend service used:

  - `backendApi.analyzeAcademics(files)`

  Expected backend response:

  ```json
  {
    "cgpa": 8.2,
    "scale": 10,
    "score": 80,
    "hasBacklogs": false,
    "backlogCount": 0,
    "semesters": [
      {
        "semester": 1,
        "sgpa": 8.1,
        "has_backlog": false
      }
    ],
    "category": "Without Backlogs",
    "trend": "stable",
    "summary": "Academic profile summary"
  }
  ```

  ### Resume Page

  File: `frontend/src/pages/ResumePage.jsx`

  Purpose:

  - Upload resume PDFs.
  - Send latest resume to backend endpoint `/analyze/resume`.
  - Display ATS score, SDE score, overall score, verdict, strengths, and improvements.

  Backend service used:

  - `backendApi.analyzeResume(file)`

  Expected backend response:

  ```json
  {
    "ats": {
      "score": 85,
      "issues": []
    },
    "sde": {
      "score": 78,
      "strengths": [],
      "weaknesses": [],
      "summary": "Resume summary"
    },
    "overall": {
      "score": 81,
      "verdict": "Placement Ready"
    },
    "suggestions": [],
    "topImprovements": []
  }
  ```

  ### Certificate Page

  File: `frontend/src/pages/CertificatePage.jsx`

  Purpose:

  - Upload certificate PDFs.
  - Send certificates to backend endpoint `/analyze/certifications`.
  - Display verification status, provider, provider tier, score, total score, and notes.

  Backend service used:

  - `backendApi.analyzeCertificates(files)`

  Expected backend response:

  ```json
  {
    "score": 3.5,
    "totalScore": 7,
    "certificates": [
      {
        "fileName": "certificate.pdf",
        "status": "VERIFIED",
        "score": 5,
        "credentialId": "ABC-123",
        "verificationUrl": "https://example.com/verify",
        "provider": "AWS",
        "providerTier": "TIER_1",
        "notes": []
      }
    ],
    "summary": "Processed certificate summary"
  }
  ```

  Important UI limitation:

  The backend supports PDF, PNG, JPG, and JPEG certificates, but the frontend upload component currently allows only PDFs.

  ### GitHub Page

  File: `frontend/src/pages/GithubPage.jsx`

  Purpose:

  - Accept a GitHub profile URL.
  - Create a frontend mock profile card.
  - Send extracted username to backend endpoint `/analyze/github`.
  - Display GitHub score, strengths, weaknesses, and top project count.

  Frontend profile preview:

  - Uses `fetchGithubProfile` from `mockProfiles.js`.
  - This function does not call real GitHub for preview.
  - It extracts the username from the URL and generates mock counts/avatar.

  Backend analysis:

  - Uses real GitHub REST API.
  - Scores original repositories based on quality, descriptions, activity, tech stack, consistency, and README coverage.

  ### LinkedIn Page

  File: `frontend/src/pages/LinkedInPage.jsx`

  Purpose:

  - Accept a LinkedIn profile URL.
  - Generate a mock LinkedIn preview card.
  - Store LinkedIn presence for readiness scoring.

  Important limitation:

  No real LinkedIn API is used. The preview is generated from the URL slug only.

  ### Platform Page

  File: `frontend/src/pages/PlatformPage.jsx`

  Purpose:

  - Accept coding platform, portfolio, or professional URLs.
  - Create simple preview cards.
  - Store platform links for readiness scoring.

  Examples:

  - LeetCode
  - HackerRank
  - Codeforces
  - Portfolio website
  - Personal blog

  ### Job Readiness Page

  File: `frontend/src/pages/JobReadinessPage.jsx`

  Purpose:

  - Combines all stored documents, links, and backend analysis results.
  - Generates a final readiness score and suggestions.

  Scoring logic is implemented in:

  `frontend/src/utils/predictor.js`

  ## Frontend Services and Utilities

  ### `storage.js`

  File: `frontend/src/services/storage.js`

  Centralized wrapper around `localStorage`.

  Storage keys:

  | Key Purpose | localStorage Key |
  |---|---|
  | Auth | `student-portfolio-auth` |
  | Users | `student-portfolio-users` |
  | Academics files | `student-portfolio-academics` |
  | Resume files | `student-portfolio-resume` |
  | Certificate files | `student-portfolio-certificate` |
  | GitHub profile | `student-portfolio-github` |
  | LinkedIn profile | `student-portfolio-linkedin` |
  | Platform links | `student-portfolio-platform` |
  | Academics analysis | `student-portfolio-academics-analysis` |
  | Resume analysis | `student-portfolio-resume-analysis` |
  | Certificate analysis | `student-portfolio-certificate-analysis` |
  | GitHub analysis | `student-portfolio-github-analysis` |

  ### `backendApi.js`

  File: `frontend/src/services/backendApi.js`

  Purpose:

  - Defines frontend functions for calling backend endpoints.
  - Uses `VITE_BACKEND_URL` if provided.
  - Defaults to `http://127.0.0.1:8000`.

  Functions:

  | Function | Backend Endpoint |
  |---|---|
  | `analyzeAcademics(files)` | `POST /analyze/cgpa` |
  | `analyzeCertificates(files)` | `POST /analyze/certifications` |
  | `analyzeResume(file)` | `POST /analyze/resume` |
  | `analyzeGithub(username)` | `POST /analyze/github` |

  ### `file.js`

  File: `frontend/src/utils/file.js`

  Purpose:

  - Validates PDFs.
  - Converts files to data URLs.
  - Converts data URLs back to `File` objects.
  - Formats dates and file sizes.

  Important details:

  - `serializePdfFiles` stores each uploaded file as an object with:
    - `id`
    - `name`
    - `size`
    - `type`
    - `uploadedAt`
    - `dataUrl`
    - `url`

  ### `predictor.js`

  File: `frontend/src/utils/predictor.js`

  Purpose:

  - Computes job readiness score.
  - Generates suggestions.

  Scoring weights:

  | Component | Max Score |
  |---|---:|
  | Academics | 24 |
  | Resume | 22 |
  | Certificates | 20 |
  | GitHub | 18 |
  | LinkedIn | 8 |
  | Platform links | 8 |
  | Total | 100 |

  If backend analysis exists, the predictor uses backend scores. If not, it uses simpler presence/count-based scoring.

  Readiness categories:

  | Score Range | Status |
  |---|---|
  | 0 to 44 | Low |
  | 45 to 74 | Medium |
  | 75 to 100 | High |

  ## Backend Detailed Explanation

  ### Backend Entry Point

  File: `backend/main.py`

  Responsibilities:

  - Loads environment variables with `load_dotenv()`.
  - Creates FastAPI app.
  - Enables CORS for all origins.
  - Defines root and health endpoints.
  - Mounts analysis router under `/analyze`.

  Endpoints:

  | Method | Path | Purpose |
  |---|---|---|
  | GET | `/` | Basic server running message |
  | GET | `/health` | Health check |

  ### Backend Router

  File: `backend/app/routes.py`

  Endpoints:

  | Method | Path | Input | Agent |
  |---|---|---|---|
  | POST | `/analyze/cgpa` | Multiple PDF files as `marksheetFile` | Academic agent |
  | POST | `/analyze/certifications` | Multiple files as `certFiles` | Certificate agent |
  | POST | `/analyze/resume` | Single PDF as `resumeFile` | Resume agent |
  | POST | `/analyze/github` | JSON body with `githubUsername` | GitHub agent |

  The router performs validation and converts uploaded files into bytes before passing them to agents.

  ## Backend Analyzer Agents

  ### Academic Agent

  File: `backend/app/agents/Academic_agent.py`

  Purpose:

  Analyze marksheet PDFs and produce CGPA, backlog status, academic score, semester trend, and summary.

  Main function:

  ```python
  analyze_cgpa_marksheets(pdf_files: list[bytes]) -> CgpaResult
  ```

  Processing steps:

  1. Receive one or more PDF files as bytes.
  2. Extract text using `pdfplumber`.
  3. If extracted text is too short, use OCR fallback:
    - `pdf2image`
    - `pytesseract`
  4. Send extracted text to OpenAI for structured parsing.
  5. Extract:
    - semester number
    - SPI/SGPA
    - active backlog status
  6. Validate SGPA.
  7. If SGPA is invalid, estimate SGPA from credits and grade points.
  8. Detect active backlog using both LLM and regex rules.
  9. Calculate CGPA as mean of semester SGPAs.
  10. Calculate academic score.
  11. Calculate trend:
    - increasing
    - decreasing
    - stable
  12. Return structured result.

  Academic scoring:

  | CGPA Range | Base Score |
  |---|---:|
  | 8.5 and above | 95 |
  | 7.5 to 8.49 | 80 |
  | 6.5 to 7.49 | 60 |
  | Below 6.5 | 40 |

  Backlog penalty:

  - If active backlog exists, subtract 15 points.
  - Final score is clamped between 0 and 100.

  ### Resume Agent

  File: `backend/app/agents/resume_agent.py`

  Purpose:

  Analyze resume PDF quality for ATS compatibility and SDE placement readiness.

  Main function:

  ```python
  analyze_resume_pdf(pdf_bytes: bytes) -> ResumeAgentResult
  ```

  Processing steps:

  1. Receive resume PDF bytes.
  2. Extract text using `pdfplumber`.
  3. If extraction is weak, use OCR fallback.
  4. Calculate ATS score with local heuristics.
  5. If text is unreadable, return a low-score result immediately.
  6. Send resume text to OpenAI for SDE evaluation.
  7. Parse structured JSON response.
  8. Compute overall score as:

  ```text
  overall_score = ATS score * 0.4 + SDE score * 0.6
  ```

  9. Apply extra penalty if ATS score is very low.
  10. Return ATS, SDE, overall verdict, suggestions, and top improvements.

  ATS heuristics check:

  - Resume text extractability
  - Table-like formatting
  - Possible multi-column formatting
  - Presence of standard headings:
    - Education
    - Skills
    - Projects
    - Experience
    - Contact

  SDE scoring dimensions:

  | Dimension | Weight |
  |---|---:|
  | Projects | 40% |
  | Skills | 25% |
  | Coding | 15% |
  | Experience | 10% |
  | Education | 10% |

  Verdict mapping:

  | Score Range | Verdict |
  |---|---|
  | 0 to 40 | Not Ready |
  | 41 to 55 | Needs Work |
  | 56 to 70 | Almost There |
  | 71 to 85 | Placement Ready |
  | 86 to 100 | Highly Competitive |

  ### Certificate Agent

  File: `backend/app/agents/certificate_agent/certificate_agent.py`

  Purpose:

  Analyze uploaded certificates, verify whether credential proof exists, classify provider tier, and assign scores.

  Main function:

  ```python
  analyze_certificates(certificate_files: list[CertificateInput]) -> CertificateAgentResult
  ```

  Supported file types:

  - PDF
  - PNG
  - JPG
  - JPEG

  Processing steps:

  1. Receive one or more certificate files.
  2. Validate file type.
  3. Convert file bytes to base64 data URL.
  4. Send file to OpenAI Responses API.
  5. Ask OpenAI to extract:
    - verification status
    - credential ID
    - verification URL
    - provider
    - provider tier
    - reason
  6. Validate credential ID and verification URL locally.
  7. Apply strict rule:
    - No valid credential ID or verification URL means certificate is not verified.
  8. Score certificate based on provider tier.
  9. Return per-certificate results, total score, average score, and summary.

  Provider tiers:

  | Tier | Examples | Score |
  |---|---|---:|
  | TIER_1 | AWS, Google, Microsoft, IITs, Stanford | 5 |
  | TIER_2 | Coursera, edX, NPTEL | 3 |
  | TIER_3 | Udemy, unknown providers | 1 |
  | UNKNOWN | Unmapped providers | 0 |

  Important rule:

  Even if the provider is strong, the score is zero unless a valid credential ID or verification URL exists.

  ### GitHub Agent

  File: `backend/app/agents/github_agent.py`

  Purpose:

  Evaluate a GitHub profile based on public repository signals.

  Main function:

  ```python
  analyze_github_profile(github_username: str) -> GithubAgentResult
  ```

  Processing steps:

  1. Receive GitHub username.
  2. Fetch public repositories from GitHub API.
  3. Exclude forks.
  4. Filter out very low-signal repositories.
  5. Check README presence for each valid repository.
  6. Score repository quality, activity, project count, tech stack diversity, consistency, and README coverage.
  7. Select top projects.
  8. Generate strengths, weaknesses, and summary.

  GitHub scoring weights:

  | Component | Weight |
  |---|---:|
  | Project quality | 35% |
  | Recent activity | 20% |
  | Project count | 15% |
  | Tech stack diversity | 15% |
  | Consistency | 10% |
  | README coverage | 5% |

  GitHub API behavior:

  - `404` means user not found.
  - `403` means GitHub API rate limit reached.
  - Optional `GITHUB_TOKEN` can be configured to reduce rate-limit issues.

  ## API Reference

  ### `GET /`

  Response:

  ```json
  {
    "message": "Placement Readiness Python backend is running"
  }
  ```

  ### `GET /health`

  Response:

  ```json
  {
    "status": "ok",
    "message": "Server is healthy"
  }
  ```

  ### `POST /analyze/cgpa`

  Content type:

  `multipart/form-data`

  Field:

  - `marksheetFile`: one or more PDF files

  Returns:

  - CGPA
  - academic score
  - backlog status
  - semester details
  - trend
  - summary

  ### `POST /analyze/certifications`

  Content type:

  `multipart/form-data`

  Field:

  - `certFiles`: one or more certificate files

  Returns:

  - average score
  - total score
  - certificate-wise verification results
  - summary

  ### `POST /analyze/resume`

  Content type:

  `multipart/form-data`

  Field:

  - `resumeFile`: one PDF file

  Returns:

  - ATS score
  - SDE score
  - overall score
  - verdict
  - suggestions

  ### `POST /analyze/github`

  Content type:

  `application/json`

  Request:

  ```json
  {
    "githubUsername": "example-user"
  }
  ```

  Returns:

  - GitHub score
  - summary
  - top projects
  - strengths
  - weaknesses

  ## Data Persistence Model

  The current application does not use a database. Instead, the frontend stores nearly all state in browser `localStorage`.

  ### Stored User Object

  ```json
  {
    "id": "uuid",
    "name": "Student User",
    "email": "student@example.com",
    "password": "plain-text-password",
    "createdAt": "2026-05-04T12:00:00.000Z"
  }
  ```

  ### Stored Auth Object

  ```json
  {
    "id": "uuid",
    "email": "student@example.com",
    "name": "Student User",
    "isLoggedIn": true
  }
  ```

  ### Stored Uploaded File Object

  ```json
  {
    "id": "uuid",
    "name": "resume.pdf",
    "size": 123456,
    "type": "application/pdf",
    "uploadedAt": "2026-05-04T12:00:00.000Z",
    "dataUrl": "data:application/pdf;base64,...",
    "url": "data:application/pdf;base64,..."
  }
  ```

  ## Environment Variables

  Backend uses environment variables loaded from `.env`.

  | Variable | Required | Purpose |
  |---|---|---|
  | `OPENAI_API_KEY` | Required for academic, resume, certificate analysis | Calls OpenAI API |
  | `OPENAI_MODEL` | Optional | Defaults to `gpt-4.1-mini` |
  | `GITHUB_TOKEN` | Optional | Increases GitHub API rate limits |

  Frontend uses:

  | Variable | Required | Purpose |
  |---|---|---|
  | `VITE_BACKEND_URL` | Optional | Backend base URL, defaults to `http://127.0.0.1:8000` |

  ## Setup Instructions

  ### Frontend Setup

  From the project root:

  ```powershell
  cmd /c npm install
  cmd /c npm run dev
  ```

  Or from the frontend folder:

  ```powershell
  cd frontend
  cmd /c npm install
  cmd /c npm run dev
  ```

  PowerShell note:

  Direct `npm` may fail on some Windows systems because `npm.ps1` is blocked by execution policy. Using `cmd /c npm ...` avoids that issue.

  ### Backend Setup

  ```powershell
  cd backend
  python -m venv .venv
  .venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  ```

  Create `.env` in `backend/`:

  ```text
  OPENAI_API_KEY=your_api_key_here
  OPENAI_MODEL=gpt-4.1-mini
  GITHUB_TOKEN=optional_github_token
  ```

  Start backend:

  ```powershell
  uvicorn main:app --reload --port 8000
  ```

  ### OCR Requirements

  For scanned PDFs, OCR may require:

  - Tesseract installed and available on PATH.
  - Poppler installed and available on PATH.

  Without these tools, text-based PDFs may still work, but scanned/image PDFs can fail.

  ## Current Verification Status

  The frontend build was attempted from the project root with:

  ```powershell
  cmd /c npm run build
  ```

  It failed with:

  ```text
  Error: spawn EPERM
  ```

  This error occurs while Vite/esbuild tries to start a child process. A similar failure exists in `frontend-dev-error.log`.

  This appears to be an environment or permission issue, not necessarily a React source-code syntax issue. Common causes include:

  - Antivirus blocking `esbuild.exe`
  - Windows permission restrictions
  - Running from a restricted drive/folder
  - Corrupted `node_modules`
  - Esbuild binary blocked by OS policy

  ## Known Limitations

  1. Authentication is local-only and not secure for production.
  2. Passwords are stored in plain text in browser `localStorage`.
  3. There is no database.
  4. Uploaded PDFs are stored as base64 data URLs in `localStorage`, which can hit browser storage limits.
  5. LinkedIn data is mocked from the URL slug.
  6. Platform previews are mocked from the URL host.
  7. GitHub frontend preview is mocked, though backend scoring uses real GitHub API data.
  8. Certificate backend supports image files, but frontend upload currently only accepts PDFs.
  9. Backend OpenAI calls depend on API key availability and network access.
  10. OCR depends on external system tools.
  11. Backend CORS allows all origins, which is convenient for development but should be restricted in production.
  12. No automated tests are currently present.

  ## Security Considerations

  For production use, the following changes are strongly recommended:

  1. Replace localStorage authentication with backend authentication.
  2. Hash passwords using a strong algorithm such as bcrypt or Argon2.
  3. Store users and documents in a database.
  4. Store files in object storage or a secure backend file system.
  5. Add server-side authorization checks.
  6. Restrict CORS origins.
  7. Validate file size and scan uploaded files.
  8. Avoid exposing sensitive analysis results in browser-only storage.
  9. Add rate limiting to backend endpoints.
  10. Avoid returning raw internal error messages to users.

  ## Research Paper Relevance

  This project can be described in a research paper as a prototype system for **AI-assisted placement-readiness assessment**.

  ### Possible Research Problem Statement

  Students often maintain academic documents, resumes, certificates, coding profiles, and professional links across disconnected platforms. Manual evaluation of this information is time-consuming and subjective. This project proposes an integrated system that collects student portfolio evidence and uses a hybrid scoring model combining rule-based heuristics, external profile analysis, OCR-based document processing, and LLM-assisted semantic evaluation.

  ### Suggested Research Objectives

  1. Design a unified digital portfolio platform for student employability evidence.
  2. Automate extraction of relevant academic, resume, and certificate features.
  3. Evaluate GitHub development activity through public repository signals.
  4. Generate a placement-readiness score using weighted multi-factor analysis.
  5. Provide actionable suggestions to improve student career readiness.

  ### Methodology Summary

  The system follows a modular full-stack architecture:

  1. React frontend for user interaction and visualization.
  2. FastAPI backend for document and profile analysis.
  3. PDF parsing and OCR for text extraction.
  4. LLM-based structured extraction and semantic evaluation.
  5. Rule-based scoring for interpretability.
  6. Weighted aggregation for final readiness prediction.

  ### Research Contributions

  Potential contributions include:

  - A unified employability-evidence collection system.
  - A hybrid scoring framework combining AI and deterministic heuristics.
  - Automated academic backlog and CGPA extraction from marksheets.
  - Resume evaluation combining ATS and SDE-specific dimensions.
  - Certificate verification scoring based on credential proof and provider tier.
  - GitHub scoring based on real public repository data.

  ### Evaluation Possibilities

  For a research paper, the system can be evaluated through:

  - Accuracy of extracted CGPA and backlog status.
  - Agreement between resume score and human evaluator ratings.
  - Certificate verification precision.
  - Correlation between GitHub score and project quality.
  - User satisfaction survey.
  - Before-and-after improvement in student readiness score.
  - System usability testing.

  ## Suggested Future Enhancements

  ### Functional Enhancements

  1. Add real backend authentication.
  2. Add database support.
  3. Add cloud or backend file storage.
  4. Add real LinkedIn integration if API access is available.
  5. Add real platform integrations for LeetCode, Codeforces, HackerRank, and others.
  6. Add student profile export as PDF.
  7. Add admin/faculty dashboard.
  8. Add cohort-level analytics.
  9. Add resume version comparison.
  10. Add job-role-specific readiness scoring.

  ### Technical Enhancements

  1. Add automated frontend tests.
  2. Add backend unit and integration tests.
  3. Add typed frontend models with TypeScript.
  4. Add stricter API schemas with Pydantic models.
  5. Add Docker setup.
  6. Add CI/CD pipeline.
  7. Add logging and monitoring.
  8. Add error tracking.
  9. Add file-size limits.
  10. Add retry and timeout handling on frontend API calls.

  ### AI Enhancements

  1. Use structured output schemas consistently.
  2. Add confidence scores for extracted fields.
  3. Store extracted text for auditability.
  4. Add explanation traces for each score.
  5. Use role-specific evaluation rubrics.
  6. Add plagiarism or certificate authenticity checks.
  7. Add resume-job-description matching.

  ## File-by-File Responsibility Map

  ### Root

  | File | Responsibility |
  |---|---|
  | `package.json` | Root frontend command delegation |
  | `package-lock.json` | Root dependency lock |
  | `frontend-dev.log` | Previous frontend dev server output |
  | `frontend-dev-error.log` | Previous frontend dev server error log |
  | `PROJECT_HANDOFF_DOCUMENT.md` | Complete project hand-off document |

  ### Frontend Source

  | File | Responsibility |
  |---|---|
  | `frontend/src/main.jsx` | React app mount and providers |
  | `frontend/src/App.jsx` | App routes |
  | `frontend/src/index.css` | Global styles and Tailwind theme |
  | `frontend/src/components/AppShell.jsx` | Authenticated layout and sidebar |
  | `frontend/src/components/ProtectedRoute.jsx` | Route protection |
  | `frontend/src/components/UploadBox.jsx` | PDF upload UI |
  | `frontend/src/components/FilePreviewCard.jsx` | Uploaded file card |
  | `frontend/src/components/LinkPreviewCard.jsx` | GitHub/LinkedIn preview card |
  | `frontend/src/components/DashboardCard.jsx` | Dashboard navigation card |
  | `frontend/src/components/StatCard.jsx` | Dashboard stat display |
  | `frontend/src/components/MetricPill.jsx` | Compact metric label |
  | `frontend/src/components/ProgressBar.jsx` | Readiness score progress bar |
  | `frontend/src/components/PageActions.jsx` | Shared page action button |
  | `frontend/src/components/SectionHeader.jsx` | Reusable section heading |
  | `frontend/src/components/EmptyState.jsx` | Empty content state |
  | `frontend/src/context/ThemeContext.jsx` | Theme provider |
  | `frontend/src/context/ToastContext.jsx` | Toast provider |
  | `frontend/src/hooks/useAuthUser.js` | Reads current auth user |
  | `frontend/src/pages/LoginPage.jsx` | Local login/signup |
  | `frontend/src/pages/DashboardPage.jsx` | Main dashboard |
  | `frontend/src/pages/DocumentLibraryPage.jsx` | Shared upload and analysis page |
  | `frontend/src/pages/AcademicsPage.jsx` | Academic document analysis page |
  | `frontend/src/pages/ResumePage.jsx` | Resume analysis page |
  | `frontend/src/pages/CertificatePage.jsx` | Certificate analysis page |
  | `frontend/src/pages/GithubPage.jsx` | GitHub linking and analysis |
  | `frontend/src/pages/LinkedInPage.jsx` | LinkedIn mock profile linking |
  | `frontend/src/pages/PlatformPage.jsx` | Platform link management |
  | `frontend/src/pages/JobReadinessPage.jsx` | Final readiness prediction |
  | `frontend/src/services/storage.js` | localStorage wrapper |
  | `frontend/src/services/backendApi.js` | Backend API client |
  | `frontend/src/services/mockProfiles.js` | Mock profile preview generation |
  | `frontend/src/utils/file.js` | File conversion and formatting utilities |
  | `frontend/src/utils/navigation.js` | Sidebar and dashboard nav metadata |
  | `frontend/src/utils/predictor.js` | Job readiness scoring logic |

  ### Backend Source

  | File | Responsibility |
  |---|---|
  | `backend/main.py` | FastAPI app setup |
  | `backend/app/routes.py` | API route definitions |
  | `backend/app/agents/Academic_agent.py` | Academic marksheet analysis |
  | `backend/app/agents/resume_agent.py` | Resume ATS and SDE analysis |
  | `backend/app/agents/github_agent.py` | GitHub profile analysis |
  | `backend/app/agents/certificate_agent/certificate_agent.py` | Certificate verification analysis |
  | `backend/app/agents/certificate_agent/__init__.py` | Certificate agent export |
  | `backend/requirements.txt` | Python dependencies |
  | `backend/README.md` | Backend setup notes |

  ## How Another Developer or AI Should Start

  Recommended first reading order:

  1. Read this document.
  2. Read `frontend/src/App.jsx` to understand routes.
  3. Read `frontend/src/services/storage.js` to understand local data.
  4. Read `frontend/src/services/backendApi.js` to understand API calls.
  5. Read `backend/app/routes.py` to understand backend endpoints.
  6. Read each backend agent depending on the feature being modified.
  7. Read `frontend/src/utils/predictor.js` to understand final readiness scoring.

  Recommended first run order:

  1. Start backend on port 8000.
  2. Start frontend dev server.
  3. Create local account in the app.
  4. Upload sample documents.
  5. Run each backend analysis.
  6. Check final job-readiness prediction.

  ## One-Sentence Project Description

  This project is a full-stack AI-assisted student portfolio system that collects academic, resume, certificate, GitHub, LinkedIn, and platform evidence to generate an interpretable placement-readiness score and personalized improvement suggestions.

