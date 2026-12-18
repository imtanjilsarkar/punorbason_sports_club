// =====================================================================
//  SITE CONTENT — edit this file to update the public homepage.
//  No coding needed: just change the text, dates and names below.
//  Anything marked SAMPLE is placeholder content — replace or delete it.
//  If a list is empty ([]) or a value is null, that section hides itself.
// =====================================================================

export const siteData = {
  // Contact details shown in the footer (set to "" to hide a line)
  contact: {
    location: "Punorbason Village",   // e.g. "Punorbason, Tangail"
    phone: "",                         // e.g. "01XXXXXXXXX"
    facebook: ""                       // full Facebook page URL
  },

  // Matches are switched off. To bring them back, add a nextMatch / results block
  // (see the site.js code) — the section hides itself while they are empty.
  nextMatch: null,

  results: [],

  // Gallery — add photos to the images/ folder and list them here.
  // The layout repeats every 4 photos, so add them in groups of 4 for the neatest grid.
  gallery: [
    { src: "images/field-1.jpg", thumb: "images/field-1-sm.jpg", caption: "Match day on our home ground" },
    { src: "images/field-3.jpg", thumb: "images/field-3-sm.jpg", caption: "The whole village comes to watch" },
    { src: "images/field-2.jpg", thumb: "images/field-2-sm.jpg", caption: "Evening light over the pitch" },
    { src: "images/field-4.jpg", thumb: "images/field-4-sm.jpg", caption: "Players in action" }
  ]
};
