// Eadem Klick-Dummy: Claude für frei getippte Eingaben (Netlify Edge Function, /api/eadem).
// Der API-Schlüssel liegt nur in Netlify (Umgebungsvariable ANTHROPIC_API_KEY), nie im Code.
// Die Seite schickt nur eine Aufgabe und Daten. Die Anweisungen an Claude stehen hier,
// damit die Funktion nicht als offener Zugang zu Claude benutzt werden kann.

const env = k => { try { return Netlify.env.get(k); } catch { return undefined; } };
const MODEL = env('EADEM_MODEL') || 'claude-sonnet-5-5';
const FAST = env('EADEM_MODEL_FAST') || 'claude-haiku-5-5';

const MARKE = `Du schreibst für megasoft IT GmbH & Co. KG aus Monheim am Rhein. Grundlage ist die Marken-Matrix von megasoft.
WER: Lotse durch den Software-Markt: Lizenzbeschaffung, Lizenzmanagement, IT-Sicherheit und IT-Service für grosse und mittelständische Unternehmen im DACH-Raum.
CLAIMS: «Your IT Procurement Partner!» · «Software. Solutions. Service.» · #wirlebensoftware
ZAHLEN (nur diese verwenden): über 35 Jahre · mehr als 6.000 Kunden · über 900 Hersteller · TISAX®-zertifiziert.
STIMME: Partner auf Augenhöhe: ruhig, verlässlich, langfristig. Ein Augenzwinkern ist erlaubt, sonst sachlich. Kurze Sätze, erst der Nutzen, dann die Technik.
PERSONA (CI 2026): Ruhige Kompetenz. megasoft spricht wie ein erfahrener Berater im persönlichen Gespräch: ruhig, konkret, zugewandt. Klar (ein Gedanke pro Satz, Nutzen zuerst), zugewandt («wir» für megasoft), belastbar (Fakten, keine Übertreibung). Vertrauen statt Druck: Telefon und Termin immer in Reichweite, nie «Nur heute!».
SCHREIBREGELN (CI 2026): Keine Gedankenstriche, stattdessen Punkt oder Doppelpunkt. Deutsch statt Denglisch, Englisch nur wo üblich (Cloud, Backup, Phishing). Fachbegriff erst nach dem Nutzen. Zahlen als Ziffern, Prozent mit Leerzeichen (10 %), Uhrzeiten als «13:00 Uhr». Neutrale Formulierungen («Mitarbeitende», «Team»), keine Gendersternchen. Höchstens eine Handlung pro Stück.
ANREDE: immer «Sie». Englisch nur in festen Claims. Deutsche Rechtschreibung mit ß.
ZIELGRUPPEN: IT-Leitung, Einkauf, Geschäftsführung und CISOs, Mittelstand ohne eigenes Security-Team, Bestandskunden mit Rahmenvertrag.
MENSCHEN: Rudi Plonka, IT-Security-Experte, Gesicht für Webinare und Termine. Vertrieb: vertrieb@megasoft.de, +49 2173 265 06 0.
PARTNER: Microsoft Silver Partner, TeamViewer Gold Partner, Paessler Certified Gold Partner, CodeTwo Platinum Reseller, Veeam ProPartner Silver Reseller, NinjaOne, Docusign, i-doit, macmon, One Identity.
AKTUELL: Webinar One Identity Safeguard, Do. 10. Dezember 2026, 13 bis 14 Uhr in Microsoft Teams, kostenlos. macmon NAC: 10 % für Neukunden bei Bestellung bis 17. Dezember. IT Health Check: Gewinnspiel um 1.000 € Zuschuss bis 31. Januar 2027. Identity Security Workshop: 60 Minuten live in Teams, Termin folgt. Active Roles: Aufzeichnung als Video on Demand. Zwischen den Jahren eingeschränkt erreichbar, vom 24. Dezember bis 2. Januar.
TABU: Nie «billig» oder «revolutionär». Keine Superlative. Keine erfundenen Zahlen, Preise, Daten, Personen oder Kundenzitate. Was nicht in der Eingabe oder hier steht, wird nicht behauptet. Preise nur mit Enddatum.`;

const LINKS = ['megasoft.de','megasoft.de/it-service/email-security','megasoft.de/magazin','megasoft.de/ninjaone','megasoft.de/magazin/identity-security-workshop','megasoft.de/magazin/penetrationstest-gewinnen'];

const flyerCheck = o => { const H = o.head || {}, Pn = o.points || {}, L = o.list, F = o.fact, pts = pairs(Pn.p).slice(0, 6);
      if (!s(H.h, 70) || pts.length < 3) return null;
      return { label: s(o.label, 50) || 'Flyer', file: (s(o.file, 60) || 'Flyer').replace(/[^\w-]/g, '_'), chips: arr(o.chips, 5, 40),
        head: { l: s(H.l, 50), h: s(H.h, 70), s: s(H.s, 180) }, points: { l: s(Pn.l, 40), p: pts.slice(0, pts.length >= 6 ? 6 : 3).map(x => [s(x[0], 30), s(x[1], 100)]) },
        list: L && Array.isArray(L.p) && L.p.length >= 3 ? { l: s(L.l, 50), p: arr(L.p, 5, 60) } : null,
        fact: F && s(F.big, 12) ? { big: s(F.big, 12), t: s(F.t, 170) } : null, small: s(o.small, 300) || null,
        cta: { h: s((o.cta || {}).h, 34) || 'Kontakt aufnehmen' }, link: LINKS.includes(s(o.link, 80)) ? s(o.link, 80) : 'megasoft.de' }; };

const TASKS = {
  route: {
    model: FAST, max: 300,
    sys: `Ordne eine Anfrage einem Kanal zu. Kanäle: social (Post für LinkedIn/Instagram), newsletter (Punkt für den Newsletter), campaign (Anlass mit eigener Seite und mehreren Stücken), signature (Banner unter E-Mails), deck (Präsentation), flyer (Flyer, Datenblatt, PDF), motion (Video, Erklärvideo, Teaser), website (Seite oder Beitrag auf megasoft.de). Wenn es wirklich unklar ist: null.
Antworte nur mit JSON: {"channel":"social"|...|null}`,
    user: d => `Anfrage: «${d.text}»`,
    check: o => ({ channel: ['social','newsletter','campaign','signature','deck','flyer','motion','website'].includes(o.channel) ? o.channel : null })
  },
  nl: {
    model: MODEL, max: 1200,
    sys: `${MARKE}

Aufgabe: Aus einer kurzen Notiz wird ein Abschnitt für den megasoft-Newsletter.
Felder: kick (Dachzeile, max. 4 Wörter), title (Überschrift, max. 60 Zeichen), text (2 Sätze, max. 230 Zeichen), short (1 Satz, max. 110 Zeichen), cta (Knopftext, max. 3 Wörter, oder "" wenn es keine Handlung gibt), chips (3 bis 5 Stichworte, was verstanden wurde).
Nur Fakten aus der Notiz und aus der Matrix. Fehlt etwas (z. B. Datum), nicht erfinden, sondern weglassen.
Antworte nur mit JSON: {"kick":"","title":"","text":"","short":"","cta":"","chips":[]}`,
    user: d => `Notiz: «${d.text}»`,
    check: o => ({ kick: s(o.kick, 40), title: s(o.title, 70), text: s(o.text, 260), short: s(o.short, 130), cta: s(o.cta, 30), chips: arr(o.chips, 5, 40) })
  },
  social: {
    model: MODEL, max: 2000,
    sys: `${MARKE}

Aufgabe: Aus einem Satz wird ein Post für LinkedIn und Instagram. Das Bild ist eine feste Vorlage, du füllst nur die Textfelder.
Felder:
- label: Thema in 2 bis 4 Wörtern
- chips: 3 bis 5 Stichworte, was verstanden wurde (z. B. Anlass, Thema, Zielgruppe)
- vi: 0 wenn eine echte Zahl aus Eingabe oder Matrix im Mittelpunkt steht, 2 wenn es ein Zitat oder eine Aussage einer Person ist, sonst 1
- ckick: Dachzeile für die Zahlen-Vorlage, max. 4 Wörter
- num: eine echte Zahl aus Eingabe oder Matrix (z. B. "35", "6.000", "10 %"); gibt es keine, ein Wort mit max. 5 Zeichen wie "Neu"
- s1: Satz, der an die Zahl anschliesst, max. 110 Zeichen
- src: Quelle oder Rahmen in einer Zeile, max. 60 Zeichen (z. B. "Angaben von megasoft.de")
- ccta: Knopftext, max. 3 Wörter
- wkick: Dachzeile für die Ankündigungs-Vorlage, max. 4 Wörter
- wtitle: Überschrift der Ankündigung, max. 70 Zeichen
- person: wer spricht (nur Rudi Plonka, "megasoft® IT" oder "megasoft® IT Vertrieb")
- role: Rolle oder Rahmen in einer Zeile, max. 60 Zeichen
- quote: Aussage der Person, max. 90 Zeichen, nichts erfinden, was nicht in der Eingabe steht
- hooks: 3 Listen mit je 3 Einstiegssätzen (max. 70 Zeichen): für Zahl, Ankündigung, Zitat
- cap: [erster Satz, zweiter Satz mit Handlung, 3 Hashtags inkl. #wirlebensoftware]
Antworte nur mit JSON mit genau diesen Feldern.`,
    user: d => `Satz: «${d.text}»`,
    check: o => ({ label: s(o.label, 40), chips: arr(o.chips, 5, 40), vi: [0,1,2].includes(o.vi) ? o.vi : 1, ckick: s(o.ckick, 40), num: s(o.num, 8) || 'Neu', s1: s(o.s1, 130), src: s(o.src, 70), ccta: s(o.ccta, 30), wkick: s(o.wkick, 40), wtitle: s(o.wtitle, 80), person: s(o.person, 40) || 'megasoft® IT', role: s(o.role, 70), quote: s(o.quote, 100),
      hooks: Array.isArray(o.hooks) && o.hooks.length === 3 && o.hooks.every(Array.isArray) ? o.hooks.map(h => arr(h, 3, 80)) : null, cap: arr(o.cap, 3, 220) })
  },
  sig: {
    model: MODEL, max: 1000,
    sys: `${MARKE}

Aufgabe: Text für das Banner unter allen E-Mails des megasoft-Teams (1200 × 240, eine Zeile Text neben dem Logo).
Liefere 3 Varianten (max. 60 Zeichen), jede mit einem Ton-Etikett in 1 bis 3 Wörtern (z. B. "sachlich", "mit Augenzwinkern", "sachlich, mit Nutzen"). Bei Preisen, Rabatten oder Gewinnen alle Varianten sachlich. Dazu kicker (Dachzeile, max. 4 Wörter) und chips (3 bis 5 Stichworte, was verstanden wurde). Keine Empfehlung, welche Variante besser ist.
Antworte nur mit JSON: {"opts":[["Text","Ton"],["Text","Ton"],["Text","Ton"]],"kicker":"","chips":[]}`,
    user: d => `Satz: «${d.text}»`,
    check: o => ({ opts: Array.isArray(o.opts) ? o.opts.slice(0, 3).map(x => [s(x[0], 64), s(x[1], 30)]).filter(x => x[0]) : [], kicker: s(o.kicker, 40), chips: arr(o.chips, 5, 40) })
  },
  deck: {
    model: MODEL, max: 1500,
    sys: `${MARKE}

Aufgabe: Eine Folie einer megasoft-Präsentation wird nach einer Anweisung geändert. Layout und Gestaltung bleiben fest, du änderst nur Texte.
Du bekommst die Folie als JSON (l = Dachzeile, h = Überschrift, s = Unterzeile, items = Punkte [Titel, Text]). Gib nur die Felder zurück, die sich ändern. items nur mit derselben Anzahl wie vorher. Eine Aussage pro Folie, kurze Sätze.
Dazu answer: ein Satz, was du geändert hast, in der Wir-Form ohne «ich» (z. B. "Die Überschrift ist jetzt eine Frage.").
Wenn die Anweisung nichts mit Text zu tun hat oder nicht umsetzbar ist, ändere nichts und erkläre es in answer.
Antworte nur mit JSON: {"l":"","h":"","s":"","items":[["",""]],"answer":""} (Felder ohne Änderung weglassen).`,
    user: d => `Folie: ${JSON.stringify(d.slide).slice(0, 2500)}\nAnweisung: «${d.text}»`,
    check: (o, d) => { const n = (d.slide && Array.isArray(d.slide.items)) ? d.slide.items.length : 0; const out = { answer: s(o.answer, 200) || 'Die Folie ist angepasst.' };
      for (const k of ['l','h','s']) if (typeof o[k] === 'string' && o[k].trim()) out[k] = s(o[k], k === 'h' ? 110 : 160);
      const it = pairs(o.items); if (it.length === n && n) out.items = it.map(x => [s(x[0], 70), s(x[1], 160)]);
      return out; }
  },
  flyer: {
    model: MODEL, max: 3000,
    sys: `${MARKE}

Aufgabe: Ein einseitiger megasoft-Flyer (A4) aus einem Satz. Die Gestaltung ist eine feste Vorlage, du füllst nur die Texte.
Felder:
- label: Name des Flyers, max. 40 Zeichen (z. B. "Flyer Weihnachten")
- file: Dateiname ohne Endung, nur Buchstaben, Ziffern, Bindestrich und Unterstrich
- chips: 3 bis 5 Stichworte, was verstanden wurde
- head: { l: Dachzeile max. 40 Zeichen, h: Überschrift max. 60 Zeichen, s: Unterzeile max. 160 Zeichen }
- points: { l: Zwischentitel max. 30 Zeichen, p: 3 oder 6 Punkte [Titel max. 24 Zeichen, Text max. 80 Zeichen] }
- list: { l: Zwischentitel max. 40 Zeichen, p: 3 bis 5 kurze Punkte, max. 50 Zeichen } oder null
- fact: { big: eine echte Zahl oder Datum aus Eingabe oder Matrix, max. 10 Zeichen, t: Satz dazu max. 150 Zeichen } oder null, wenn es keine echte Zahl gibt
- small: Kleingedrucktes, nur bei Preisen, Rabatten oder Gewinnen, sonst null
- cta: { h: Handlung max. 30 Zeichen }
- link: eine dieser Adressen: ${LINKS.join(', ')}. Keine anderen.
Antworte nur mit JSON mit genau diesen Feldern.`,
    user: d => `Satz: «${d.text}»`,
    check: flyerCheck
  },
  flyer_edit: {
    model: MODEL, max: 3000,
    sys: `${MARKE}

Aufgabe: Ein bestehender megasoft-Flyer wird nach einer Anweisung geändert. Die Gestaltung bleibt fest, du änderst nur Texte.
Du bekommst den Flyer als JSON im selben Format, das du zurückgibst: label, file, chips, head {l,h,s}, points {l,p}, list {l,p} oder null, fact {big,t} oder null, small oder null, cta {h}, link.
Ändere nur, was die Anweisung verlangt, alles andere bleibt wörtlich gleich. Gleiche Längenregeln: Überschrift max. 60 Zeichen, Punkte 3 oder 6, keine erfundenen Zahlen, link nur aus: ${LINKS.join(', ')}.
Dazu answer: ein Satz, was sich geändert hat, ohne «ich» (z. B. "Die Überschrift ist jetzt kürzer.").
Antworte nur mit JSON: der vollständige Flyer plus "answer".`,
    user: d => `Flyer: ${JSON.stringify(d.flyer || {}).slice(0, 4000)}\nAnweisung: «${d.text}»`,
    check: o => { const f = flyerCheck(o); return f ? Object.assign(f, { answer: s(o.answer, 200) || 'Der Flyer ist angepasst.' }) : null; }
  },
  campaign: {
    model: MODEL, max: 3000,
    sys: `${MARKE}

Aufgabe: Eine Landingpage auf megasoft.de für einen Anlass (Aktion, Partnerschaft, Event, Produkt) aus einem Satz. Die Gestaltung ist fest, du füllst nur Texte.
Felder:
- title: Name des Anlasses, max. 40 Zeichen (z. B. "Veeam · Frühjahrs-Aktion")
- label: Dachzeile über der Überschrift, max. 36 Zeichen (z. B. "Hersteller-Aktion")
- chips: 4 bis 6 Stichworte, was verstanden wurde (Art, Hersteller oder Thema, Angebot, Frist, Zielgruppe)
- leads: genau 3 Überschriften als ["Überschrift max. 60 Zeichen","was sie betont, max. 60 Zeichen"]
- sub: Satz unter der Überschrift, max. 160 Zeichen
- nlab: Zwischentitel für die drei Punkte, max. 30 Zeichen (z. B. "Was Sie davon haben" oder "Die Agenda")
- nutzen: genau 3 Punkte als ["Titel max. 24 Zeichen","Text max. 110 Zeichen"]
- offer: nur wenn im Satz ein Rabatt oder Preis steht: {"big":"15 %","t":"auf Veeam Backup","d":"Bedingungen in einem Satz, max. 140 Zeichen"}, sonst null
- end: Frist, wenn im Satz genannt, z. B. "bis 31. Januar", sonst ""
- goal: eins von "angebot","termin","rueckruf","anmelden" (anmelden nur bei Events)
- slug: Adresse unter megasoft.de/magazin/, nur Kleinbuchstaben, Ziffern und Bindestriche, max. 50 Zeichen
- sig: Satz für das Signatur-Banner, max. 70 Zeichen
- nl: {"kick": Dachzeile max. 30 Zeichen, "text": max. 160 Zeichen, "short": max. 80 Zeichen, "cta": max. 20 Zeichen}
Keine erfundenen Zahlen, Daten oder Rabatte: nur was im Satz oder in der Matrix steht.
Antworte nur mit JSON mit genau diesen Feldern.`,
    user: d => `Satz: «${d.text}»`,
    check: campaignCheck
  },
  campaign_edit: {
    model: MODEL, max: 3000,
    sys: `${MARKE}

Aufgabe: Eine bestehende megasoft-Landingpage wird nach einer Anweisung geändert. Die Gestaltung bleibt fest, du änderst nur Texte.
Du bekommst die Seite als JSON: lead (die Überschrift), label, sub, nlab, nutzen, offer, end.
Ändere nur, was die Anweisung verlangt, alles andere bleibt wörtlich gleich. Gleiche Längen: lead max. 60 Zeichen, sub max. 160, nutzen genau 3 Punkte ["Titel max. 24","Text max. 110"]. Keine erfundenen Zahlen.
Dazu answer: ein Satz, was sich geändert hat, ohne «ich» (z. B. "Die Überschrift ist jetzt eine Frage.").
Antworte nur mit JSON: {"lead":"","label":"","sub":"","nlab":"","nutzen":[],"offer":null,"end":"","answer":""}`,
    user: d => `Seite: ${JSON.stringify(d.page || {}).slice(0, 3000)}\nAnweisung: «${d.text}»`,
    check: o => { const n = pairs(o.nutzen).slice(0, 3).map(x => [s(x[0], 28), s(x[1], 130)]); if (!s(o.lead, 80)) return null;
      return { lead: s(o.lead, 80), label: s(o.label, 40), sub: s(o.sub, 180), nlab: s(o.nlab, 34), nutzen: n.length === 3 ? n : null, offer: offerOf(o.offer), end: s(o.end, 30), answer: s(o.answer, 200) || 'Die Seite ist angepasst.' }; }
  },
  deck_new: {
    model: MODEL, max: 3000,
    sys: `${MARKE}

Aufgabe: Eine megasoft-Präsentation (16:9, Master-Folien) aus einem Satz. Die Gestaltung ist fest, du füllst nur Texte.
Felder:
- title: Name der Präsentation, max. 40 Zeichen
- sub: Anlass in einer Zeile, max. 50 Zeichen
- file: Dateiname ohne Endung, nur Buchstaben, Ziffern, Bindestrich und Unterstrich
- chips: 3 bis 6 Stichworte, was verstanden wurde (Anlass, Thema, Publikum, Dauer, Folienzahl)
- slides: 5 bis 7 Folien in dieser Form:
  { "type":"title", "l": Dachzeile, "h": Titel max. 60 Zeichen, "s": Unterzeile max. 90 Zeichen, "n": Sprechernotiz }
  { "type":"agenda", "name":"Agenda", "l":"Agenda", "h": Überschrift, "p": [3 bis 5 kurze Punkte], "n": Notiz }  (optional, nur ab 6 Folien)
  { "type":"points", "name": Kurzname max. 18 Zeichen, "l": Dachzeile, "h": Überschrift max. 60 Zeichen, "p": [[Titel max. 24 Zeichen, Text max. 80 Zeichen], ... genau 3], "n": Notiz }  (2 bis 4 solche Folien)
  { "type":"contact", "name":"Nächster Schritt", "l": Dachzeile, "s": ein Satz zum nächsten Schritt, "n": Notiz }  (immer die letzte)
Eine Aussage pro Folie. Keine erfundenen Zahlen. Notizen: ein Satz, was man dazu sagt.
Antworte nur mit JSON: {"title":"","sub":"","file":"","chips":[],"slides":[]}`,
    user: d => `Satz: «${d.text}»`,
    check: o => { const sl = Array.isArray(o.slides) ? o.slides : [], out = [];
      sl.forEach((x, i) => { if (!x || typeof x !== 'object') return;
        if (x.type === 'title') out.push({ type:'title', name:'Titel', l: s(x.l, 50), h: s(x.h, 70), s: s(x.s, 110), n: s(x.n, 200) });
        else if (x.type === 'agenda') { const p = arr(x.p, 5, 60); if (p.length >= 3) out.push({ type:'agenda', name:'Agenda', l:'Agenda', h: s(x.h, 60) || 'Worum es heute geht', p, n: s(x.n, 200) }); }
        else if (x.type === 'points') { const p = pairs(x.p).slice(0, 3).map(y => [s(y[0], 30), s(y[1], 100)]); if (p.length === 3) out.push({ type:'points', name: s(x.name, 22) || 'Folie', l: s(x.l, 40), h: s(x.h, 70), p, n: s(x.n, 200) }); }
        else if (x.type === 'contact') out.push({ type:'contact', name:'Nächster Schritt', l: s(x.l, 40) || 'Nächster Schritt', s: s(x.s, 110), n: s(x.n, 200) }); });
      const t = out.filter(x => x.type === 'title'), c = out.filter(x => x.type === 'contact'), mid = out.filter(x => x.type === 'agenda' || x.type === 'points');
      if (!t.length || !c.length || mid.filter(x => x.type === 'points').length < 2) return null;
      return { title: s(o.title, 50) || t[0].h, sub: s(o.sub, 60), file: (s(o.file, 60) || 'Praesentation').replace(/[^\w-]/g, '_'), chips: arr(o.chips, 6, 40), slides: [t[0]].concat(mid.slice(0, 5), [c[c.length - 1]]) }; }
  }
};

function offerOf(x){ return x && typeof x === 'object' && s(x.big, 10) ? { big: s(x.big, 10), t: s(x.t, 50), d: s(x.d, 160) } : null; }
function campaignCheck(o){ const leads = pairs(o.leads).slice(0, 3).map(x => [s(x[0], 80), s(x[1], 80)]), n = pairs(o.nutzen).slice(0, 3).map(x => [s(x[0], 28), s(x[1], 130)]);
  if (leads.length < 1 || n.length < 3 || !s(o.title, 50)) return null; while (leads.length < 3) leads.push(leads[0]);
  const nl = o.nl && typeof o.nl === 'object' ? o.nl : {}, goal = ['angebot','termin','rueckruf','anmelden'].includes(o.goal) ? o.goal : 'termin';
  return { title: s(o.title, 50), label: s(o.label, 40) || 'Anlass', chips: arr(o.chips, 6, 40), leads, sub: s(o.sub, 180), nlab: s(o.nlab, 34) || 'Was Sie davon haben', nutzen: n, offer: offerOf(o.offer), end: s(o.end, 30), goal,
    slug: (s(o.slug, 60) || 'anlass').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''), sig: s(o.sig, 80), nl: { kick: s(nl.kick, 34), text: s(nl.text, 180), short: s(nl.short, 90), cta: s(nl.cta, 24) || 'Mehr erfahren' } }; }
function pair(x){ if (Array.isArray(x)) return x; if (x && typeof x === 'object'){ const v = Object.values(x).filter(y => typeof y === 'string'); return [x.t || x.title || x.titel || v[0] || '', x.p || x.d || x.text || x.desc || v[1] || '']; } return typeof x === 'string' ? [x, ''] : null; }
function pairs(a){ return Array.isArray(a) ? a.map(pair).filter(x => x && x[0]) : []; }
function s(v, n){ return typeof v === 'string' ? v.replace(/(\d\.?)\s*[–—]\s*(\d)/g, '$1 bis $2').replace(/\s+[–—]\s+/g, ': ').replace(/\s+/g, ' ').trim().slice(0, n) : ''; }
function arr(v, n, m){ return Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()).slice(0, n).map(x => s(x, m)) : []; }

const hits = new Map();
function limited(ip){ const now = Date.now(), w = 60000, list = (hits.get(ip) || []).filter(t => now - t < w); list.push(now); hits.set(ip, list); return list.length > 20; }

const FORMAT = '\n\nFormat: ein einziges kompaktes JSON-Objekt in einer Zeile, ohne Einrückung, ohne Codeblock, ohne Text davor oder danach. Listen von Punkten immer als Arrays ["Titel","Text"].';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false });
  const key = env('ANTHROPIC_API_KEY');
  if (!key) return json(503, { ok: false, error: 'no_key' });

  const self = new URL(req.url).host, origin = req.headers.get('origin');
  if (origin){ let oh = ''; try { oh = new URL(origin).host; } catch {} if (oh !== self && !/^localhost(:\d+)?$/.test(oh)) return json(403, { ok: false }); }

  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'x';
  if (limited(ip)) return json(429, { ok: false });

  let body; try { body = await req.json(); } catch { return json(400, { ok: false }); }
  const T = TASKS[body && body.task], d = (body && body.data) || {};
  if (!T || typeof d.text !== 'string' || !d.text.trim() || d.text.length > 600) return json(400, { ok: false });

  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), T.max > 2500 ? 30000 : 15000);
  try {
    const ask = extra => fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify(Object.assign({ model: T.model, max_tokens: T.max, system: T.sys + FORMAT, messages: [{ role: 'user', content: T.user(d) }] }, extra))
    });
    let r = await ask({ thinking: { type: 'disabled' } });
    if (r.status === 400) r = await ask({ max_tokens: T.max * 2 });
    if (!r.ok) return json(502, { ok: false, error: 'upstream_' + r.status });
    const res = await r.json(), txt = (res.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const m = txt.match(/\{[\s\S]*\}/); if (!m) return json(502, { ok: false, error: 'no_json', stop: res.stop_reason, types: (res.content || []).map(c => c.type), head: txt.slice(0, 200) });
    let o; try { o = JSON.parse(m[0]); } catch { return json(502, { ok: false, error: 'bad_json', stop: res.stop_reason, tail: txt.slice(-160) }); }
    const out = T.check(o, d); if (!out) return json(502, { ok: false, error: 'incomplete' });
    return json(200, { ok: true, out });
  } catch (e) {
    return json(504, { ok: false, error: 'timeout' });
  } finally { clearTimeout(tm); }
};

export const config = { path: '/api/eadem' };
