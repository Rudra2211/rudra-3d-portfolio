// Keycaps for Naresh Khatri's 3D keyboard (MIT): one key per skill, in keyboard order.
// Icons are from devicon (MIT), bundled locally.
const logo = (file: string) => `${import.meta.env.BASE_URL}assets/keyboard/logos/${file}`;

export type Skill = {
  name: string;
  label: string;
  shortDescription: string;
  color: string;
  icon: string;
  keyboardColor?: string;
};

export const SKILLS: Record<string, Skill> = {
  js: { name: "js", label: "JavaScript", shortDescription: "My daily driver: Node.js servers, vanilla JS games and three.js scenes.", color: "#f0db4f", keyboardColor: "#ff9408", icon: logo("js.svg") },
  python: { name: "python", label: "Python", shortDescription: "Forecasting models, data analysis and NLP chatbots.", color: "#3776ab", icon: logo("python.svg") },
  csharp: { name: "csharp", label: "C#", shortDescription: "Unity worlds: an art gallery and a hotel digital twin, shipped to WebGL.", color: "#68217a", icon: logo("csharp.svg") },
  cpp: { name: "cpp", label: "C++", shortDescription: "Systems coursework and performance-minded code.", color: "#00599c", icon: logo("cpp.svg") },
  nodejs: { name: "nodejs", label: "Node.js", shortDescription: "Server-authoritative game logic and REST APIs.", color: "#6cc24a", icon: logo("nodejs.svg") },
  express: { name: "express", label: "Express", shortDescription: "The REST API behind the ImmXrsive talent platform.", color: "#e5e5e5", keyboardColor: "#b8b8b8", icon: logo("express.svg") },
  postgres: { name: "postgres", label: "PostgreSQL", shortDescription: "Relational data for real apps, hosted on Supabase.", color: "#336791", icon: logo("postgres.svg") },
  threejs: { name: "threejs", label: "three.js", shortDescription: "3D scenes for the web, from a hackathon crash game to this site.", color: "#ffffff", keyboardColor: "#d8d8d8", icon: logo("threejs.svg") },
  unity: { name: "unity", label: "Unity", shortDescription: "Teleport navigation, collisions and product panels.", color: "#cccccc", keyboardColor: "#9a9a9a", icon: logo("unity.svg") },
  unreal: { name: "unreal", label: "Unreal Engine", shortDescription: "Real-time 3D and game development.", color: "#313131", keyboardColor: "#5a5a6a", icon: logo("unreal.svg") },
  html: { name: "html", label: "HTML", shortDescription: "Accessible, semantic, mobile-friendly frontends.", color: "#e34f26", icon: logo("html.svg") },
  css: { name: "css", label: "CSS", shortDescription: "Layouts and motion that work on every screen.", color: "#1572b6", icon: logo("css.svg") },
  git: { name: "git", label: "Git", shortDescription: "Branches, reviews and clean history on team projects.", color: "#f05032", icon: logo("git.svg") },
  github: { name: "github", label: "GitHub", shortDescription: "Where my projects and team repos live.", color: "#24292e", keyboardColor: "#3b3f46", icon: logo("github.svg") },
  supabase: { name: "supabase", label: "Supabase", shortDescription: "Hosted Postgres for the talent platform.", color: "#3ecf8e", icon: logo("supabase.svg") },
  appsscript: { name: "appsscript", label: "Apps Script", shortDescription: "An inventory app and chatbot run by Algoma's recruitment team.", color: "#4285f4", keyboardColor: "#e8eaed", icon: logo("google.svg") },
  api: { name: "api", label: "REST APIs", shortDescription: "Designing, building and testing HTTP APIs.", color: "#ff8a3d", icon: logo("api.svg") },
  ai: { name: "ai", label: "AI & NLP", shortDescription: "Multilingual chatbots and predictive models.", color: "#7c3aed", icon: logo("ai.svg") },
};
