/* THE BUTTONS ON THE 3D PAD
   To add a project: copy one whole { ... }, block, paste it where you want it, and change the words.
   The pad grows by itself, three buttons to a row. The last one in the list stretches to fill its row.

   name   the big words in the bubble
   text   one or two short sentences
   go     what the link button says
   url    where it takes people
   also   a second link button next to the first, if there are two places to go: { go: "words", url: "address" }
          Clicking the 3D button then shows both choices instead of picking one.
   img    the picture in the bubble (leave it out and the symbol is shown instead)
   focus  which side of the picture to keep when it is cropped: "left" or "right" (leave out for the middle)
   color  the button color, also used for the bubble. Words on it are white, so pick a fairly deep color.
   icon   the symbol, drawn as an SVG inside a 100 by 100 square.
          One style for all of them: solid white shapes, with details cut out using fill="KEY" (the button color).
*/
window.PROJECTS = [
  {
    name: "Unfortunate County",
    text: "Rescue the neighbors, ride the bus, avoid the potato. Zombie survival for one to four people.",
    go: "Play in your browser",
    url: "https://831builds.github.io/unfortunate-county/",
    img: "img/unfortunate-county.jpg",
    color: "#6d3bb0",
    // a skull in a top hat
    icon: `<path fill="#fff" d="M33 5h34a5 5 0 0 1 5 5v22h9a5 5 0 0 1 0 10H19a5 5 0 0 1 0-10h9V10a5 5 0 0 1 5-5z"/><path fill="KEY" d="M28 22h44v6H28z"/><path fill="#fff" d="M25 48h50c4 5 6 10 6 16 0 8-4 14-11 17v9a5 5 0 0 1-5 5H35a5 5 0 0 1-5-5v-9c-7-3-11-9-11-17 0-6 2-11 6-16z"/><g fill="KEY"><circle cx="36.500" cy="64" r="8.500"/><circle cx="63.500" cy="64" r="8.500"/><path d="M50 71l5.500 9h-11z"/><rect x="40.500" y="86" width="5" height="10"/><rect x="54.500" y="86" width="5" height="10"/></g>`
  },
  {
    name: "Last Call Valley",
    text: "A monster-catching RPG about two roommates, $120 in late rent, and a roach who says the kitchen's his.",
    go: "Play on itch.io",
    url: "https://831builds.itch.io/last-call-valley",
    also: { go: "Play on GitHub", url: "https://831builds.github.io/last-call-valley/game/" },
    img: "img/last-call-valley.jpg",
    color: "#c9560c",
    // the roach
    icon: `<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M44 20C40 9 30 5 19 9M56 20C60 9 70 5 81 9"/><path d="M34 46L20 41l-7-12M66 46l14-5 7-12M32 60H9M68 60h23M35 74l-14 6-6 13M65 74l14 6 6 13"/></g><path fill="#fff" d="M50 15c9 0 15 6 15 14H35c0-8 6-14 15-14z"/><path fill="#fff" d="M34 35h32c4 6 6 13 6 22 0 21-9 38-22 38S28 78 28 57c0-9 2-16 6-22z"/><path fill="none" stroke="KEY" stroke-width="5" stroke-linecap="round" d="M50 50v36"/>`
  },
  {
    name: "831Angler",
    text: "Tides, swell, maps and local fish from Monterey Bay to Half Moon Bay.",
    go: "Try it, or get it for Android",
    url: "https://831builds.github.io/831Angler/",
    img: "img/831angler.jpg", focus: "left",
    color: "#1b66b0",
    // a fish over the swell
    icon: `<path fill="#fff" d="M6 21c9 2 16 7 21 14 9-11 21-17 34-17 16 0 28 9 34 22-6 13-18 22-34 22-13 0-25-6-34-17-5 7-12 12-21 14 5-7 7-13 7-19S11 28 6 21z"/><circle cx="76" cy="36" r="5" fill="KEY"/><path fill="none" stroke="KEY" stroke-width="5" stroke-linecap="round" d="M60 29c4 7 4 15 0 22"/><path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M8 82c9.300-9 18.700-9 28 0s18.700 9 28 0 18.700-9 28 0"/>`
  },
  {
    name: "FretFlow",
    text: "Learn guitar chords and progressions in 36 short lessons.",
    go: "Open in your browser",
    url: "https://831builds.github.io/fretflow/",
    img: "img/fretflow.jpg", focus: "left",
    color: "#bd2f7c",
    // a guitar pick with a music note
    icon: `<path fill="#fff" d="M50 6c17 0 31 4 38 10 5 5 4 13 1 22-6 20-18 41-30 53-5 5-13 5-18 0C29 79 17 58 11 38c-3-9-4-17 1-22C19 10 33 6 50 6z"/><path fill="KEY" d="M43 27l23-5a3 3 0 0 1 3.600 3v28.500a10 8.500 0 1 1-6-7.700V34.500l-17.600 3.900V60a10 8.500 0 1 1-6-7.700V30a3 3 0 0 1 3-3z"/>`
  },
  {
    name: "BulbDeck",
    text: "Control Govee Wi-Fi bulbs from Android, Windows, Mac or Linux. Not made by or connected with Govee.",
    go: "Download",
    url: "https://github.com/831builds/bulbdeck#readme",
    img: "img/bulbdeck.svg",
    color: "#0e7780",
    // a light bulb
    icon: `<path fill="#fff" d="M50 5c19 0 33 14 33 32 0 12-6 19-12 26-3 4-5 7-5.500 10h-31C34 70 32 67 29 63c-6-7-12-14-12-26C17 19 31 5 50 5z"/><path fill="none" stroke="KEY" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M43 72V51l-8-8M57 72V51l8-8M43 51h14"/><rect x="33" y="78" width="34" height="7" rx="3.500" fill="#fff"/><rect x="39" y="89" width="22" height="7" rx="3.500" fill="#fff"/>`
  },
  {
    name: "Screen Record Select",
    text: "Free Windows screen recorder. Record one window, or just the part you drag a box around.",
    go: "See it and download",
    url: "https://831builds.github.io/screen-record-select/",
    img: "img/screen-record-select.jpg",
    color: "#cf2437",
    // corner marks around a record dot
    icon: `<path fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M12 33V17a5 5 0 0 1 5-5h16M67 12h16a5 5 0 0 1 5 5v16M88 67v16a5 5 0 0 1-5 5H67M33 88H17a5 5 0 0 1-5-5V67"/><circle cx="50" cy="50" r="20" fill="#fff"/>`
  },
  {
    name: "Screen Assist",
    text: "Free Windows app. Draw a box around anything on your screen and ask AI about it.",
    go: "See it and download",
    url: "https://831builds.github.io/screen-assist/",
    img: "img/screen-assist.jpg", focus: "right",
    color: "#4446d6",
    // a screen with an answer on it and a sparkle
    icon: `<path fill="#fff" d="M17 14h38a5 5 0 0 1 0 10H18v40h64V49a5 5 0 0 1 10 0v18a7 7 0 0 1-7 7H57v9h10a5 5 0 0 1 0 10H33a5 5 0 0 1 0-10h10v-9H15a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7z"/><path fill="#fff" d="M77 3c2.500 11 6 14.500 17 17-11 2.500-14.500 6-17 17-2.500-11-6-14.500-17-17 11-2.500 14.500-6 17-17z"/><path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" d="M29 38h26M29 51h38"/>`
  },
  {
    name: "SpeakerBook",
    text: "Free Android app that reads your EPUB and text files aloud, with 27 natural voices.",
    go: "Hear it and download",
    url: "https://831builds.github.io/speakerbook/",
    img: "img/speakerbook.jpg", focus: "left",
    color: "#1b7a4b",
    // an open book with sound coming out of it
    icon: `<path fill="#fff" d="M46 36C36 28 22 25 7 27a5 5 0 0 0-4 5v49a5 5 0 0 0 6 5c14-2 26 1 37 9zM54 36c10-8 24-11 39-9a5 5 0 0 1 4 5v49a5 5 0 0 1-6 5c-14-2-26 1-37 9z"/><path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" d="M40 20c6-5 14-5 20 0M29 9c12-10 30-10 42 0"/>`
  },
  {
    name: "Fund desk",
    text: "See what Congress, company insiders and famous funds are buying, from their own public filings.",
    go: "Open in your browser",
    url: "https://831builds.github.io/fund-desk/",
    img: "img/fund-desk.jpg",
    color: "#946200",
    // the Capitol dome
    icon: `<path fill="#fff" d="M47 5a3 3 0 0 1 6 0v8c14 2 24 13 25 27H22c1-14 11-25 25-27z"/><rect x="16" y="45" width="68" height="9" rx="3" fill="#fff"/><path fill="#fff" d="M22 58h11v22H22zM44.500 58h11v22h-11zM67 58h11v22H67z"/><rect x="8" y="84" width="84" height="11" rx="3" fill="#fff"/><path fill="none" stroke="KEY" stroke-width="4.500" stroke-linecap="round" d="M50 21v13M37 25c-2 3-3 6-3.500 9M63 25c2 3 3 6 3.500 9"/>`
  },
  {
    name: "SC Skim",
    text: "A skimboarding game set on real beaches. Sprint, drop the board and get barreled. Work in progress.",
    go: "Watch the trailer",
    url: "https://831builds.github.io/sc-skim/",
    img: "img/sc-skim.jpg", focus: "right",
    color: "#087c9c",
    // a curling wave with a skimboard under it
    icon: `<path fill="#fff" d="M3 76C4 36 26 7 57 7c28 0 41 24 32 47-3-14-13-22-25-21-15 1-22 15-17 27 5 11 24 13 50 7v9z"/><path fill="none" stroke="KEY" stroke-width="5" stroke-linecap="round" d="M17 66c2-22 14-38 34-43"/><path fill="#fff" d="M7 89c14-8 28-6 43-6s29-2 43 6c-14 7-28 7-43 7S21 96 7 89z"/>`
  },
  {
    name: "MenuDeck",
    text: "Puts buried Android settings, like SIM manager, on your home screen. One tap each.",
    go: "See it and download",
    url: "https://831builds.github.io/menudeck/",
    img: "img/menudeck.jpg",
    color: "#5d6b14",
    // a stack of menu cards, the front one with a switch turned on
    icon: `<path fill="#fff" d="M30 8h40a7 7 0 0 1 7 7v5H23v-5a7 7 0 0 1 7-7zM22 25h56a7 7 0 0 1 7 7v6H15v-6a7 7 0 0 1 7-7z"/><rect x="6" y="43" width="88" height="49" rx="12" fill="#fff"/><rect x="25" y="54" width="50" height="27" rx="13.500" fill="KEY"/><circle cx="61.500" cy="67.500" r="9" fill="#fff"/>`
  },
  {
    name: "AI Wire",
    text: "AI news from dozens of sources on one page, refreshed every hour, plus AI stock and crypto prices.",
    go: "Read it in your browser",
    url: "https://831builds.github.io/ai-wire/",
    img: "img/ai-wire.jpg",
    color: "#9427a3",
    // a newspaper with a lightning bolt as its front page picture
    icon: `<path fill="#fff" d="M14 10h58a7 7 0 0 1 7 7v66c0 3 1 5 2 7H19A12 12 0 0 1 7 78V17a7 7 0 0 1 7-7z"/><path fill="#fff" d="M84 31h4a6 6 0 0 1 6 6v46a5 5 0 0 1-10 0z"/><rect x="17" y="20" width="52" height="10" rx="3" fill="KEY"/><path fill="KEY" d="M37 37L18 62h11l-5 19 20-26H33z"/><path fill="none" stroke="KEY" stroke-width="6" stroke-linecap="round" d="M53 43h13M53 58h13M53 73h13"/>`
  },
  {
    name: "831builds on GitHub",
    text: "Where the code and downloads for these projects live.",
    go: "Open GitHub",
    url: "https://github.com/831builds",
    color: "#20242f",
    label: "831",   // words printed on the button when it is wide enough
    icon: `<path fill="#fff" transform="scale(4.1667)" d="M12 .297c-6.630 0-12 5.373-12 12 0 5.303 3.438 9.800 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.040-.015-2.040-3.338.724-4.042-1.610-4.042-1.610C4.422 18.070 3.633 17.700 3.633 17.700c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.070 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.930 0-1.310.465-2.380 1.235-3.220-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.300 1.230.96-.267 1.980-.399 3-.405 1.020.006 2.040.138 3 .405 2.280-1.552 3.285-1.230 3.285-1.230.645 1.653.24 2.873.12 3.176.765.840 1.230 1.910 1.230 3.220 0 4.610-2.805 5.625-5.475 5.920.42.360.81 1.096.81 2.220 0 1.606-.015 2.896-.015 3.286 0 .315.210.690.825.570C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>`
  }
];
