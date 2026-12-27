// Everything personal lives here. Edit this file to update both pages (index.html and work/index.html).
// Settings left as "" are switched off: the site hides whatever depends on them.

window.SITE = {
  name: "Mohd Sarfaraz",
  handle: "sfaz01",
  url: "https://sfaz01.github.io/portfolio/",
  location: { city: "Ghaziabad, India", lat: 28.6692, lon: 77.4538 },
  tagline: "I build websites, AI tools and interactive 3D.",
  email: "sarfaraz92006@gmail.com",
  resume: "assets/Mohd_Sarfaraz_Resume.pdf",

  links: {
    github: "https://github.com/sfaz01",
    linkedin: "https://linkedin.com/in/sfaz01",
    leetcode: "https://leetcode.com/u/sfaz_01",
    letterboxd: "https://letterboxd.com/sfaz_01/",
  },

  // Extra ways to reach me. Each button appears once its setting is filled in.
  contact: {
    whatsapp: "", // digits only with country code, e.g. "919876543210"
    booking: "",  // a Cal.com or Calendly link, e.g. "https://cal.com/yourname/intro"
  },

  freelance: {
    // Shown on the pricing answer and the outreach page, e.g. "Small sites start at ₹15,000". Leave "" to hide.
    startingPrice: "",
    // A real quote from a real client, used with their permission. Leave quote "" to hide the whole block.
    testimonial: { quote: "", name: "", role: "" },

    // `proof` points at a project id below.
    services: [
      {
        name: "Websites and web apps",
        what: "Landing pages, booking pages, shops, dashboards and full products. Fast on a phone, easy to find on Google and ready to use the day I hand it over.",
        proof: "bitandbites",
        proofText: "a blogging product with its first client on board",
      },
      {
        name: "AI that knows your business",
        what: "Chatbots, content writers and document search that only state facts you've approved, with a check before anything reaches a customer.",
        proof: "bitandbites",
        proofText: "an AI writer that can't publish an unchecked claim",
      },
      {
        name: "Automation and internal tools",
        what: "Small tools that take over repetitive work, plus scheduling, routing and planning problems where a better plan saves money.",
        proof: "freshroute",
        proofText: "a dispatch planner you can run in your browser",
      },
      {
        name: "3D and interactive pages",
        what: "Product viewers, maps and data you can turn around and play with, built to run in a normal browser.",
        proof: "depthwizard",
        proofText: "a 3D town you can flood",
      },
    ],
    steps: [
      { name: "Tell me the idea", text: "Send a short brief. A few rough sentences is enough." },
      { name: "Get a plan", text: "I reply with what I'd build, how long it takes and what it costs." },
      { name: "Watch it come together", text: "You get a preview link early and see progress as it happens." },
      { name: "Launch", text: "I put it online, hand over the code and show you how to run it." },
    ],
    types: ["Website", "Web app", "AI feature", "Automation", "3D or visuals", "Something else"],
    timelines: ["As soon as possible", "Within a month", "In 1–3 months", "Flexible"],
    // Web3Forms access key (free, from https://web3forms.com). With a key, briefs are sent straight
    // to your inbox. Leave "" and the form offers email, Gmail and copy instead.
    formKey: "",
  },

  // Visitor stats with GoatCounter (free, from https://www.goatcounter.com). Put your site code here,
  // e.g. "sarfaraz" for sarfaraz.goatcounter.com. Leave "" to turn stats off.
  analytics: { goatcounter: "" },

  // The "Right now" strip. Keep these short and current.
  now: [
    { label: "Building", text: "OmniShell, at the AI Skills Lab" },
    { label: "Training", text: "LLMs on code and reasoning, at Outlier" },
    { label: "Studying", text: "DSA, OOP, DBMS and discrete maths" },
    { label: "Listening", text: "", from: "artists" },
  ],

  // LeetCode username. The numbers below show until the live count loads (or if it can't).
  leetcode: { username: "sfaz_01", fallback: { easy: 207, medium: 68, hard: 4 } },

  // Chess.com username for live ratings, and the Lichess account whose latest game is replayed on the board.
  chessUsername: "TimeTraveller_33",
  replayUsername: "TimeTraveller_33",

  experience: [
    {
      role: "AI Research Intern",
      org: "AI Skills Lab, KIET University",
      when: "Dec 2025 to now",
      points: [
        "Built OmniShell, an LLM agent (Python, LangChain) that turns plain English into Linux commands.",
        "Designed self-correcting error recovery that cut command lookup time by about 70% across 15+ workflows.",
        "Prototyped agentic workflows with tool calling, multi-step planning and prompt engineering.",
      ],
    },
    {
      role: "AI Training Contributor",
      org: "Outlier, freelance and remote",
      when: "Jul 2026 to now",
      points: [
        "Rank LLM answers on coding and reasoning tasks for correctness, instruction following and safety.",
        "Write reference solutions in Python and C++ used as RLHF and fine-tuning data.",
      ],
    },
  ],

  // `shot` is a real screenshot of the product; `live` adds an "Open the live app" button.
  // `demo` picks the interactive piece in js/sections.js. `solo: true` gives the demo the whole stage.
  projects: [
    {
      id: "bitandbites",
      name: "bitandbites",
      what: "AI blogging product for small businesses",
      summary:
        "A café owner types one rough idea and gets back a finished, search-ready blog post. Anything the AI can't confirm is flagged, and the post stays unpublished until a person has checked it.",
      facts: [
        "First client onboarded, with a super-admin console for adding more",
        "Each client's data is walled off by Postgres row-level security, with tests that try to break in",
        "Streaming, Zod-validated writing pipeline on the Claude API",
        "Dockerized, with 80+ unit tests",
      ],
      tech: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Generative AI", "Docker", "Tailwind CSS", "Vitest"],
      repo: "https://github.com/sfaz01/bitandbites-blog",
      shot: "assets/shots/blog-check.webp",
      shotAlt: "The bitandbites editor listing three statements the AI could not confirm, with the Publish button locked until they are checked",
      shotNote: "The real editor, with demo data",
      demo: "stream",
    },
    {
      id: "depthwizard",
      name: "DepthWizard",
      what: "One satellite photo, turned into a 3D town. Built for an ISRO problem at Smart India Hackathon 2026",
      summary:
        "Disaster teams rarely have 3D maps of the place they need right now. DepthWizard rebuilds one from a single overhead image, then answers questions with it: if the river rises three metres, who gets wet?",
      facts: [
        "Flood, evacuation, slope and rooftop-solar analysis in the browser",
        "Depth Anything V2 on PyTorch, served by FastAPI",
        "RANSAC calibration brought slope error to 0.02%, against 8.12% for least squares, on a synthetic terrain with known heights",
      ],
      tech: ["Python", "PyTorch", "Computer Vision", "Deep Learning", "FastAPI", "RANSAC", "Three.js", "WebGL"],
      repo: "https://github.com/sfaz01/depth-wizard3D",
      shot: "assets/shots/depthwizard.webp",
      shotAlt: "DepthWizard showing a river town in 3D with a flood gauge, flood statistics and evacuation points",
      shotNote: "DepthWizard's demo town",
      demo: "flood",
      solo: true,
    },
    {
      id: "freshroute",
      name: "FreshRoute",
      what: "Dispatch planner for fresh produce",
      summary:
        "Every night a produce hub decides which truck carries which crate. FreshRoute finds the best possible plan, proves nothing better exists, and shows a receipt for every decision. It all runs in your browser.",
      facts: [
        "Spoilage fell from 23.3% to 14.7% against first-expiry-first-out, across 11 simulated scenarios",
        "Beat both baselines in 30 of 30 random tests on synthetic data",
        "Mixed-integer program solved by HiGHS, compiled to WebAssembly",
        "57 automated tests, deployed by GitHub Actions",
      ],
      tech: ["TypeScript", "React", "WebAssembly", "MIP/LP", "Monte Carlo", "Vitest", "GitHub Actions"],
      repo: "https://github.com/sfaz01/freshroute",
      live: "https://sfaz01.github.io/freshroute/",
      shot: "assets/shots/freshroute.webp",
      shotAlt: "FreshRoute's dispatch plan showing net outcome, spoilage, demand served and a truck-by-truck board",
      shotNote: "The live app, planning a night's dispatch",
      demo: "bars",
    },
    {
      id: "omnishell",
      name: "OmniShell",
      what: "Plain English to Linux commands",
      summary:
        "Tell it what you want done and it writes and runs the command. When a command fails, it reads the error, works out a fix and tries again. Three safety modes keep it away from anything destructive.",
      facts: [
        "Python agent built on LangChain, adapting to apt, pacman, dnf or zypper",
        "About 70% faster command lookup over 15+ workflows",
        "React dashboard for command history and success rates",
      ],
      tech: ["Python", "LangChain", "TypeScript", "React", "LLMs", "AI Agents", "Linux"],
      repo: "https://github.com/sfaz01/OmniShell-V3.1",
      demo: "shell",
      solo: true,
    },
  ],

  // Skills that appear in a project above. Hovering one highlights the projects that use it.
  skills: {
    Languages: ["TypeScript", "Python"],
    "Web and backend": ["React", "Next.js", "FastAPI", "Tailwind CSS", "Three.js", "WebGL"],
    "AI and ML": ["LLMs", "AI Agents", "LangChain", "Generative AI", "Deep Learning", "Computer Vision", "PyTorch"],
    "Data and infrastructure": ["PostgreSQL", "Supabase", "Docker", "GitHub Actions", "Linux", "WebAssembly"],
    "Optimization and testing": ["MIP/LP", "Monte Carlo", "RANSAC", "Vitest"],
  },
  // Skills from work, coursework and practice that no project above shows.
  alsoKnow: ["C++", "JavaScript", "Java", "SQL", "Node.js", "Spring Boot", "AWS", "RAG", "MySQL", "Redis", "MongoDB", "Pytest"],

  credentials: [
    "AWS Certified Cloud Practitioner",
    "Red Hat Linux Fundamentals",
    "Smart India Hackathon 2026, DepthWizard for ISRO",
  ],

  // `record` is the album shown on the turntable label; `spotify` is the artist ID.
  artists: [
    { name: "Radiohead", genre: "Art rock", record: "OK Computer", year: 1997, img: "assets/img/artists/radiohead.jpg", spotify: "4Z8W4fKeB5YxbusRsdQVPb" },
    { name: "The Smashing Pumpkins", genre: "Alternative rock", record: "Siamese Dream", year: 1993, img: "assets/img/artists/smashing-pumpkins.jpg", spotify: "40Yq4vzPs9VNUrIBG5Jr2i" },
    { name: "Pink Floyd", genre: "Progressive rock", record: "The Dark Side of the Moon", year: 1973, img: "assets/img/artists/pink-floyd.jpg", spotify: "0k17h0D3J5VfsdmQ1iZtE9" },
    { name: "Mac DeMarco", genre: "Slacker rock", record: "Salad Days", year: 2014, img: "assets/img/artists/mac-demarco.jpg", spotify: "3Sz7ZnJQBIHsXLUSo0OQtM" },
    { name: "Deftones", genre: "Alternative metal", record: "White Pony", year: 2000, img: "assets/img/artists/deftones.jpg", spotify: "6Ghvu1VvMGScGpOUJBAHNH" },
  ],

  // Letterboxd four favourites. `slug` is the film's letterboxd.com/film/<slug>/ path.
  films: [
    { title: "The Perks of Being a Wallflower", year: 2012, director: "Stephen Chbosky", runtime: 103, img: "assets/img/films/perks.jpg", slug: "the-perks-of-being-a-wallflower" },
    { title: "Dune: Part Two", year: 2024, director: "Denis Villeneuve", runtime: 166, img: "assets/img/films/dune-part-two.jpg", slug: "dune-part-two" },
    { title: "Memento", year: 2000, director: "Christopher Nolan", runtime: 113, img: "assets/img/films/memento.jpg", slug: "memento" },
    { title: "Heat", year: 1995, director: "Michael Mann", runtime: 170, img: "assets/img/films/heat.jpg", slug: "heat-1995" },
  ],
};
