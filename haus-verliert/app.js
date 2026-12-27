{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => Math.round(n).toLocaleString('de-DE') + '\u00a0€';
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return day(d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const LEN = 15 * 60e3, KEY = 'haus-v1';
const blank = () => ({bets: [], days: {}, msgs: [], trust: {name: '', tel: '', check: true, urge: true, money: false}, run: null});
const demo = () => ({...blank(), demo: true, bets: [50, 100, 20, 200, 50].map((a, i) => ({id: 'b' + i, a, t: Date.now() - (i + 1) * 2 * 864e5})), days: Object.fromEntries([1,2,3,4,5,6,7,8,9,10,11,12].map(n => [ago(n), n === 9 ? 'slip' : 'ok'])),
  msgs: [{id: 'm1', who: 'ich', t: Date.now() - 9 * 864e5, text: 'Es ist halb drei. Die 200 € waren für den Klassenausflug. Du hast gedacht, du holst es zurück. Hast du nicht. Leg das Handy weg und ruf Lena an. Morgen früh bist du froh.'}, {id: 'm2', who: 'du', t: Date.now() - 8 * 864e5, text: 'Ich bin nicht sauer, wenn du anrufst. Auch nachts. Ruf einfach an.'}], trust: {name: 'Lena', tel: '', check: true, urge: true, money: false}});
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
S = S && Array.isArray(S.bets) ? {...blank(), ...S} : demo();
const save = () => { if (S.demo) return true; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { toast('Das konnte nicht gespeichert werden. Der Speicher ist voll oder gesperrt.'); return false; } };
let tt; function toast(m, undo) { const t = $('toast'), b = t.lastElementChild; ($('dlg').open ? $('dlg') : document.body).append(t); t.firstElementChild.textContent = m; b.hidden = !undo; b.onclick = () => { undo(); t.hidden = true; }; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, undo ? 8000 : 5000); }

/* ---------- Das Haus: gerendertes 3D-Modell, eine feste Stufe pro nicht abgegebener Wette ---------- */
const LAST = 14, pic = n => `casino/${String(Math.min(LAST, n)).padStart(2, '0')}.webp`;
const alt = n => !n ? 'Ein prächtiges Casino, noch unbeschädigt' : n < 7 ? `Das Casino, ${Math.min(6, n)} von 6 Buchstaben sind heruntergefallen` : n < LAST ? 'Das Casino, stark beschädigt' : 'Das Casino liegt in Trümmern';
const house = (n, from) => `${from != null && Math.min(from, LAST) !== Math.min(n, LAST) ? `<img class="alt" src="${pic(from)}" alt="">` : ''}<img${from != null ? ' class="neu"' : ''} src="${pic(n)}" alt="${alt(n)}" width="1040" height="936">`;

/* ---------- Inhalte ---------- */
const TRICKS = [['Die Gratiswette', 'Ein Geschenk ist sie nicht. Oft hängen Bedingungen daran: erst einzahlen, dann mehrfach umsetzen. Sie soll dich an den Tisch holen.'], ['Fast gewonnen', 'Ein knapp verpasster Gewinn fühlt sich an wie ein Zeichen. Er ist ein ganzer Verlust, der dich weiterspielen lässt.'], ['Die Live-Wette', 'Neue Wette, jede Minute. Je schneller es geht, desto weniger Zeit hast du zum Nachdenken.'], ['„Ich hol es zurück“', 'Der teuerste Satz überhaupt. Die Quote enthält immer den Gewinn des Anbieters. Je länger du spielst, desto sicherer verdient er.']];
const GUIDE = [['Er oder sie hat gespielt', 'Danke, dass du es mir sagst. Was brauchst du heute Abend?', 'Ich wusste es. Du änderst dich nie.'], ['Es geht um Geld', 'Ich helfe dir, einen Plan zu machen. Bargeld gebe ich dir nicht.', 'Hier, zum letzten Mal. Aber dann ist Schluss.'], ['Der Druck ist gerade groß', 'Ich bleib dran. Erzähl mir irgendwas, bis es nachlässt.', 'Reiß dich halt zusammen.'], ['Und du selbst?', 'Du bist nicht schuld und nicht die Polizei. Die Hotline berät auch Angehörige.', 'Alles allein tragen und niemandem etwas sagen.']];
const HELP = [['Hilfe bei Glücksspielsucht', 'Beratungstelefon, auch für Angehörige.', '0800 1372700'], ['Telefonseelsorge', 'Rund um die Uhr, bei jeder Krise.', '0800 1110111'], ['Lebensgefahr', 'Wenn du dir etwas antun willst oder jemand in Gefahr ist.', '112']];
const num = n => esc(String(n).replace(/[^\d+]/g, '')), PH = '<svg class="i" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/></svg>';
const tel = (n, t, c = '') => `<a class="btn ${c}" href="tel:${num(n)}">${PH}${esc(t)}</a>`;
const fold = (t, b) => `<details><summary>${t}</summary><div>${b}</div></details>`;

/* ---------- Ansichten ---------- */
const sum = () => S.bets.reduce((a, b) => a + b.a, 0), tn = () => S.trust.name.trim() || 'deine Vertrauensperson';
let lastN = null, edit = false, who = false; const hasTel = () => S.trust.tel.replace(/\D/g, '').length > 2;
function draw() {
  const h = ['danach', 'zwei', 'hilfe'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'heute';
  for (const v of ['heute', 'danach', 'zwei', 'hilfe']) $('v-' + v).hidden = v !== h;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('demo').hidden = !S.demo; const n = S.bets.length, m = sum(), up = lastN !== null && n > lastN;
  if (n !== lastN) { $('cas').innerHTML = house(n, up ? lastN : null); lastN = n; new Image().src = pic(n + 1); }
  $('fig').textContent = m ? eur(m) : n ? `${n}-mal` : '0\u00a0€'; const left = LAST - n;
  $('lead').textContent = !n ? 'hat das Haus an dir verloren. Das ändern wir.' : `hat das Haus an dir verloren. ${left > 1 ? `Noch ${left} Wetten, dann liegt es in Trümmern.` : left === 1 ? 'Noch eine Wette, dann liegt es in Trümmern.' : 'Es liegt in Trümmern.'}`;
  const free = Object.values(S.days).filter(d => d === 'ok').length, t = S.days[day()];
  $('today').innerHTML = t && !edit ? `<h2>${t === 'ok' ? 'Heute nicht gespielt' : 'Heute gespielt, und du warst ehrlich'}</h2><p class="soft">${t === 'ok' ? 'Stark. Bis morgen.' : 'Morgen ist ein neuer Tag. Alles Erreichte bleibt.'}</p><button class="text" data-a="edit" style="justify-self:start">Eintrag ändern</button>` : '<h2>Hast du heute gespielt?</h2><div class="row"><button class="ink" id="ok" data-a="ok">Nein</button><button id="slip" data-a="lost">Ja</button></div>';
  $('dT').textContent = free === 1 ? '1 Tag ohne Spielen' : `${free} Tage ohne Spielen`;
  const l = [...Array(14)].map((_, i) => S.days[ago(13 - i)] || ''); $('days').innerHTML = l.map(d => `<i class="${d === 'ok' || d === 'slip' ? d : ''}"></i>`).join(''); $('days').setAttribute('aria-label', `Letzte 14 Tage: ${l.filter(d => d === 'ok').length} ohne Spielen, ${l.filter(d => d === 'slip').length} mit`);
  const T = S.trust, name = T.name.trim(), ini = esc((name || '?')[0].toUpperCase());
  $('msgs').innerHTML = S.msgs.length ? S.msgs.map(m => `<article class="card"><div class="who"><span class="ava">${m.who === 'ich' ? 'Ich' : ini}</span><div><h3>${m.who === 'ich' ? 'An mich selbst' : `Von ${esc(name || 'meiner Vertrauensperson')}`}</h3><p class="small soft">${new Date(m.t).toLocaleDateString('de-DE', {day: 'numeric', month: 'long'})}</p></div><button class="text small" data-del="${esc(m.id)}" aria-label="Nachricht löschen">Löschen</button></div>${play(m)}</article>`).join('') : '<div class="card"><h3>Noch keine Nachricht</h3><p>Fang mit einem Satz an: Was soll ich mir sagen, bevor ich wieder spiele?</p></div>';
  $('recDu').textContent = `${name || 'Vertrauensperson'} etwas aufnehmen lassen`;
  if (!$('person').contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') $('person').innerHTML = name && !who ? `<div class="who"><span class="ava">${ini}</span><div><h3>${esc(name)}</h3><p class="soft small">${esc(T.tel) || 'Noch keine Nummer'}</p></div><button class="text small" data-a="who">Ändern</button></div>${hasTel() ? tel(T.tel, `${name} anrufen`, 'ink') : '<button class="ink" data-a="who">Nummer eintragen</button>'}` : `<h3>Wer ist für dich da?</h3><label>Name<input type="text" id="tName" maxlength="40" autocomplete="off" value="${esc(T.name)}"></label><label>Telefon<input type="tel" id="tTel" maxlength="24" autocomplete="off" value="${esc(T.tel)}"></label><button class="ink" data-a="whoOk">Fertig</button>`;
  $('shares').innerHTML = [['check', 'Mein täglicher Eintrag'], ['urge', 'Wenn ich spielen will'], ['money', 'Die Beträge']].map(([k, x]) => `<label class="sw">${x}<input type="checkbox" role="switch" id="s-${k}"${T[k] ? ' checked' : ''}></label>`).join('');
}
const play = m => (/^data:audio\//.test(m.audio || '') ? `<audio controls src="${esc(m.audio)}"></audio>` : '') + (m.text ? `<p class="quote">${esc(m.text)}</p>` : '');

/* ---------- Der rote Knopf ---------- */
let tick = null, rec = null, wake = 0;
const show = (h, c = 'night') => { $('dlg').className = c; $('in').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; };
const shut = () => { clearInterval(tick); wake++; rec?.stop(true); if ($('dlg').open) $('dlg').close(); draw(); };
const X = '<button class="x" data-a="shut">Schließen</button>';
const ask = () => show(`${X}<h1>Gut, dass du hier drückst und nicht dort.</h1><p class="soft">Wie viel wolltest du setzen?</p><div class="amt">${[10, 20, 50, 100, 200, 500].map(a => `<button data-amt="${a}">${a}\u00a0€</button>`).join('')}</div>${fold('Anderer Betrag', '<label for="amt">Betrag in Euro</label><input type="number" id="amt" inputmode="numeric" min="1" max="1000000"><button class="ink" data-a="amt">Weiter</button>')}<button class="text" data-a="noamt">Ohne Betrag weiter</button>`);
function begin(a) { S.run = {a, end: Date.now() + LEN}; save(); ride(); }
function ride() {
  const mine = S.msgs.filter(m => m.who === 'ich').sort((a, b) => b.t - a.t)[0], du = S.msgs.filter(m => m.who === 'du').sort((a, b) => b.t - a.t)[0], T = S.trust;
  const R = 2 * Math.PI * 60, first = mine || du, rest = mine && du ? du : null, by = m => m.who === 'ich' ? 'Das wolltest du dir sagen' : `${esc(T.name.trim() || 'Deine Vertrauensperson')} sagt dir`;
  show(`<button class="x" data-a="shut">Verkleinern</button><div class="ring"><svg viewBox="0 0 130 130" aria-hidden="true"><circle cx="65" cy="65" r="60"/><circle id="bar" cx="65" cy="65" r="60" stroke-dasharray="${R}"/></svg><div><span id="clock" role="timer"></span><span class="soft">${S.run.a ? `${eur(S.run.a)} bleiben bei dir` : 'Mehr musst du nicht'}</span></div></div>
  ${first ? `<div class="card"><p class="soft small">${by(first)}</p>${play(first)}</div>` : '<h2 style="text-align:center">15 Minuten. Mehr musst du jetzt nicht schaffen.</h2>'}
  <div class="stack">${hasTel() ? tel(T.tel, `${T.name.trim() || 'Vertrauensperson'} anrufen`, 'ink') : ''}${tel('0800 1372700', 'Beratung anrufen, kostenlos', hasTel() ? '' : 'ink')}</div>
  <div>${rest ? fold(by(rest), play(rest)) : ''}${fold('Was jetzt hilft', '<p>Leg das Handy in einen anderen Raum. Geh raus, dusch dich, spül ab. Gib jemandem deine Karte.</p>')}</div>
  <div class="row"><button class="red" data-a="won">Nicht gespielt</button><button data-a="lost">Doch gespielt</button></div>`);
  clearInterval(tick); const f = () => { if (!$('clock') || !S.run) return clearInterval(tick); const r = Math.max(0, S.run.end - Date.now()), s = Math.ceil(r / 1000); $('clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('bar').style.strokeDashoffset = R * (1 - Math.min(1, r / LEN)); if (!r) { clearInterval(tick); over(); } }; f(); tick = setInterval(f, 500);
}
const over = () => show(`${X}<h1>15 Minuten geschafft.</h1><p class="soft">Wie ist der Druck jetzt?</p><div class="stack"><button class="red" data-a="won">Kleiner geworden</button><button data-a="again">Noch da, weitere 15 Minuten</button><button class="text" data-a="lost">Ich habe gespielt</button></div>`);
function won() { const a = S.run?.a || 0, n = S.bets.length; S.bets.push({id: uid(), a, t: Date.now()}); S.run = null; save(); clearInterval(tick);
  show(`${X}<h1>${a ? `Das Haus verliert ${eur(a)}.` : 'Das Haus verliert.'}</h1><div class="cas">${house(n + 1, n)}</div><p>${a ? `Schieb die ${eur(a)} jetzt auf ein Konto, an das du nicht sofort rankommst.` : 'Der Druck kommt vielleicht wieder. Jetzt weißt du, dass er auch wieder geht.'}</p><button class="ink" data-a="shut">Weiter</button>`, 'day'); lastN = n + 1; $('cas').innerHTML = house(n + 1); }
function lost() { S.run = null; edit = false; S.days[day()] = 'slip'; save(); clearInterval(tick);
  show(`${X}<h1>Danke, dass du ehrlich bist.</h1><p>Gelöscht wird nichts. Was du dem Haus abgenommen hast, bleibt. Versuch jetzt nicht, es zurückzuholen. Genau darauf wartet es.</p><button class="red" data-rec="ich">Diesen Moment für später festhalten</button><div class="card"><h2>Ist es gerade richtig dunkel?</h2><p>Wenn du daran denkst, dir etwas anzutun, bleib nicht allein damit. Ruf an, Tag und Nacht.</p>${tel('0800 1110111', 'Telefonseelsorge anrufen', 'ink')}${tel('112', 'Akute Gefahr: 112')}</div>`); }

/* ---------- Aufnehmen ---------- */
let draft = null;
function record(who) { clearInterval(tick); draft = {who, audio: '', text: ''}; const mic = !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;
  show(`${X}<h1>${who === 'ich' ? 'Sag es dir selbst.' : 'Sag, dass du da bist.'}</h1><p>${who === 'ich' ? 'Was ist passiert? Was hat es dich gekostet? Was sollst du stattdessen tun? Sei ehrlich, aber red mit dir wie mit einem Freund.' : 'Gib jetzt deiner Vertrauensperson das Handy. Ein Satz reicht. Keine Vorwürfe, die wirken bei Druck nicht.'}</p>${mic ? '<div class="card"><button class="red" data-a="mic" id="mic">Aufnahme starten</button><p class="soft small" id="micS" style="text-align:center">Bis zu 45 Sekunden</p><div id="heard"></div></div>' : ''}<label>${mic ? 'Oder schreiben' : 'Deine Nachricht'}<textarea id="mt" maxlength="1200"></textarea></label><button class="ink" data-a="keep">Speichern</button>`); }
async function mic() { if (rec) return rec.stop(); const my = ++wake; let st; $('mic').disabled = true;
  try { st = await navigator.mediaDevices.getUserMedia({audio: true}); } catch { if ($('mic')) { $('mic').hidden = true; $('micS').textContent = 'Das Mikrofon ist hier nicht verfügbar oder nicht erlaubt. Schreib deine Nachricht einfach auf.'; } return; }
  if (my !== wake || !$('mic')) return st.getTracks().forEach(t => t.stop());
  const r = new MediaRecorder(st, {audioBitsPerSecond: 32000}), parts = [], t0 = Date.now(); let drop = false;
  const iv = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); if ($('micS')) $('micS').textContent = `Aufnahme läuft, ${s} von 45 Sekunden`; if (s >= 45) rec?.stop(); }, 250);
  rec = {stop(d) { drop = !!d; clearInterval(iv); rec = null; if (r.state !== 'inactive') r.stop(); st.getTracks().forEach(t => t.stop()); }};
  r.ondataavailable = e => parts.push(e.data); r.onstop = () => { if (drop || !$('mic')) return; const f = new FileReader(); f.onload = () => { if (!draft || !$('mic')) return; draft.audio = String(f.result); $('heard').innerHTML = play({audio: draft.audio}); $('mic').textContent = 'Neu aufnehmen'; $('micS').textContent = 'Hör rein und speichere sie.'; }; f.readAsDataURL(new Blob(parts, {type: (r.mimeType || 'audio/webm').split(';')[0]})); };
  r.start(); $('mic').disabled = false; $('mic').textContent = 'Aufnahme beenden'; }
function keepMsg() { if (rec) return toast('Beende zuerst die Aufnahme.'); const text = $('mt').value.trim(); if (!text && !draft.audio) return toast('Nimm etwas auf oder schreib einen Satz.');
  S.msgs.unshift({id: uid(), t: Date.now(), who: draft.who, audio: draft.audio, text}); if (!save()) { S.msgs.shift(); return; } draft = null; shut(); location.hash = 'danach'; toast('Gespeichert. Beim nächsten Druck ist sie da.'); }

/* ---------- Teilen ---------- */
async function share() { await document.fonts?.ready; const c = Object.assign(document.createElement('canvas'), {width: 1080, height: 1920}), x = c.getContext('2d'); x.fillStyle = '#ffd02e'; x.fillRect(0, 0, 1080, 1920);
  const T = (t, y, s, f = '#171211') => { x.fillStyle = f; do { x.font = `800 ${s}px Archivo, sans-serif`; s -= 4; } while (x.measureText(t).width > 940 && s > 20); x.fillText(t, 70, y); };
  T('Das Haus gewinnt immer?', 230, 80); T('Nicht bei mir.', 340, 110, '#a80f18'); const n = S.bets.length, m = sum(); T(m ? eur(m) : `${n}-mal`, 600, 230); T(m ? 'habe ich nicht verspielt.' : 'nicht gespielt.', 700, 72);
  const im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = pic(n); }); if (im.width) x.drawImage(im, -40, 690, 1160, 1044); x.fillStyle = '#1a1412'; x.fillRect(0, 1700, 1080, 220); T('Das Haus verliert', 1800, 70, '#fff'); T(`${S.demo ? 'Beispiel. ' : ''}Hilfe, kostenlos und anonym: 0800 1372700`, 1864, 38, '#ffd02e');
  show(`${X}<img id="shareImg" alt="Bild zum Teilen mit dem Betrag, den du nicht verspielt hast"><p class="soft small">Auf dem Handy: Bild lange drücken und sichern. Teil es nur, wenn andere davon wissen dürfen.</p><button class="red" id="sv" hidden>Bild speichern</button>`); $('shareImg').src = c.toDataURL('image/jpeg', .92);
  const d = await window.claude?.use('downloads').catch(() => null); if (d && $('sv')) { $('sv').hidden = false; $('sv').onclick = async () => { try { await d.save({filename: 'das-haus-verliert.png', data: await new Promise(r => c.toBlob(r, 'image/png'))}); } catch {} }; } }

/* ---------- Bedienung ---------- */
$('tricks').innerHTML = TRICKS.map(([a, b]) => fold(a, `<p>${b}</p>`)).join('');
$('guide').innerHTML = GUIDE.map(([a, b, c]) => fold(a, `<p><b>Hilft:</b> ${b}</p><p class="soft"><b>Hilft nicht:</b> ${c}</p>`)).join('');
$('help').innerHTML = HELP.map(([a, b, c]) => `<a class="call" href="tel:${num(c)}">${PH}<div><b>${a}</b><span class="soft small">${b}</span></div><span class="num">${c}</span></a>`).join('') + fold('Dich bei allen Anbietern sperren lassen', '<p>Mit der OASIS-Sperre dürfen dich angeschlossene Anbieter in Deutschland nicht mehr spielen lassen. Das ist einer der stärksten Schritte. Illegale Anbieter halten sich nicht daran.</p><p><a href="https://rp-darmstadt.hessen.de/spieler-faqs" target="_blank" rel="noopener">Infos zur Sperre</a></p>');
const A = {shut, edit() { edit = true; draw(); }, who() { who = true; draw(); $('tName').focus(); }, whoOk() { who = false; document.activeElement.blur(); draw(); if (!S.trust.name.trim()) toast('Trag einen Namen ein, dann geht es weiter.'); }, ok() { const k = day(), old = S.days[k]; edit = false; S.days[k] = 'ok'; save(); draw(); toast('Eingetragen. Kein Geschäft fürs Haus.', () => { if (old) S.days[k] = old; else delete S.days[k]; save(); draw(); }); }, amt() { const v = Math.round(parseFloat($('amt').value)); if (!(v > 0 && v <= 1e6)) return toast('Trag einen Betrag ein oder geh ohne Betrag weiter.'); begin(v); }, noamt: () => begin(0), won, lost, again: () => begin(S.run?.a || 0), mic, keep: keepMsg};
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a) A[d.a](); else if (d.amt) begin(+d.amt); else if (d.rec) record(d.rec); else if (d.del) { const i = S.msgs.findIndex(m => m.id === d.del), m = S.msgs[i]; if (i < 0) return; S.msgs.splice(i, 1); save(); draw(); toast('Nachricht gelöscht', () => { S.msgs.splice(i, 0, m); save(); draw(); }); } });
$('urge').onclick = () => S.run ? (S.run.end > Date.now() ? ride() : over()) : ask(); $('share').onclick = share;
$('own').onclick = () => { S = blank(); lastN = null; save(); draw(); scrollTo(0, 0); toast('Los geht’s. Alles ist jetzt leer und gehört dir.'); };
$('wipe').onclick = () => { const o = S; S = blank(); lastN = null; save(); draw(); toast('Alles gelöscht', () => { S = o; save(); draw(); }); };
$('person').oninput = e => { S.trust[e.target.id === 'tName' ? 'name' : 'tel'] = e.target.value; who = true; save(); };
$('shares').onchange = e => { S.trust[e.target.id.slice(2)] = e.target.checked; save(); };
$('dlg').addEventListener('cancel', e => { e.preventDefault(); shut(); }); addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({s: S.demo ? S : null, t: $('mt') ? {who: draft?.who, text: $('mt').value, audio: draft?.audio} : null}));
const start = d => { if (d?.s && S.demo) S = d.s; draw(); if (d?.t?.who) { record(d.t.who); $('mt').value = d.t.text || ''; if (d.t.audio) { draft.audio = d.t.audio; if ($('heard')) $('heard').innerHTML = play(draft); } } else if (S.run) S.run.end > Date.now() ? ride() : over(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
}
