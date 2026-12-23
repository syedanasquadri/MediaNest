import type { ContentItem } from "../../hooks/useContentQuery";

const svg = (body: string) =>
  "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice">${body}</svg>`);

const diagram = svg(`<rect width="480" height="300" fill="#17626b"/><g fill="none" stroke="#9fd8dc" stroke-width="5"><path d="M130 150h70M280 150l70-70M280 150l70 70"/></g><g fill="#fff"><rect x="50" y="110" width="80" height="80" rx="12"/><rect x="350" y="45" width="80" height="70" rx="12"/><rect x="350" y="185" width="80" height="70" rx="12"/></g><circle cx="240" cy="150" r="42" fill="#ffc531"/>`);
const hills = svg(`<rect width="480" height="300" fill="#f7b98b"/><circle cx="330" cy="120" r="46" fill="#fff0c4"/><path d="M0 190 110 90l90 90 80-60 200 130v60H0z" fill="#a4576a"/><path d="M0 240 130 170l120 70 110-50 120 60v60H0z" fill="#4b2f4f"/>`);

/** Made-up posts for the landing page's phone and the sign-in page. */
export const SAMPLE_POSTS: ContentItem[] = [
  { _id: "s1", type: "youtube", link: "https://www.youtube.com/watch?v=sample00001", title: "How large systems are designed, in 20 minutes", image: diagram, siteName: "YouTube", tags: ["system design"] },
  { _id: "s2", type: "link", link: "https://example.com/retrieval", title: "A practical guide to retrieval", siteName: "Example Blog", tags: ["ai"], description: "Good answers start with good chunks. Split where the meaning changes, and keep a little overlap." },
  { _id: "s3", type: "linkedin", link: "https://www.linkedin.com/posts/sample", title: "What I look for when hiring engineers", siteName: "LinkedIn", tags: ["jobs"], description: "Show me one thing you finished, and tell me what broke along the way." },
  { _id: "s4", type: "youtube", link: "https://www.youtube.com/watch?v=sample00002", title: "Three days walking the Western Ghats", image: hills, siteName: "YouTube", tags: ["travel"] },
];
