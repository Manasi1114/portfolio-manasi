// The Films page and the Films list in the About menu, in this order. Roles, names and guides are from each film's end credits (Khoj has none: Manasi gave its title and role).
// id: the name of the film's files in public/web/films/ (.mp4 for the film, .webp for its still) and its address, /films#id.
const BATCH = "Aiman Sayeed, Amruta Bhatt, Anoushka D’Costa, Harshit Rajoria, Meet Baxi, Monika Singh, Nishtha Modi and Vanshika Singal";

export const REEL = [
  {
    name: "Flat no. 34B", id: "flat-no-34b", kind: "Short film", year: "2025", length: "4 min 18 s",
    line: "Anvesha comes to see a room, and forgets to look at it.",
    role: "Concept, script and dialogue, sound design and music, editing, acting",
    team: "Monika Singh (director), Nishtha Modi, Tatva Shah and Tanya Mehra",
    guide: "Prof. Jenson Joseph",
    still: "Anvesha, in black and white, sits next to an empty chair. A drawn red book, Pride and Prejudice, slides in from the left.",
  },
  {
    name: "Yaadon Ka Jhoonka", id: "yaadon-ka-jhoonka", kind: "Short film", year: "2025", length: "2 min 9 s",
    line: "A gust of memories. Two friends open a box of old things, the wind takes a photo, and they run after it.",
    role: "Script, storyboard, co-director, assistant cinematographer",
    team: BATCH,
    guide: "Prof. Anirban Dutta Gupta",
    still: "The title, painted: two girls run through a green field with the wind",
  },
  {
    name: "Khoj", id: "khoj", kind: "Animation", year: "2025", length: "39 s",
    line: "A search. A flower opens, hands move through dance gestures, and a bird flies over printed pages.",
    role: "Animation and motion graphics, made by myself",
    still: "Two painted hands reach for a mandala, one of them holding a lotus",
  },
  {
    name: "Beyond the Art", id: "beyond-the-art", kind: "Micro documentary", year: "2025", length: "4 min 57 s",
    line: "Harin Bhatt is a doll maker, sculptor and cartoonist. He works with his mother, Ranjan Bhatt, who makes dolls too.",
    role: "Script, co-director",
    team: BATCH,
    guide: "Prof. Anirban Dutta Gupta",
    still: "Hands painting the eyes on a small doll’s head",
  },
];
