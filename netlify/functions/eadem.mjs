// Eadem Klick-Dummy: Claude für frei getippte Eingaben.
// Der API-Schlüssel liegt nur in Netlify (Umgebungsvariable ANTHROPIC_API_KEY), nie im Code.
// Die Seite schickt nur eine Aufgabe und Daten. Die Anweisungen an Claude stehen hier,
// damit die Funktion nicht als offener Zugang zu Claude benutzt werden kann.

const MODEL = process.env.EADEM_MODEL || 'claude-sonnet-5-5';
const FAST = process.env.EADEM_MODEL_FAST || 'claude-haiku-5-5';

const MARKE = `Du schreibst für megasoft IT GmbH & Co. KG aus Monheim am Rhein. Grundlage ist die Marken-Matrix von megasoft.
WER: Lotse durch den Software-Markt: Lizenzbeschaffung, Lizenzmanagement, IT-Sicherheit und IT-Service für grosse und mittelständische Unternehmen im DACH-Raum.
CLAIMS: «Your IT Procurement Partner!» · «Software. Solutions. Service.» · #wirlebensoftware
ZAHLEN (nur diese verwenden): über 35 Jahre · mehr als 6.000 Kunden · über 900 Hersteller · TISAX®-zertifiziert.
STIMME: Partner auf Augenhöhe: ruhig, verlässlich, langfristig. Ein Augenzwinkern ist erlaubt, sonst sachlich. Kurze Sätze, erst der Nutzen, dann die Technik.
ANREDE: immer «Sie». Englisch nur in festen Claims. Deutsche Rechtschreibung mit ß.
ZIELGRUPPEN: IT-Leitung, Einkauf, Geschäftsführung und CISOs, Mittelstand ohne eigenes Security-Team, Bestandskunden mit Rahmenvertrag.
MENSCHEN: Rudi Plonka, IT-Security-Experte, Gesicht für Webinare und Termine. Vertrieb: vertrieb@megasoft.de, +49 2173 265 06 0.
PARTNER: Microsoft Silver Partner, TeamViewer Gold Partner, Paessler Certified Gold Partner, CodeTwo Platinum Reseller, Veeam ProPartner Silver Reseller, NinjaOne, Docusign, i-doit, macmon, One Identity.
AKTUELL: Webinar One Identity Safeguard, Do. 10. Dezember 2026, 13 bis 14 Uhr in Microsoft Teams, kostenlos. macmon NAC: 10 % für Neukunden bei Bestellung bis 17. Dezember. IT Health Check: Gewinnspiel um 1.000 € Zuschuss bis 31. Januar 2027. Identity Security Workshop: 60 Minuten live in Teams, Termin folgt. Active Roles: Aufzeichnung als Video on Demand.
TABU: Nie «billig» oder «revolutionär». Keine Superlative. Keine erfundenen Zahlen, Preise, Daten, Personen oder Kundenzitate. Was nicht in der Eingabe oder hier steht, wird nicht behauptet. Preise nur mit Enddatum.`;

const TASKS = {
  route: {
    model: FAST, max: 120,
    sys: `Ordne eine Anfrage einem Kanal zu. Kanäle: social (Post für LinkedIn/Instagram), newsletter (Punkt für den Newsletter), campaign (Anlass mit eigener Seite und mehreren Stücken), signature (Banner unter E-Mails), deck (Präsentation), flyer (Flyer, Datenblatt, PDF), motion (Video, Erklärvideo, Teaser), website (Seite oder Beitrag auf megasoft.de). Wenn es wirklich unklar ist: null.
Antworte nur mit JSON: {"channel":"social"|...|null}`,
    user: d => `Anfrage: «${d.text}»`,
    check: o => ({ channel: ['social','newsletter','campaign','signature','deck','flyer','motion','website'].includes(o.channel) ? o.channel : null })
  },
  nl: {
    model: MODEL, max: 500,
    sys: `${MARKE}

Aufgabe: Aus einer kurzen Notiz wird ein Abschnitt für den megasoft-Newsletter.
Felder: kick (Dachzeile, max. 4 Wörter), title (Überschrift, max. 60 Zeichen), text (2 Sätze, max. 230 Zeichen), short (1 Satz, max. 110 Zeichen), cta (Knopftext, max. 3 Wörter, oder "" wenn es keine Handlung gibt), chips (3 bis 5 Stichworte, was verstanden wurde).
Nur Fakten aus der Notiz und aus der Matrix. Fehlt etwas (z. B. Datum), nicht erfinden, sondern weglassen.
Antworte nur mit JSON: {"kick":"","title":"","text":"","short":"","cta":"","chips":[]}`,
    user: d => `Notiz: «${d.text}»`,
    check: o => ({ kick: s(o.kick, 40), title: s(o.title, 70), text: s(o.text, 260), short: s(o.short, 130), cta: s(o.cta, 30), chips: arr(o.chips, 5, 40) })
  },
  social: {
    model: MODEL, max: 900,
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
      hooks: Array.isArray(o.hooks) && o.hooks.length === 3 ? o.hooks.map(h => arr(h, 3, 80)) : null, cap: arr(o.cap, 3, 220) })
  },
  sig: {
    model: MODEL, max: 400,
    sys: `${MARKE}

Aufgabe: Text für das Banner unter allen E-Mails des megasoft-Teams (1200 × 240, eine Zeile Text neben dem Logo).
Liefere 3 Varianten (max. 60 Zeichen), jede mit einem Ton-Etikett in 1 bis 3 Wörtern (z. B. "sachlich", "mit Augenzwinkern", "sachlich, mit Nutzen"). Bei Preisen, Rabatten oder Gewinnen alle Varianten sachlich. Dazu kicker (Dachzeile, max. 4 Wörter) und chips (3 bis 5 Stichworte, was verstanden wurde). Keine Empfehlung, welche Variante besser ist.
Antworte nur mit JSON: {"opts":[["Text","Ton"],["Text","Ton"],["Text","Ton"]],"kicker":"","chips":[]}`,
    user: d => `Satz: «${d.text}»`,
    check: o => ({ opts: Array.isArray(o.opts) ? o.opts.slice(0, 3).map(x => [s(x[0], 64), s(x[1], 30)]).filter(x => x[0]) : [], kicker: s(o.kicker, 40), chips: arr(o.chips, 5, 40) })
  },
  deck: {
    model: MODEL, max: 700,
    sys: `${MARKE}

Aufgabe: Eine Folie einer megasoft-Präsentation wird nach einer Anweisung geändert. Layout und Gestaltung bleiben fest, du änderst nur Texte.
Du bekommst die Folie als JSON (l = Dachzeile, h = Überschrift, s = Unterzeile, items = Punkte [Titel, Text]). Gib nur die Felder zurück, die sich ändern. items nur mit derselben Anzahl wie vorher. Eine Aussage pro Folie, kurze Sätze.
Dazu answer: ein Satz, was du geändert hast, in der Wir-Form ohne «ich» (z. B. "Die Überschrift ist jetzt eine Frage.").
Wenn die Anweisung nichts mit Text zu tun hat oder nicht umsetzbar ist, ändere nichts und erkläre es in answer.
Antworte nur mit JSON: {"l":"","h":"","s":"","items":[["",""]],"answer":""} (Felder ohne Änderung weglassen).`,
    user: d => `Folie: ${JSON.stringify(d.slide).slice(0, 2500)}\nAnweisung: «${d.text}»`,
    check: (o, d) => { const n = (d.slide && Array.isArray(d.slide.items)) ? d.slide.items.length : 0; const out = { answer: s(o.answer, 200) || 'Die Folie ist angepasst.' };
      for (const k of ['l','h','s']) if (typeof o[k] === 'string' && o[k].trim()) out[k] = s(o[k], k === 'h' ? 110 : 160);
      if (Array.isArray(o.items) && o.items.length === n) out.items = o.items.map(x => [s(x[0], 70), s(x[1], 160)]);
      return out; }
  }
};

function s(v, n){ return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : ''; }
function arr(v, n, m){ return Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()).slice(0, n).map(x => s(x, m)) : []; }

const hits = new Map();
function limited(ip){ const now = Date.now(), w = 60000, list = (hits.get(ip) || []).filter(t => now - t < w); list.push(now); hits.set(ip, list); return list.length > 20; }

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json(503, { ok: false, error: 'no_key' });

  const self = new URL(req.url).host, origin = req.headers.get('origin');
  if (origin){ let oh = ''; try { oh = new URL(origin).host; } catch {} if (oh !== self && !/^localhost(:\d+)?$/.test(oh)) return json(403, { ok: false }); }

  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || 'x';
  if (limited(ip)) return json(429, { ok: false });

  let body; try { body = await req.json(); } catch { return json(400, { ok: false }); }
  const T = TASKS[body && body.task], d = (body && body.data) || {};
  if (!T || typeof d.text !== 'string' || !d.text.trim() || d.text.length > 600) return json(400, { ok: false });

  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: T.model, max_tokens: T.max, system: T.sys, messages: [{ role: 'user', content: T.user(d) }] })
    });
    if (!r.ok) return json(502, { ok: false, error: 'upstream_' + r.status });
    const res = await r.json(), txt = (res.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    const m = txt.match(/\{[\s\S]*\}/); if (!m) return json(502, { ok: false, error: 'no_json' });
    let o; try { o = JSON.parse(m[0]); } catch { return json(502, { ok: false, error: 'bad_json' }); }
    return json(200, { ok: true, out: T.check(o, d) });
  } catch (e) {
    return json(504, { ok: false, error: 'timeout' });
  } finally { clearTimeout(tm); }
};
