// Shared site facts used across pages.

export const EMAIL = "manasishrivastava362@gmail.com";
export const INSTAGRAM = { url: "https://www.instagram.com/maa_nuh_see/", handle: "@maa_nuh_see" };
// Paste the full address between the quotes and the link appears at the end of every page.
export const LINKEDIN_URL = "https://www.linkedin.com/in/manasi-shrivastava-/";
export const BEHANCE_URL = "https://www.behance.net/manasi_shrivastava";

// The public CV, without the phone number. To update it, replace public/Manasi_Shrivastava_CV.pdf.
export const CV_URL = "/Manasi_Shrivastava_CV.pdf";

// What Manasi can do, for the homepage rings and the About page: [kind, skills].
export const SKILLS = [
  ["Research", "Interviews, surveys, ethnography, usability testing, consumer psychology"],
  ["Structure", "Site maps, user flows, wireframes, information design"],
  ["Language", "UX writing, editing, applied linguistics"],
  ["Visual design", "Interfaces, prototypes, typography, layout, illustration"],
  ["Technology", "Front-end builds, machine learning research in Python"],
];

// Links in the ending of every page. LinkedIn and Behance show up once their addresses are filled in above.
export const LINKS = [
  ["LinkedIn", LINKEDIN_URL],
  ["Behance", BEHANCE_URL],
  ["Instagram", INSTAGRAM.url],
  ["Download CV", CV_URL],
].filter(([, href]) => href);

// Menu of every page except the homepage, whose menu jumps to its own sections.
export const NAV = [
  { label: "Work", href: "/#work", section: "work" },
  { label: "About", href: "/about", section: "about" },
  { label: "Outside work", href: "/#outside", section: "outside" },
  { label: "Contact", href: "/#contact", section: "contact" },
];

// The "Outside work" list: [name, link, kind].
export const OUTSIDE = [
  ["Blog", "/blog", "Writing"],
  ["Bookhouse", "/bookhouse", "Curations"],
  ["Design Styles", "/design/styles", "Curations"],
  ["Magazine", "/magazine", "Photos"],
  ["Poetry", "/poetry", "Writing"],
  ["Quotes", "/quotes", "Curations"],
  ["Source Catalogue", "/design-source-catalogue", "Curations"],
];

// Markdown pages in their "order", and the one that comes after a given page.
export const inOrder = (files) =>
  Object.values(files).sort((a, b) => (a.frontmatter.order ?? 9) - (b.frontmatter.order ?? 9));
export const following = (files, url) => {
  const pages = inOrder(files);
  return pages[(pages.findIndex((p) => p.url === url) + 1) % pages.length];
};

// Straight apostrophes become curly ones.
export const curly = (text) => text.replace(/'/g, "’");

// *word* in a title is set slanted on the page, and loses its stars in the browser tab.
export const slanted = (title) =>
  curly(title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*([^*]+)\*/g, "<em>$1</em>");
export const plain = (title) => curly(title).replace(/\*/g, "");

export const BOOKS = [
  ["Shaping Things", "Bruce Sterling"],
  ["Northanger Abbey", "Jane Austen"],
  ["The Fruits of the Earth", "André Gide"],
  ["The Hero with a Thousand Faces", "Joseph Campbell"],
  ["Magic Lessons", "Alice Hoffman"],
  ["The Unwanted Gaze", "Jeffrey Rosen"],
  ["Pachinko", "Min Jin Lee"],
  ["The Vegetarian", "Han Kang"],
  ["The Winter People", "Jennifer McMahon"],
  ["Station Eleven", "Emily St. John Mandel"],
];

const DAU = " · DAU campus, Gandhinagar";
const PORTRAIT = ["dau7", "uni4", "light2"];
export const PHOTOS = [
  [["dau9", "Morning light through the trees"], ["dau1", "Benches outside the building"]],
  [["dau2", "Small white blossoms"], ["dau3", "A window through the bark"], ["dau4", "Looking up into the branches"]],
  [["dau11", "Shade on the lawn"], ["uni7", "Orange wall, round window"]],
  [["dau7", "Red blooms in the shade"], ["dau12", "Leaves against a pale sky"]],
  [["dau10", "The tree-lined road"], ["light2", "Window shadows at noon"]],
  [["uni4", "An old chair against a warm wall"], ["dau8", "Dry leaves in the grass"]],
].map((row) =>
  row.map(([file, cap]) => {
    const [w, h] = PORTRAIT.includes(file) ? [1066, 1600] : file === "dau9" ? [1600, 961] : [1600, 1066];
    return { src: `/web/${file}.jpg`, caption: cap + DAU, w, h };
  }),
);
