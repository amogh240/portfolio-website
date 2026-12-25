// All site copy lives here. Edit this file to add projects, jobs or an about me.

export interface Project {
  name: string;
  /** One or two sentences: what it is and why it is interesting. */
  description: string;
  when: string;
  stack: string[];
  /** The one result worth showing. Must be a real number. */
  highlight: { value: string; label: string };
  /** GitHub URL. The whole card becomes a link once this is filled in. */
  github: string;
}

export interface Job {
  name: string;
  role: string;
  when: string;
  /** Marks the job as ongoing on the timeline. */
  current?: boolean;
  where: string;
  /** Wrap the key result in **double asterisks** to bring it forward. */
  points: string[];
}

export const person = {
  first: 'Amogh',
  last: 'Ajoy',
  intro:
    'Hey there! Thanks for coming across my tennis-themed personal portfolio! My name is Amogh, and I am an aspiring software engineer and current ungraduate computer science student at UT Austin. I\'m passionate about building secure and scalable software systems, AI infra, and tech startups. Feel free to explore my site!'
,
  email: 'aajoy@utexas.edu',
  links: [
    { label: 'GitHub', href: 'https://github.com/amogh240' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/amogh-ajoy' },
  ],
};

// TODO(Amogh): replace the descriptions with your own and fill in the GitHub links.
export const projects: Project[] = [
  {
    name: 'HerdUp',
    description:
      'A mobile app that helps UT Austin students find and join campus clubs, with a search engine that understands plain language. Hosted on Render and awaiting app store publication. Used by 200+ students at UT Austin and 10+ organizations.',
    when: 'Fall 2025',
    stack: ['React Native', 'Python', 'Flask', 'Supabase', 'Redis'],
    highlight: { value: '35%', label: 'faster search after caching repeat queries' },
    github: '',
  },
  {
    name: 'Canopus',
    description: 'Turns math questions into narrated, 3Blue1Brown-style animations using manim\'s python video animation library and eleven labs for live audio synthesis. Built at HackTX.',
    when: 'October 2025',
    stack: ['Python', 'Flask', 'React', 'Manim', 'Gemini', 'ElevenLabs'],
    highlight: { value: '45%', label: 'more rendering throughput from a worker queue' },
    github: '',
  },
  {
    name: 'Align',
    description:
      "Checks your weightlifting form from your phone camera using a 1-dimensional convolutional neural network along with SocketIO to establish a long-running connection to the ML backend service for reliability. Won Best Technology at Texas Convergent's Demo Day.",
    when: 'Spring 2025',
    stack: ['PyTorch', 'MediaPipe', 'OpenCV', 'Flask', 'React Native'],
    highlight: { value: '86%', label: 'accuracy classifying squats' },
    github: '',
  },
];

export const experience: Job[] = [
  {
    name: 'IBM',
    role: 'Software Engineer Co-op',
    when: 'Aug 2026 to present',
    current: true,
    where: 'Austin, TX',
    points: [
      'Built a Go service that scans container images for vulnerabilities and wasted space, **used by 7 teams**.',
      'Cut **p95 scan latency 81%** by caching results by image digest.',
      'Designed an MCP server so AI agents can audit containers on their own.',
    ],
  },
  {
    name: 'Cloudflare',
    role: 'Software Engineer Intern',
    when: 'Jun to Aug 2026',
    where: 'Austin, TX',
    points: [
      'Took enterprise Akamai-to-Cloudflare migrations **from months to days** with a multi-agent system that translates Akamai configs into Terraform.',
      'Removed **45% of redundant agent work** by detecting near-duplicate tasks.',
      'Wrote a dependency-aware scheduler to run as many agents in parallel as possible.',
      'Shipped it as a macOS desktop app in Rust and Tauri.',
    ],
  },
  {
    name: 'InternNest',
    role: 'Founding Engineer',
    when: 'Aug 2025 to present',
    current: true,
    where: 'Austin, TX',
    points: [
      'Built a fault-tolerant Stripe payment gateway that has processed **over $10k**.',
      'Designed real-time state sync over WebSockets and Postgres at **100 ms latency**.',
      'Containerized the Flask API and deployed it to Cloud Run.',
    ],
  },
  {
    name: 'State Farm',
    role: 'Software Engineering Intern',
    when: 'May to Aug 2025',
    where: 'Bloomington, IL',
    points: [
      'Built an AI search engine that lets **15,000+ non-technical employees** query a knowledge graph of 200K+ nodes and 1M relationships.',
      'Improved **query accuracy 30%** with retrieval and a LangGraph validation pipeline.',
      'Automated testing and deployment to AWS ECS through GitLab CI/CD.',
    ],
  },
];

export const about = {
  /** TODO(Amogh): add your about me, one string per paragraph. Nothing renders while empty. */
  bio: [] as string[],
  facts: [
    { term: 'Studying', detail: 'BS Computer Science, minor in Statistics and Data Science, UT Austin. Graduating May 2028, 3.94 GPA.' },
    { term: 'Awards', detail: 'UT Austin Cyber Scholar, National Cyber Scholar, National Merit Scholar, TILF Scholar, University Honors.' },
    { term: 'Languages', detail: 'Python, TypeScript, JavaScript, Go, SQL, C/C++, Java, C#.' },
    { term: 'Tools', detail: 'React, React Native, Node.js, FastAPI, Flask, PyTorch, LangGraph, Postgres, Neo4j, Redis.' },
    { term: 'Infrastructure', detail: 'AWS, Docker, Terraform, Cloudflare Workers, GitLab CI/CD.' },
  ],
};
