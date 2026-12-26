// The words on the homepage and in the menu. Change them here; the pages pick them up.
import { REEL } from "./films.js";

export const TAGLINE = [ // \u2060 keeps human-centered on one line
  "I design and build digital experiences, with a human-\u2060centered approach using",
  "AI tools", // the x-ray box rests on these two words first
  "to provide the best possible design solutions",
];
export const WHO = "UI/UX designer, open to roles in Bangalore";

// Words from the two field reports (src/pages/projects/project-1.astro and project-2.astro), seen when the x-ray passes
// over their photos. The box rests on key (on phones on short, so that it stays small); before and after fill the rest.
const PONK_CLEANING = {
  before: [
    "Ponk is immature sorghum (jowar), harvested while the grain is still green and sweet. In Surat it is sold in winter at Ponk Nagari, a market that stands for about two months. Our aim was to understand social life in the market by taking part in it.",
    "We studied one shop, the Patel Ponk Centre, where close to fifty people work and many also live.",
    "Time governs every later stage. According to the owners, ponk stays fresh for about 24 hours in the heat and 30 in the cold.",
    "Women swirl the grain in a supdi, a winnowing basket, until the last husks separate. Labour is divided by gender: the men beat, the women clean.",
  ],
  key: "When I tried the supdi, I removed no husk at all. The women laughed, and worried about my prospects as a wife.",
  short: "The women laughed, and worried about my prospects as a wife.",
  after: [
    "Clean ponk is kept in a basket under a red cloth, which makes the green look brighter. The cloth is washed every day and put back after the morning prayer.",
    "Customers are given a handful to taste before they buy. Few bargain. During our fieldwork, ponk sold for ₹600 a kilogram.",
    "After half a day of watching, we were invited to tea. The workers drank from steel bowls. We were given china cups. It was our first step into the group, and a sign that we were still guests.",
    "Tea is when owners and workers meet, and it also shows rank. Owners and senior workers have theirs brought from a nearby stall. The other workers brew their own, twice a day.",
    "The market lasts for two months, but the people in it form a small society. They come from villages in Gujarat, Maharashtra and Madhya Pradesh, share a midday meal, call one another kaki, didi and bhaiya, and look after one another’s children.",
    "Our presence shaped what we saw. Many workers first took us for reporters, and some moments may have been performed for us. This is a partial account, written from between the insider’s view and the outsider’s.",
  ],
};
const PONK_ROASTING = {
  before: ["The bundles are roasted under wood ash on an iron furnace, over a pit fire, for a little more than a minute."],
  key: "The furnace is also a ritual site. Twice a day, prayers are said here and at the sales counter, with the workers gathered around.",
  short: "The furnace is also a ritual site.",
  after: [
    "The roasted stalks are wrapped in white cloth and beaten with a stick called a jooriya. The beating is metrical. In a cycle of four beats, three are struck and the fourth is a rest. The cycle is repeated 15 or 16 times for each batch of four or five stalks.",
    "Folk songs and, more recently, Bollywood music keep the time.",
    "A coarse strainer holds back the pieces of stalk and lets the soft grain through. Some of the grain takes a second route, through a mechanical thresher bought two years before our visit. Accounts of it differ.",
  ],
};
const SEONDHA_WATER = {
  before: [
    "Seondha lies forty kilometres north of Datia, where the Sindh has cut the land into deep ravines. They limit farming, but they also protected the town from its enemies until the eighteenth century.",
    "Less than a kilometre from the houses, the river drops about 12 feet in the shape of a bow. This is Sankua. The caves cut beneath it stay cool in summer, behind a curtain of water.",
    "On the bank stands a 53-foot temple to Kali, whose finial serves as a flood mark.",
  ],
  key: "In the Shiva shrine beside it, water falls without a break from a gomukh, a spout in the form of a cow’s mouth.",
  short: "The caves cut beneath it stay cool in summer, behind a curtain of water.",
  after: [
    "The name Sankua is traced to Sanat-koop, the well of the Sanat-kumars. In the legend, attributed to the Padma Purana, four sons of Brahma meditated here until their bodies burned with heat. They dug four wells, found them dry, and called to the Sindh, which changed its course to fill them.",
    "The water is therefore believed to heal. It is said to cure leprosy, and people bitten by snakes are brought here to be immersed. I record these as beliefs, not as medical facts. The royal family of Datia had the same water carried to its fort.",
    "Some devotees reach the shrine by measuring the hot road with their own bodies, one prostration after another. Around them are wrestling, archery, betting, stalls and, increasingly, cricket.",
    "The Diwariyas, a farming community, come to sing in peacock feathers and the most unusual clothes they can find. Asked why, residents answered, “This is just how it has been happening for long.” A Diwariya answered, “Our music and dance is for the gods.”",
    "One explanation rests on custom, the other on devotion. In costume, the performer’s everyday identity recedes and the art remains.",
  ],
};
const SEONDHA_RIVER = {
  before: ["In a city, a mall or a market has a set purpose, and conduct is policed to match. At the fair, no single purpose governs the ground."],
  key: "One person had come to buy a doll for a daughter, another to revive a grandfather bitten by a snake, another to escape the heat.",
  short: "At the fair, no single purpose governs the ground.",
  after: [
    "The river flows past Seondha for most of the year. During the fair, it also gathers the town.",
    "I have attended the fair only once, and I am cautious about explaining beliefs I have only begun to understand. What I can describe is how the space works.",
    "In Vikram Samvat 1891, about 1834 CE, the court poet Gadadhar described the fair at Seondha in a short book of four chapters. He called the fair janatotsav, a people’s celebration, which suggests that it was more than worship and trade.",
  ],
};

// The five projects. Pictures are in public/web/home/xray/: "hotel" means hotel.webp (finished) and hotel-under.webp
// (what the x-ray shows), hotel-card.webp and hotel-card-under.webp in the Case studies section.
// sees: what the small label says is underneath. at: the detail worth looking at, in % from the left and the top.
// The two field studies show words from the report instead of a picture (report, below): key is the sentence the box rests on.
// The hotel's real name is confidential: it never goes in a word, a picture or a file name.
export const PROJECTS = [
  {
    name: "Hotel in Virpur", href: "/projects/hotel-in-virpur", pic: "hotel",
    line: "A booking site that writes the WhatsApp message for the guest.", more: "Designed and built.",
    wide: { alt: "Three phone screens of the hotel’s website: the first screen, the booking form and a plan for the visit", sees: "wireframes", at: [50, 71] },
    card: { alt: "First screen of the hotel’s website, with a booking form over a photo of the hotel lit up at night", sees: "first version", at: [36, 24], size: [1280, 800] },
  },
  {
    name: "The Digital Reboot", href: "/projects/digital-reboot", pic: "reboot",
    line: "Four short games about the clutter on our phones.",
    wide: { alt: "Two screens of the game Faded Memories: the welcome page, and nine photos turned over and jumbled", sees: "whiteboard", at: [72.6, 57] },
    card: { alt: "A player sorting small printed photos on the Clean Sweep board", sees: "feedback board", at: [36, 62], size: [1000, 1048] },
  },
  {
    name: "A Walk in the Park", href: "/projects/a-walk-in-the-park", pic: "park",
    line: "A guidebook that helps children aged 10 to 14 notice the trees they walk past.",
    wide: { alt: "An open spread of the guidebook, about the Makhan Katora tree", sees: "storyboard", at: [56, 66] },
    card: { alt: "Cover of the guidebook A Walk in the Park", sees: "storyboard", at: [50, 60], size: [1200, 900] },
  },
  {
    name: "Ponk Nagari of Surat", href: "/projects/project-1", pic: "ponk",
    line: "An ethnographic study of a seasonal market in Surat.",
    wide: { alt: "A hand moving through clean green grain", sees: "field report", report: PONK_CLEANING },
    card: { alt: "A worker roasting ponk over a wood fire", sees: "field report", report: PONK_ROASTING, size: [1200, 800] },
  },
  {
    name: "Janatotsav, Seondha", href: "/projects/project-2", pic: "janatotsav",
    line: "An essay on river, myth and fair at Sankua, in Bundelkhand.",
    wide: { alt: "The Shiva shrine, seen through a yellow window", sees: "field report", report: SEONDHA_WATER },
    card: { alt: "People bathing at the river during the fair", sees: "field report", report: SEONDHA_RIVER, size: [1280, 591] },
  },
];

// [name, what is in it]. Leave the second part empty and only the name shows.
export const SERVICES = [
  ["UX design", "interviews, site maps, user flows, testing"],
  ["UI design", "phone, desktop, wireframes, prototypes"],
  ["Product design", "flows, interface, build"],
  ["Digital products", "source catalogue, design styles"],
  ["AI builds", "AI tools design and build"],
  ["Graphic design", "books, maps, typography, illustration"],
  ["Data visualisation", "charts, maps"],
  ["Filmmaking", ""],
  ["Digital and space design", "games, exhibits"],
].map(([name, what]) => ({ name, what, id: name.toLowerCase().replace(/ /g, "-") }));

// Manasi's own words, 26 December 2026. Also used at the top of the About page.
export const ABOUT = [
  "My career began in Computer Science, writing frontend and backend code. Back then, in most projects, I was the one in charge of the visual language. This led to a further exploration with a Master’s in Design from Dhirubhai Ambani University, Gandhinagar. This program helped me hone my creative side.",
  "Both fields combined with my storytelling leanings taught me to look for the story first: what the project is about and for whom, what needs to be done to make it work, and then make it work.",
  "Now I design websites, visual identities and interactions for clients. I map the structure, prototype it, test it with people and refine what doesn’t work.",
];

// Written from the case studies. Manasi read it on 26 December 2026 and asked to keep it as it is.
export const THESIS = [
  "Every problem I have worked on began with a person getting stuck: a child walking past a tree, a guest trying to book a room, a player with three times the apps they guessed.",
  "Traditional research shows me where that happens. I watch, I ask and I count. AI tools help me answer sooner: a sketch becomes something people can click, and I can go back and watch again.",
  "People decide what gets made. AI tools help me make it.",
];
// The photo beside it, and what the x-ray finds under it: more words from the Ponk Nagari report (project-1.astro).
export const THESIS_PHOTO = {
  alt: "Manasi explaining photos and notes pinned to a wall while two people listen",
  caption: "Presenting our field study of Ponk Nagari, Surat",
  sees: "field report",
  report: {
    before: [
      "Workers hired by the shop owners cut the stalks in the fields. The stalks are bundled and brought to the market by van or auto-rickshaw before they lose moisture.",
      "Workers strip the leaves, inspect each stalk and group the good ones into batches. A few women usually hold this station. When a large load arrives, the whole shop, men and women, sits down to sort.",
      "We asked to join this task, and it was here that the workers first approached us.",
    ],
    key: "After half a day of watching, we were invited to tea.",
    short: "After half a day of watching, we were invited to tea.",
    after: [
      "The workers drank from steel bowls. We were given china cups. It was our first step into the group, and a sign that we were still guests.",
      "Tea is when owners and workers meet, and it also shows rank. Owners and senior workers have theirs brought from a nearby stall. The other workers brew their own, twice a day.",
      "Purnima, known as Puni, is a daily-wage worker from Navapur taluka in Nandurbar district, Maharashtra. She and her husband have come to Surat for 25 years. For the rest of the year she works in the fields of her village.",
      "She first declined to speak with us because of the language. We later learned that she speaks four: Konkani, Marathi, Gujarati and Hindi. She told us with pride that her elder daughter is studying nursing.",
      "The family has farmed and traded ponk for about 70 years. The business now rarely makes a profit. The brothers named two pressures, urbanisation and a shortage of skilled labour, and do not expect their children to continue it.",
      "Our presence shaped what we saw. Many workers first took us for reporters, and some moments may have been performed for us. This is a partial account, written from between the insider’s view and the outsider’s.",
    ],
  },
};

export const PROCESS = [
  ["Read", "The people, the content and the place, before anything else."],
  ["Sketch", "Structure on paper before pixels on screen."],
  ["Design", "Flows, systems and type in Figma."],
  ["Build", "A working prototype in code, so I can see it behave."],
];

// The x-ray shows how each tool looked in its first version (14 and 22 October 2026).
const FIRST = "first version";
export const TOOLS = [
  { name: "Source Catalogue", href: "/design-source-catalogue", pic: "catalogue", sees: FIRST, at: [69, 34], line: "27 places to find type, pictures and references, sorted by design style." },
  { name: "Design Styles", href: "/design/styles", pic: "styles", sees: FIRST, at: [44, 46], line: "50 visual styles, with examples of each." },
];

// Only in the About menu, not on the homepage: [name, link, small note]. The films themselves are in src/data/films.js.
export const FILMS = REEL.map(({ name, id, kind }) => [name, `/films#${id}`, kind]);
export const MIND_PALACE = [
  ["Poetry", "/poetry", "Writing"],
  ["Blog", "/blog", "Writing"],
  ["Bookhouse", "/bookhouse", "Books I keep"],
  ["Quotes", "/quotes", "Lines I keep"],
  ["Magazine", "/magazine", "Photographs"],
];
export const ABOUT_MENU = [
  ["About me", "/#about", "Who I am, and my work so far"],
  ["My thesis", "/#thesis", "Behind my design solutions"],
  ["Process", "/#process", "How a project goes"],
  ["Free tools", "/#tools", "Digital products, free to use"],
];
