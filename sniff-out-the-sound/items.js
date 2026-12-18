/* Sniff Out the Sound: item pools (IN DEVELOPMENT: every item still needs
 * Prof. Gross's approval). The odd word is always the LAST of the four; the
 * page shuffles the display order.
 *
 * rhyme.A: the odd word is spelled like the rhyming words (have / gave)
 * rhyme.B: the rhyming words are spelled differently from each other
 * rhyme.C: spelling and sound agree; C1-C8 are warm-ups, C9-C12 near misses
 * beat.SW: three STRONG-weak words, odd word weak-STRONG
 * beat.WS: three weak-STRONG words, odd word STRONG-weak
 * beat.T:  three-syllable words (optional level)
 * Beat words: syllables joined by "-", the stressed syllable in capitals.
 * Capitals are notation only; the page shows the beat syllable larger and
 * bolder, in lower case. Words chosen to avoid regional differences in
 * rhyme and stress (see the review doc).
 *
 * Beat design rules (Dec 18 2026), so the odd word can only be found by ear:
 *  - all four words in a set share a meaning category or word class, so
 *    "not an animal" or "not a color" never gives the answer away
 *    (test_sniff.js cannot check this one; it needs a person);
 *  - no proper nouns, so no capital letter marks a card;
 *  - the three matching words share no opening letters that the odd word
 *    lacks (no be-hind, be-low, be-fore / under);
 *  - no word appears in more than one Beat set.
 * SW categories: animals, instruments, vehicles, colors, body states, time
 * of day, toys, talking verbs, moving verbs, things to watch.
 * WS categories: action verbs, make-believe verbs, a- words, time words,
 * position words (two sets), celebrations, joining words.
 */
window.SNIFF_ITEMS = {
rhyme: {
 A:[["gave","save","cave","have"],["come","some","hum","home"],["food","mood","rude","good"],["paid","maid","made","said"],["lost","cost","frost","most"],["go","so","no","do"],["love","glove","above","move"],["bear","pear","wear","hear"],["cow","how","now","low"],["snow","grow","show","now"],["head","bread","red","bead"],["cut","nut","hut","put"],["rose","nose","hose","lose"],["car","star","far","war"],["eat","seat","beat","great"],["touch","much","such","couch"],["pull","full","bull","dull"],["bone","cone","phone","gone"],["warm","storm","swarm","farm"],["four","pour","door","hour"]],
 B:[["blue","shoe","two","toe"],["rough","stuff","cuff","cough"],["said","bed","red","paid"],["one","sun","done","bone"],["bird","word","heard","beard"],["break","lake","steak","speak"],["chew","flew","through","though"],["go","toe","snow","cow"],["me","tea","key","hey"],["hair","bear","where","here"],["door","more","four","sour"],["wood","could","good","food"]],
 C:[["cat","hat","bat","bed"],["pig","wig","dig","sun"],["cake","lake","rake","bike"],["ring","sing","king","bell"],["fish","dish","wish","duck"],["moon","spoon","soon","star"],["hen","ten","pen","cup"],["bee","tree","knee","boat"],["cat","hat","mat","cap"],["bug","rug","mug","bus"],["cake","lake","rake","cape"],["pig","wig","dig","pin"]]
},
beat: {
 SW:[["TI-ger","MON-key","RAB-bit","gi-RAFFE"],["TRUM-pet","BAN-jo","CEL-lo","ka-ZOO"],["TRAC-tor","WAG-on","SCOOT-er","ca-NOE"],["YEL-low","PUR-ple","SIL-ver","ma-ROON"],["HUN-gry","THIRST-y","SLEEP-y","a-WAKE"],["MORN-ing","EVE-ning","BED-time","to-NIGHT"],["PUP-pet","MAR-ble","TED-dy","bal-LOON"],["WHIS-per","GIG-gle","MUM-ble","re-PEAT"],["HUR-ry","WAN-der","FOL-low","es-CAPE"],["MOV-ie","STOR-y","PIC-ture","car-TOON"]],
 WS:[["for-GET","be-GIN","re-TURN","LIS-ten"],["pre-TEND","ex-PLORE","in-VENT","DOO-dle"],["a-WAY","a-SLEEP","a-LONE","AL-ways"],["to-DAY","a-GO","be-FORE","LA-ter"],["be-HIND","be-LOW","a-BOVE","UN-der"],["a-ROUND","be-SIDE","a-CROSS","O-ver"],["sur-PRISE","pa-RADE","de-LIGHT","PAR-ty"],["e-NOUGH","be-CAUSE","un-TIL","MAY-be"]],
 T:[["EL-e-phant","OC-to-pus","CROC-o-dile","go-RIL-la"],["ba-NAN-a","po-TA-to","to-MA-to","BROC-co-li"],["BI-cy-cle","CAM-er-a","FAM-i-ly","to-MOR-row"],["to-GETH-er","re-MEM-ber","an-OTH-er","BEAU-ti-ful"]]
},
proper: []
};
