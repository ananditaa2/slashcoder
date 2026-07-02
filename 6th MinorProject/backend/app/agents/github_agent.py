import os
from datetime import datetime, timezone
from typing import TypedDict

import requests


class TopProject(TypedDict):
    name: str
    description: str
    language: str
    lastUpdated: str


class GithubAgentResult(TypedDict):
    githubScore: int
    summary: str
    topProjects: list[TopProject]
    strengths: list[str]
    weaknesses: list[str]


def _clamp(value: float, min_value: int = 0, max_value: int = 100) -> int:
    return max(min_value, min(max_value, round(value)))


def _days_since(iso_date: str) -> int:
    if not iso_date:
        return 99999
    try:
        dt = datetime.fromisoformat(iso_date.replace("Z", "+00:00"))
    except ValueError:
        return 99999
    return (datetime.now(timezone.utc) - dt).days


def _github_headers() -> dict:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "PlacementReadinessChecker-GitHubAgent",
    }
    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers


def _fetch_repos(username: str) -> list[dict]:
    url = f"https://api.github.com/users/{username}/repos?per_page=100&sort=updated"
    response = requests.get(url, headers=_github_headers(), timeout=30)
    if response.status_code == 404:
        raise ValueError("GitHub user not found")
    if response.status_code == 403:
        raise ValueError("GitHub API rate limit reached")
    response.raise_for_status()
    payload = response.json()
    if not isinstance(payload, list):
        raise ValueError("Unexpected GitHub API response")
    return payload


def _fetch_readme_exists(owner: str, repo: str) -> bool:
    url = f"https://api.github.com/repos/{owner}/{repo}/readme"
    response = requests.get(url, headers=_github_headers(), timeout=20)
    return response.status_code == 200


def _is_meaningful_name(name: str) -> bool:
    value = (name or "").lower().strip()
    banned = {"test", "demo", "temp", "practice", "hello", "repo", "sample"}
    if len(value) < 3:
        return False
    if value in banned:
        return False
    return True


def _has_real_signal(name: str, description: str) -> bool:
    text = f"{name} {description}".lower()
    keywords = [
        "api",
        "backend",
        "frontend",
        "service",
        "app",
        "dashboard",
        "platform",
        "database",
        "auth",
        "microservice",
    ]
    return any(k in text for k in keywords)


def analyze_github_profile(github_username: str) -> GithubAgentResult:
    username = (github_username or "").strip()
    if not username:
        raise ValueError("githubUsername is required")

    repos_raw = _fetch_repos(username)

    original_repos = [r for r in repos_raw if not r.get("fork", False)]
    valid_repos: list[dict] = []
    for repo in original_repos:
        description = (repo.get("description") or "").strip()
        size = int(repo.get("size") or 0)
        if not description and size < 25:
            continue
        valid_repos.append(
            {
                "name": repo.get("name") or "",
                "description": description,
                "language": repo.get("language") or "",
                "updated_at": repo.get("updated_at") or "",
                "size": size,
                "owner": (repo.get("owner") or {}).get("login") or username,
            }
        )

    valid_repos.sort(
        key=lambda r: (
            r["updated_at"] or "",
            1 if r["description"] else 0,
            r["size"],
        ),
        reverse=True,
    )

    if not valid_repos:
        return {
            "githubScore": 0,
            "summary": "No valid original repositories found after filtering forks and low-signal repos.",
            "topProjects": [],
            "strengths": [],
            "weaknesses": [
                "No meaningful original repositories detected.",
                "Add project descriptions and non-trivial codebases.",
            ],
        }

    readme_map: dict[str, bool] = {}
    for repo in valid_repos:
        readme_map[repo["name"]] = _fetch_readme_exists(repo["owner"], repo["name"])

    count = len(valid_repos)
    meaningful_ratio = sum(1 for r in valid_repos if _is_meaningful_name(r["name"])) / count
    desc_ratio = sum(1 for r in valid_repos if r["description"]) / count
    real_ratio = sum(1 for r in valid_repos if _has_real_signal(r["name"], r["description"])) / count
    project_quality = _clamp((meaningful_ratio * 0.35 + desc_ratio * 0.35 + real_ratio * 0.3) * 100)

    recent_90 = sum(1 for r in valid_repos if _days_since(r["updated_at"]) <= 90) / count
    recent_180 = sum(1 for r in valid_repos if _days_since(r["updated_at"]) <= 180) / count
    activity = _clamp((recent_90 * 0.65 + recent_180 * 0.35) * 100)

    if count >= 5:
        project_count_score = 90
    elif count >= 3:
        project_count_score = 65
    else:
        project_count_score = 35

    languages = [r["language"].lower() for r in valid_repos if r["language"]]
    unique_langs = set(languages)
    if not languages:
        tech_stack = 20
    else:
        dominant = max(languages.count(lang) for lang in unique_langs)
        dominance = dominant / len(languages)
        tech_stack = 40
        if len(unique_langs) >= 2:
            tech_stack += 20
        if len(unique_langs) >= 3:
            tech_stack += 15
        if len(unique_langs) >= 5:
            tech_stack += 10
        if dominance > 0.8:
            tech_stack -= 15
        tech_stack = _clamp(tech_stack)

    months = {
        datetime.fromisoformat(r["updated_at"].replace("Z", "+00:00")).strftime("%Y-%m")
        for r in valid_repos
        if r["updated_at"]
    }
    recent_year = sum(1 for r in valid_repos if _days_since(r["updated_at"]) <= 365)
    consistency = _clamp((min(len(months), 6) / 6) * 60 + (recent_year / count) * 40)

    readme_present = sum(1 for name in readme_map if readme_map[name])
    readme_score = _clamp((readme_present / count) * 100)

    github_score = _clamp(
        project_quality * 0.35
        + activity * 0.20
        + project_count_score * 0.15
        + tech_stack * 0.15
        + consistency * 0.10
        + readme_score * 0.05
    )

    ranked = sorted(
        valid_repos,
        key=lambda r: (1 if r["description"] else 0, -_days_since(r["updated_at"]), r["size"]),
        reverse=True,
    )[:3]
    top_projects: list[TopProject] = [
        {
            "name": r["name"],
            "description": r["description"] or "",
            "language": r["language"] or "Unknown",
            "lastUpdated": r["updated_at"] or "",
        }
        for r in ranked
    ]

    strengths: list[str] = []
    weaknesses: list[str] = []
    if count >= 5:
        strengths.append("Maintains a strong number of original repositories.")
    if project_quality >= 70:
        strengths.append("Project naming and descriptions indicate meaningful work.")
    if activity >= 70:
        strengths.append("Shows active recent development.")
    if tech_stack >= 65:
        strengths.append("Demonstrates a reasonably diverse tech stack.")
    if consistency >= 65:
        strengths.append("Repository update pattern looks consistent over time.")
    if readme_score >= 60:
        strengths.append("Good README coverage across projects.")

    if count < 3:
        weaknesses.append("Too few original repositories to prove sustained coding ability.")
    if project_quality < 55:
        weaknesses.append("Several repositories look low-signal or weakly described.")
    if activity < 50:
        weaknesses.append("Recent development activity is limited.")
    if tech_stack < 50:
        weaknesses.append("Tech stack variety appears narrow.")
    if consistency < 50:
        weaknesses.append("Repository updates appear inconsistent over time.")
    if readme_score < 50:
        weaknesses.append("README presence is low, reducing project clarity.")

    if github_score >= 80:
        summary = "Strong GitHub profile with meaningful original projects and consistent activity."
    elif github_score >= 60:
        summary = "Moderate GitHub profile with useful projects but clear room to improve depth and consistency."
    else:
        summary = "GitHub profile currently shows limited proof of strong, consistent development work."

    return {
        "githubScore": github_score,
        "summary": summary,
        "topProjects": top_projects,
        "strengths": strengths[:6],
        "weaknesses": weaknesses[:6],
    }

