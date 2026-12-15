/* Dependency-free static regression checks. Run: node test_exhibit.js */
"use strict";

const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "style.css"), "utf8");
const js = fs.readFileSync(path.join(__dirname, "script.js"), "utf8");

let passed = 0;
let failed = 0;

function check(label, condition) {
  if (condition) {
    passed += 1;
    console.log("  ✓ " + label);
  } else {
    failed += 1;
    console.error("  ✗ " + label);
  }
}

console.log("Prosody Trainer regression checks");
check("ten exhibit panels", (html.match(/class="exhibit-panel/g) || []).length === 10);
check("emphasis demonstrated in the tour", (function () {
  const panel = html.slice(html.indexOf('data-panel="7"'), html.indexOf('data-panel="8"'));
  return /WHERE<\/span> is my hamster/.test(panel) &&
         /Where is <span class="stress">MY<\/span> hamster/.test(panel) &&
         panel.includes("moves the emphasis");
})());
check("panel numbers run 1..n with no gaps", (function () {
  const nums = (html.match(/data-panel="(\d+)"/g) || [])
    .map(m => Number(m.match(/\d+/)[0]));
  return nums.every((n, i) => n === i + 1);
})());
check("audio panel keyed on its buttons, not a hardcoded panel number",
  js.includes('panel.querySelector(".audio-button")') && !/panelNumber === "7"/.test(js));
check("inner voice shown as page-meets-reader, not a one-way ladder", (function () {
  const panel = html.slice(html.indexOf('data-panel="9"'), html.indexOf('data-panel="10"'));
  return panel.includes('class="venn"') &&
         ["The page", "The reader", "The inner voice"].every(t => panel.includes(t)) &&
         !/arch-level|arch-arrow/.test(html);
})());
check("no directional arrows survive in the inner-voice panel", (function () {
  const panel = html.slice(html.indexOf('data-panel="9"'), html.indexOf('data-panel="10"'));
  return !/&uarr;|&darr;|&rarr;/.test(panel);
})());
check("Venn reading order is page, then reader, then the overlap", (function () {
  const panel = html.slice(html.indexOf('data-panel="9"'), html.indexOf('data-panel="10"'));
  return panel.indexOf("venn-page") < panel.indexOf("venn-reader") &&
         panel.indexOf("venn-reader") < panel.indexOf("venn-core");
})());
check("Venn collapses to stacked cards on narrow screens",
  css.includes(".venn-shape { display: none; }"));
check("diagram announced as one figure with a spoken-order description", (function () {
  const panel = html.slice(html.indexOf('data-panel="9"'), html.indexOf('data-panel="10"'));
  const label = (panel.match(/aria-label="([^"]+)"/) || ["", ""])[1];
  return /class="venn" role="img"/.test(panel) &&
         label.indexOf("The page") < label.indexOf("The reader") &&
         label.indexOf("The reader") < label.indexOf("inner voice") &&
         label.includes("Focus describes where prominence falls");
})());
check("gold text on the overlap uses the AA-safe scoped value",
  css.includes("--venn-gold-text: #7A4E0F") &&
  !/\.venn-(core h3|focus)[^}]*color: var\(--glow-deep\)/.test(css));
check("focus described as which word, not which prosodic form",
  !/guides which of them takes prominence/.test(html));
check("homepage content NOT gated by the hidden attribute", !/id="site-content"[^>]*\shidden/.test(html));
check("homepage reachable without JavaScript (exhibit is CSS-gated)", css.includes("body:not(.exhibit-active) .opening-exhibit"));
check("exhibit renders as a fixed overlay when active", /body\.exhibit-active \.opening-exhibit \{[^}]*position: fixed/.test(css));
check("scroll locked behind the overlay", css.includes("body.exhibit-active { overflow: hidden; }"));
check("overlay raised by body class, not by hiding content", js.includes("function raiseExhibit") && js.includes('classList.add("exhibit-active")'));
check("overlay lowered on completion", js.includes('classList.remove("exhibit-active")'));
check("content inert behind the overlay", js.includes('setAttribute("inert", "")') && js.includes('removeAttribute("inert")'));
check("Tools, Science, Use, Research, and About navigation", ["tools", "science", "use", "research", "about"].every(id => html.includes('href="#' + id + '"')));
check("three live tools", (function () {
  const tools = html.slice(html.indexOf('id="tools"'), html.indexOf('id="science"'));
  return (tools.match(/<a class="site-card"/g) || []).length === 3;
})());
check("Learn card links to the Learn hub", html.includes('<a class="site-card" href="learn/"'));
check("Learn card promises only topics that exist", (function () {
  const card = html.slice(html.indexOf('href="learn/"><div>'), html.indexOf('Investigate'));
  // All five components are now written, so the card may name intonation too.
  // Implicit prosody is deliberately left off the card: it is framed as the
  // claim beneath the five, not a sixth topic.
  return !/implicit prosody/i.test(card) &&
         ["stress", "rhythm", "phrasing", "emphasis", "intonation"]
           .every(t => card.includes(t));
})());
check("Learn card call-to-action matches where it goes",
  html.includes("See the topics &rarr;") && !html.includes("Start with phrasing"));
check("Learn in homepage navigation, header and footer",
  (html.match(/<a href="learn\/">Learn<\/a>/g) || []).length === 2);
check("Investigate and Teach no longer promise material that does not exist", (function () {
  const use = html.slice(html.indexOf('id="use"'), html.indexOf('id="research"'));
  return (use.match(/site-card-upcoming/g) || []).length === 2 &&
         (use.match(/site-coming/g) || []).length === 2;
})());
check("Sound & Spelling tool linked", html.includes('href="sound-spelling/"'));
check("reading-science references present", html.includes("Treiman") && html.includes("Hanna"));
check("two tools marked in development (Intonation Game, Sniff Out the Sound)", (html.match(/In development/g) || []).length === 2);
check("Sniff Out the Sound card links to the games", html.includes('<a class="site-card site-card-upcoming" href="sniff-out-the-sound/">'));
check("Rhythm Trainer card links to the trainer", html.includes('<a class="site-card site-pup" href="rhythm-trainer/">'));
check("three selected publications", (html.match(/class="site-publication"/g) || []).length === 3);
check("2026 publication included", html.includes("Training with orthographic stress and rhythm markers"));
check("2014 publication carries its published title (with \"silent\")",
  html.includes("Evidence for prosody in silent reading") &&
  !html.includes("Evidence for prosody in reading<"));
check("university profile linked at post-migration URL", html.includes("https://www.gvsu.edu/psychology/gross-jennifer-209"));
check("no pre-migration faculty profile URLs remain", !html.includes("gross-jennifer-44"));
check("both profile links repaired", (html.match(/psychology\/gross-jennifer-209/g) || []).length >= 2);
check("professional email included", html.includes("mailto:grossj@gvsu.edu"));
check("open-access links beside both open papers",
  html.includes("scholarworks.gvsu.edu/oapsf_articles/87") &&
  html.includes("scholarworks.gvsu.edu/oapsf_articles/29"));
check("open papers flagged as free in structured data", (function () {
  // The three tools already carry this flag; check the two open articles do too.
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) return false;
  try {
    const open = JSON.parse(match[1])["@graph"].filter(
      n => n["@type"] === "ScholarlyArticle" && n.isAccessibleForFree === true);
    return open.length === 2 &&
      open.every(n => n.sameAs.some(u => u.includes("scholarworks.gvsu.edu")));
  } catch (error) { return false; }
})());
check("Selkirk dated as her own papers date it",
  html.includes("Selkirk, E. O. (1986)") && !html.includes("Selkirk, E. O. (1984)"));
check("public telephone number omitted", !html.includes("616-331-3511"));
check("Sputnik image expected", html.includes('src="sputnik.png"'));
check("three audio filenames present", ["really-statement.mp3", "really-question.mp3", "really-exclamation.mp3"].every(name => html.includes(name)));
check("reduced-motion support", css.includes("prefers-reduced-motion"));
check("completion safety rules", css.includes("body.exhibit-complete #opening-exhibit") && css.includes("#site-content[hidden]"));
check("single homepage handoff exposed", js.includes("window.completeExhibit = completeExhibit"));
check("audio playback handler", js.includes("function playClip"));
check("welcome plays on a first visit (raiseExhibit + next in the else branch)", /\} else \{\n\s*raiseExhibit\(\);\n\s*next\(\);\n\s*\}\n\}\)\(\);/.test(js));
check("tour skipped when this tab has seen it or the URL has a hash (bootstrap)", /sessionStorage\.getItem\("pt-tour-seen"\)/.test(html) && /if \(seen \|\| window\.location\.hash\) document\.body\.classList\.add\("exhibit-skip"\)/.test(html));
check("bootstrap plays the tour when storage throws (try/catch, seen stays false)", /var seen = false;\n\s*try \{ seen = window\.sessionStorage/.test(html));
check("completion records the tour as seen for this tab", js.includes('sessionStorage.setItem("pt-tour-seen", "1")'));
check("skip path completes the exhibit and honours the section hash", js.includes('classList.contains("exhibit-skip")') && js.includes("section.scrollIntoView()"));
check("replay forgets the seen flag and drops the hash", js.includes('sessionStorage.removeItem("pt-tour-seen")') && js.includes("window.location.replace(plain)"));
check("no stored visit counter or cap", !js.includes("INTRO_VISIT_LIMIT") && !js.includes("prosodyTrainerIntroCount"));
check("replay controls generalized to a class", js.includes("js-replay-intro"));
check("prominent homepage replay control present", html.includes('id="replay-intro-hero"'));
check("panel 6 caption folded into a shorter takeaway", html.includes("even in silent reading") && !html.includes("Readers group words into meaningful phrases"));
check("Sputnik credited as the Prosody Pup", html.includes("the Prosody Pup"));
check("theoretical foundations cited", html.includes("Selkirk") && html.includes("Liberman"));

// Entity / AEO gates
check("brand name in meta description", /<meta name="description" content="Prosody Trainer/.test(html));
check("canonical URL declared", html.includes('rel="canonical" href="https://prosodytrainer.com/"'));
check("JSON-LD block present", html.includes('type="application/ld+json"'));
check("JSON-LD parses and exposes a @graph", (function () {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) return false;
  try {
    const graph = JSON.parse(match[1])["@graph"];
    return Array.isArray(graph) && graph.length >= 9;
  } catch (error) { return false; }
})());
check("Person node names Jennifer Gross", html.includes('"name": "Jennifer Gross"'));
check("Person sameAs points at the live faculty profile", html.includes('"https://www.gvsu.edu/psychology/gross-jennifer-209"'));
check("GVSU affiliation declared", html.includes("CollegeOrUniversity") && html.includes("Grand Valley State University"));
{
  const card = html.slice(html.indexOf('<h3>Intonation Game</h3>'), html.indexOf('</article>', html.indexOf('<h3>Intonation Game</h3>')));
  check("Intonation Game card: adopted wording", card.includes('Hear how the shape of a sound carries its meaning. Short robotic sounds, with no words, leave only the rise and fall of the voice. Practice identifying emotions, questions, statements, and other vocal cues, with feedback.'));
  check("Intonation Game card: no claim about silent reading, no repeated status line", !/silent reading/.test(card) && !card.includes('site-status-note'));
  check("Intonation Game card: still marked in development and not linked", html.lastIndexOf('In development', html.indexOf('<h3>Intonation Game</h3>')) > html.indexOf('href="sound-spelling/"') && !/<a [^>]*>[^]*<h3>Intonation Game/.test(card));
}
check("all four live tools in structured data", ["rhythm-trainer/#trainer", "rhythm-reader/#tool", "rhythm-reader-pro/#tool", "sound-spelling/#tool"].every(id => html.includes(id)));
{
  const hero = html.slice(html.indexOf('class="site-cta-row"'));
  check("hero leads with the Rhythm Trainer", /^[^]*?<a class="site-button primary" href="rhythm-trainer\/">/.test(hero) && hero.indexOf('rhythm-trainer/') < hero.indexOf('rhythm-reader/'));
  check("welcome tour ends on the Rhythm Trainer", /final-cta-button" href="rhythm-trainer\/"/.test(html));
  const pub = html.slice(html.indexOf('10.1007/s11145-026-10840-2">View publication'));
  check("2026 paper links to the training", pub.slice(0, pub.indexOf('</article>')).includes('href="rhythm-trainer/"'));
}
check("three DOIs cited in structured data", ["10.1007/s11145-026-10840-2", "10.1002/rrq.198", "10.1002/rrq.67"].every(doi => html.includes(doi)));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
