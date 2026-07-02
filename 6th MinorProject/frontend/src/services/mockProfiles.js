const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export async function fetchGithubProfile(url) {
  await wait(900);
  const username = url.replace(/\/$/, "").split("/").filter(Boolean).pop() || "portfolio-dev";
  return {
    url,
    username,
    repoCount: 18 + username.length,
    followers: 120 + username.length * 4,
    profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=4F46E5&color=fff&size=256`,
    bio: "Building practical projects, documenting progress, and shipping consistently.",
  };
}

export async function fetchLinkedInProfile(url) {
  await wait(850);
  const slug = url.replace(/\/$/, "").split("/").filter(Boolean).pop() || "student-profile";
  const formattedName = slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    url,
    name: formattedName,
    headline: "Aspiring Software Engineer | React | Full Stack Projects | Open to Opportunities",
    profileImage: `https://ui-avatars.com/api/?name=${encodeURIComponent(formattedName)}&background=22C55E&color=fff&size=256`,
  };
}

export async function fetchPlatformPreview(url) {
  await wait(700);
  const host = new URL(url).hostname.replace("www.", "");
  return {
    url,
    title: `Portfolio Link from ${host}`,
    description: "A curated professional profile link that adds extra credibility to the student portfolio.",
    host,
  };
}
