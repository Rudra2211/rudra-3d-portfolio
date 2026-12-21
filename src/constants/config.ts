type TSection = { p: string; h2: string; content?: string };

type TConfig = {
  html: { title: string; fullName: string; email: string };
  hero: { name: string; p: string[] };
  contact: {
    form: Record<"name" | "email" | "message", { span: string; placeholder: string }>;
  } & TSection;
  sections: {
    about: Required<TSection>;
    experience: TSection;
    skills: Required<TSection>;
    works: Required<TSection>;
    playground: Required<TSection>;
  };
};

export const config: TConfig = {
  html: {
    title: "Rudra Patel | 3D Portfolio",
    fullName: "Rudra Patel",
    email: "patelrudra2812@outlook.com",
  },
  hero: {
    name: "Rudra",
    p: ["I build full-stack web apps, three.js", "scenes and Unity worlds"],
  },
  contact: {
    p: "Get in touch",
    h2: "Contact.",
    form: {
      name: { span: "Your Name", placeholder: "What's your name?" },
      email: { span: "Your Email", placeholder: "What's your email?" },
      message: { span: "Your Message", placeholder: "What do you want to build together?" },
    },
  },
  sections: {
    about: {
      p: "Introduction",
      h2: "Overview.",
      content: `I'm a Computer Science student at Algoma University (graduating 2028) and a
      part-time IT Assistant with hands-on full-stack web and software experience in
      JavaScript, Node.js, Python, C# and C++. I've built and deployed a PostgreSQL-backed
      REST API platform, a three.js crash game, a forecasting dashboard with an NLP chatbot
      and an interactive Unity gallery. Team leader and strong problem solver.`,
    },
    skills: {
      p: "What I work with",
      h2: "Skills.",
      content: "Hover, tap, or press the matching key on your keyboard.",
    },
    experience: { p: "What I have done so far", h2: "Work Experience." },
    works: {
      p: "My work",
      h2: "Projects.",
      content: `Team projects and hackathon builds, from a provably fair crash game to a
      talent platform used by employers. Each card covers what it does and what it was built with.`,
    },
    playground: {
      p: "Take a break",
      h2: "Playground.",
      content: "Drive the little car with WASD or the arrow keys (or the on-screen pad). Knock the pins over.",
    },
  },
};
