import type { TNavLink, TService, TTechnology, TExperience, TProject } from "../types";
import { mobile, backend, creator, web, javascript, html, css, nodejs, git, threejs } from "../assets";

const logo = (file: string) => `${import.meta.env.BASE_URL}assets/keyboard/logos/${file}`;

// Company badges: initials on the brand colour, so no third-party logos are copied.
const badge = (text: string, bg: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="32" y="40" font-family="Arial, sans-serif" font-weight="700" font-size="20" fill="#fff" text-anchor="middle">${text}</text></svg>`
  )}`;

export const navLinks: TNavLink[] = [
  { id: "about", title: "About" },
  { id: "skills", title: "Skills" },
  { id: "experience", title: "Experience" },
  { id: "work", title: "Projects" },
  { id: "playground", title: "Play" },
  { id: "contact", title: "Contact" },
];

const services: TService[] = [
  { title: "Full-Stack Web Developer", icon: web },
  { title: "Backend & REST APIs", icon: backend },
  { title: "3D & Game Developer", icon: creator },
  { title: "AI & Chatbot Builder", icon: mobile },
];

const technologies: TTechnology[] = [
  { name: "JavaScript", icon: javascript },
  { name: "Python", icon: logo("python.svg") },
  { name: "C#", icon: logo("csharp.svg") },
  { name: "C++", icon: logo("cpp.svg") },
  { name: "Node JS", icon: nodejs },
  { name: "PostgreSQL", icon: logo("postgres.svg") },
  { name: "Three JS", icon: threejs },
  { name: "Unity", icon: logo("unity.svg") },
  { name: "HTML 5", icon: html },
  { name: "CSS 3", icon: css },
  { name: "Git", icon: git },
];

const experiences: TExperience[] = [
  {
    title: "IT Assistant (Part-Time)",
    companyName: "Algoma University",
    icon: badge("AU", "#7a0026"),
    iconBg: "#ffffff",
    date: "Sep 2026 - Present",
    points: [
      "Built and run an inventory-tracking web app with a chatbot (Google Apps Script) for the Student Recruitment team's swag requests across the Sault Ste. Marie and Brampton campuses.",
      "Maintain confidential student information through data entry, digital document filing and inventory tracking.",
    ],
  },
  {
    title: "Developer (Intern)",
    companyName: "Shipped Hospitality",
    icon: badge("SH", "#0f766e"),
    iconBg: "#E6DEDD",
    date: "Jan 2026 - Present",
    points: [
      "Developed interactive Unity (C#) environments for a spatial commerce startup: a virtual art gallery and a 3D hotel digital twin.",
      "Built teleport navigation, collision-based movement and product information panels, deployed to the web with WebGL.",
      "Improved the interface through iterative usability testing; the art gallery prototype has a signed gallery pilot.",
    ],
  },
  {
    title: "Teaching Assistant, Game Development",
    companyName: "Algoma University",
    icon: badge("AU", "#7a0026"),
    iconBg: "#383E56",
    date: "Apr 2025 - Aug 2026",
    points: [
      "Supported students by troubleshooting code and project issues and explaining programming and game design concepts.",
      "Gave feedback on student game projects and helped with lab sessions, demos and deadlines.",
    ],
  },
  {
    title: "Junior Intern",
    companyName: "MYEQUATION",
    icon: badge("ME", "#1d4ed8"),
    iconBg: "#E6DEDD",
    date: "Jan 2025 - Apr 2025",
    points: ["Worked on the development and redesign of the Boston Dynamics RoboDog."],
  },
];

const projects: TProject[] = [
  {
    name: "Four Winds Crash Game",
    description:
      "ThunderHacks II: a server-authoritative crash game in Node.js and vanilla JS with season-based risk levels, provably fair rounds (HMAC-SHA256), fraud monitoring, player-protection limits, 21 automated tests and English/French support.",
    tags: [
      { name: "nodejs", color: "blue-text-gradient" },
      { name: "threejs", color: "green-text-gradient" },
      { name: "hmac-sha256", color: "pink-text-gradient" },
    ],
    image: "rocket",
    sourceCodeLink: "https://github.com/Rudra2211",
  },
  {
    name: "ImmXrsive Talent Platform",
    description:
      "COSC-3506, team of 3: a public talent discovery platform for employers with an accessible, mobile-friendly frontend, a Node.js/Express REST API and PostgreSQL on Supabase, deployed on Render.",
    tags: [
      { name: "express", color: "blue-text-gradient" },
      { name: "postgresql", color: "green-text-gradient" },
      { name: "supabase", color: "pink-text-gradient" },
    ],
    image: "people",
    sourceCodeLink: "https://github.com/Rudra2211",
  },
  {
    name: "AI Waste Management Prediction",
    description:
      "Led a student team building a Python forecasting model, a web dashboard and a multilingual NLP chatbot at Algoma University.",
    tags: [
      { name: "python", color: "blue-text-gradient" },
      { name: "forecasting", color: "green-text-gradient" },
      { name: "nlp", color: "pink-text-gradient" },
    ],
    image: "chart",
    sourceCodeLink: "https://github.com/Rudra2211",
  },
  {
    name: "Inventory Website + Chatbot",
    description: "A website to manage inventory, with a chatbot that automates routine tasks.",
    tags: [
      { name: "web", color: "blue-text-gradient" },
      { name: "chatbot", color: "green-text-gradient" },
      { name: "automation", color: "pink-text-gradient" },
    ],
    image: "box",
    sourceCodeLink: "https://github.com/Rudra2211",
  },
  {
    name: "3D Portfolio (this site)",
    description:
      "This website: React, React Three Fiber and GSAP scroll scenes, a code-to-human avatar reveal with custom shaders, procedural strand hair and a playable 3D keyboard for skills. Hosted on Cloudflare Pages.",
    tags: [
      { name: "react", color: "blue-text-gradient" },
      { name: "threejs", color: "green-text-gradient" },
      { name: "gsap", color: "pink-text-gradient" },
    ],
    image: "box",
    sourceCodeLink: "https://github.com/Rudra2211/rudra-3d-portfolio",
  },
];

export const leadership = [
  { role: "President & Founder", org: "Gujarati Club (AuGujjus), Algoma University", when: "Mar 2025 - Aug 2026" },
  { role: "Volunteer", org: "Algoma University Students' Union (AUSU)", when: "Fall 2024 - Fall 2025" },
  { role: "Orientation Leader", org: "Algoma University", when: "2024 - 2025" },
];

export { services, technologies, experiences, projects };
