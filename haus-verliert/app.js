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

/* ---------- Das Haus: jede nicht abgegebene Wette nimmt ihm ein festes Stück ---------- */
function house(n, anim) {
  const w = 'CASINO', gone = Math.min(6, n), dark = Math.max(0, Math.min(6, n - 2)), tilt = Math.min(9, n * .9), rubble = n >= 14, last = k => anim && k === n - 1 ? ' class="new"' : '';
  const letters = [...w].map((c, i) => { const x = 171 + i * 52, down = i >= 6 - gone; const fx = 60 + ((5 - i) * 83) % 470; return down ? `<g${last(5 - i)}><g transform="translate(${fx} ${386 - (i % 2) * 4}) rotate(${[70, -35, 110, 20, -80, 48][i]})"><rect x="-19" y="-22" width="38" height="44" rx="4" fill="#8f0e16"/><text y="13" text-anchor="middle" font-size="36" fill="#f3b9a6">${c}</text></g></g>` : `<rect x="${x - 21}" y="62" width="42" height="50" rx="4" fill="#c9151f"/><rect x="${x - 21}" y="62" width="42" height="6" fill="#ef4a4a"/><text x="${x}" y="101" text-anchor="middle" font-size="40" fill="#fff6dc">${c}</text>`; });
  const win = (i, x) => { const off = i >= 6 - dark; return `<path d="M${x} 262v-54a22 22 0 0 1 44 0v54z" fill="${off ? '#2b2320' : '#ffe58a'}"/><path d="M${x + 22} 187v75M${x} 224h44" stroke="#7c2a22" stroke-width="4"/>${off ? `<path d="m${x + 8} 250 14-26-6-8 18-22" stroke="#fff6dc" stroke-width="2" fill="none" opacity=".7"/>` : ''}`; };
  const cracks = [[2, 'M150 168l22 34-14 22 26 46-10 30'], [4, 'M456 168l-20 40 16 20-30 40 12 34'], [7, 'M300 128l-14 22 18 18-12 24'], [9, 'M120 330l40-20 12 18 34-26']].filter(c => n >= c[0]).map(c => `<path d="${c[1]}" stroke="#4b1512" stroke-width="5" fill="none"/>`).join('');
  const up = `<g transform="rotate(${tilt} 480 384)"><path d="M112 168h376v216H112z" fill="#f4dcc0"/><path d="M400 168h88v216h-88z" fill="#d9b594"/><path d="M96 150h408v24H96z" fill="#a82a22"/><path d="M132 128h336v24H132z" fill="#7c2a22"/><path d="M140 52h320v70H140z" fill="#33201c"/>${letters.filter((_, i) => i < 6 - gone).join('')}
  ${[130, 190, 376, 432].map((x, i) => win([0, 1, 4, 5][i], x)).join('')}<path d="M252 384V232a48 48 0 0 1 96 0v152z" fill="#7c2a22"/><path d="M262 384V236a38 38 0 0 1 76 0v148z" fill="${n > 5 ? '#2b2320' : '#ffb52e'}"/><path d="M300 200v184" stroke="#7c2a22" stroke-width="6"/>${n > 5 ? '<path d="m256 262 90 42M344 262l-90 42" stroke="#b98a5c" stroke-width="13"/>' : ''}<path d="M112 366h376v18H112z" fill="#b98a6a"/>${cracks}</g>`;
  const down = `<path d="M90 392 140 330l54 22 40-50 60 34 50-44 54 46 60-18 62 72z" fill="#d9b594"/><path d="M90 392 140 330l54 22-20 40zM294 336l50-44 54 46-34 54h-60z" fill="#a82a22"/><path d="m234 302 60 34-14 56h-70z" fill="#f4dcc0"/><path d="M150 352h40v26h-40zM420 356h46v24h-46z" fill="#7c2a22"/><path d="M300 392V210" stroke="#33201c" stroke-width="7"/><path d="M303 212h104l-20 26 20 26H303z" fill="#fff"/><text x="312" y="247" font-size="25" fill="#171211">Zu.</text>`;
  return `<svg viewBox="0 0 600 420" role="img" aria-label="${rubble ? 'Das Casino ist nur noch ein Trümmerhaufen' : `Ein Casino, ${gone} von 6 Buchstaben sind abgefallen`}" font-family="Archivo,sans-serif" font-weight="900"><circle cx="498" cy="84" r="58" fill="#fff" opacity=".55"/><path d="M0 384h600v36H0z" fill="#171211"/><ellipse cx="300" cy="386" rx="270" ry="10" fill="#d9a90f"/>${rubble ? down : up}${letters.filter((_, i) => i >= 6 - gone).join('')}</svg>`;
}

/* ---------- Inhalte ---------- */
const TRICKS = [['Die Gratiswette', 'Ein Geschenk ist sie nicht. Oft hängen Bedingungen daran: erst einzahlen, dann mehrfach umsetzen. Sie soll dich an den Tisch holen.'], ['Fast gewonnen', 'Ein knapp verpasster Gewinn fühlt sich an wie ein Zeichen. Er ist ein ganzer Verlust, der dich weiterspielen lässt.'], ['Die Live-Wette', 'Neue Wette, jede Minute. Je schneller es geht, desto weniger Zeit hast du zum Nachdenken.'], ['„Ich hol es zurück“', 'Der teuerste Satz überhaupt. Die Quote enthält immer den Gewinn des Anbieters. Je länger du spielst, desto sicherer verdient er.']];
const GUIDE = [['Er oder sie hat gespielt', 'Danke, dass du es mir sagst. Was brauchst du heute Abend?', 'Ich wusste es. Du änderst dich nie.'], ['Es geht um Geld', 'Ich helfe dir, einen Plan zu machen. Bargeld gebe ich dir nicht.', 'Hier, zum letzten Mal. Aber dann ist Schluss.'], ['Der Druck ist gerade groß', 'Ich bleib dran. Erzähl mir irgendwas, bis es nachlässt.', 'Reiß dich halt zusammen.'], ['Und du selbst?', 'Du bist nicht schuld und nicht die Polizei. Die Hotline berät auch Angehörige.', 'Alles allein tragen und niemandem etwas sagen.']];
const HELP = [['Hilfe bei Glücksspielsucht', 'Beratungstelefon, auch für Angehörige.', '0800 1372700'], ['Telefonseelsorge', 'Rund um die Uhr, bei jeder Krise.', '0800 1110111'], ['Lebensgefahr', 'Wenn du dir etwas antun willst oder jemand in Gefahr ist.', '112']];
const tel = (n, c = 'red') => `<a class="btn ${c}" href="tel:${esc(String(n).replace(/[^\d+]/g, ''))}">${esc(n)}</a>`;

/* ---------- Ansichten ---------- */
const sum = () => S.bets.reduce((a, b) => a + b.a, 0), tn = () => S.trust.name.trim() || 'deine Vertrauensperson';
let lastN = null;
function draw() {
  const h = ['danach', 'zwei', 'hilfe'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'heute';
  for (const v of ['heute', 'danach', 'zwei', 'hilfe']) $('v-' + v).hidden = v !== h;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('demo').hidden = !S.demo; const n = S.bets.length;
  $('house').innerHTML = house(n, lastN !== null && n > lastN); lastN = n;
  $('lost').textContent = !n ? 'Bring das Haus zum Einsturz.' : sum() ? `Das Haus hat ${eur(sum())} an dir verloren.` : `Das Haus hat ${n}-mal an dir verloren.`;
  $('lostS').textContent = !n ? 'Jede Wette, die du nicht abgibst, nimmt ihm ein Stück.' : `${n} ${n === 1 ? 'Wette' : 'Wetten'} nicht abgegeben. ${n < 14 ? `Noch ${14 - n}, dann liegt es in Trümmern.` : 'Es liegt in Trümmern. Sorg dafür, dass es so bleibt.'}`;
  const free = Object.values(S.days).filter(d => d === 'ok').length, t = S.days[day()];
  $('dT').textContent = free === 1 ? '1 Tag ohne Spielen' : `${free} Tage ohne Spielen`; $('ok').textContent = t === 'ok' ? 'Heute eingetragen' : 'Heute nicht gespielt'; $('ok').disabled = t === 'ok';
  const l = [...Array(14)].map((_, i) => S.days[ago(13 - i)] || ''); $('days').innerHTML = l.map(d => `<i class="${d === 'ok' || d === 'slip' ? d : ''}"></i>`).join(''); $('days').setAttribute('aria-label', `Letzte 14 Tage: ${l.filter(d => d === 'ok').length} ohne Spielen, ${l.filter(d => d === 'slip').length} mit`);
  $('msgs').innerHTML = S.msgs.length ? S.msgs.map(m => `<article class="card"><h3>${m.who === 'ich' ? 'Von mir an mich' : `Von ${esc(S.trust.name.trim() || 'meiner Vertrauensperson')}`}</h3><p class="small soft">${new Date(m.t).toLocaleDateString('de-DE', {day: 'numeric', month: 'long'})}</p>${play(m)}<div><button class="line" data-del="${esc(m.id)}">Löschen</button></div></article>`).join('') : '<div class="card"><h3>Noch keine Nachricht</h3><p>Fang mit einem Satz an: Was soll ich mir sagen, bevor ich wieder spiele?</p></div>';
  if (document.activeElement !== $('tName')) $('tName').value = S.trust.name; if (document.activeElement !== $('tTel')) $('tTel').value = S.trust.tel;
  $('shares').innerHTML = [['check', 'Meinen täglichen Eintrag'], ['urge', 'Wenn ich den roten Knopf drücke'], ['money', 'Beträge']].map(([k, x]) => `<label class="check"><input type="checkbox" id="s-${k}"${S.trust[k] ? ' checked' : ''}>${x}</label>`).join(''); view2();
}
const play = m => (/^data:audio\//.test(m.audio || '') ? `<audio controls src="${esc(m.audio)}"></audio>` : '') + (m.text ? `<p class="pre">${esc(m.text)}</p>` : '');
function view2() { const T = S.trust, d = S.days[day()]; $('pN').textContent = tn();
  $('preview').textContent = [T.check && (d === 'ok' ? 'Heute: nicht gespielt.' : d === 'slip' ? 'Heute: gespielt. Er oder sie hat es ehrlich eingetragen.' : 'Heute: noch kein Eintrag.'), T.urge && 'Bei Druck: „Ich will gerade spielen. Ruf mich bitte an.“', T.money && `Nicht verspielt: ${eur(sum())}`].filter(Boolean).join('\n\n') || 'Nichts. Du teilst gerade keine Angaben.'; }

/* ---------- Der rote Knopf ---------- */
let tick = null, rec = null, wake = 0;
const show = h => { $('in').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; };
const shut = () => { clearInterval(tick); wake++; rec?.stop(true); if ($('dlg').open) $('dlg').close(); draw(); };
const X = '<button class="line x" data-a="shut">Schließen</button>';
const ask = () => show(`${X}<h2>Gut, dass du hier drückst und nicht dort.</h2><p>Wie viel wolltest du gerade setzen?</p><div class="amt">${[10, 20, 50, 100, 200, 500].map(a => `<button data-amt="${a}">${a} €</button>`).join('')}</div><label>Anderer Betrag<input type="number" id="amt" inputmode="numeric" min="1" max="1000000"></label><div class="row"><button class="y" data-a="amt">Weiter</button><button class="line" data-a="noamt">Ohne Betrag weiter</button></div>`);
function begin(a) { S.run = {a, end: Date.now() + LEN}; save(); ride(); }
function ride() {
  const mine = S.msgs.filter(m => m.who === 'ich').sort((a, b) => b.t - a.t)[0], du = S.msgs.filter(m => m.who === 'du').sort((a, b) => b.t - a.t)[0], T = S.trust;
  show(`<button class="line x" data-a="shut">Verkleinern</button><h2>${S.run.a ? `${eur(S.run.a)} bleiben 15 Minuten bei dir.` : '15 Minuten. Mehr musst du jetzt nicht schaffen.'}</h2><div><div class="big clock" id="clock" role="timer"></div><div class="prog"><i id="bar"></i></div></div>
  ${mine ? `<div class="card"><h3>Das wolltest du dir sagen</h3>${play(mine)}</div>` : ''}${du ? `<div class="card"><h3>${esc(T.name.trim() || 'Deine Vertrauensperson')} sagt dir</h3>${play(du)}</div>` : ''}
  <div class="card"><h3>Red mit jemandem</h3>${T.tel.replace(/\D/g, '').length > 2 ? `<p>${esc(tn())} anrufen:</p>${tel(T.tel, 'y')}` : `<p>Ruf ${esc(tn())} an. ${T.tel ? '' : 'Unter „Zu zweit“ kannst du die Nummer hinterlegen.'}</p>`}<p>Beratungstelefon, kostenlos und anonym:</p>${tel('0800 1372700', 'line')}</div>
  <div class="card"><h3>Mach den Weg länger</h3><p>Leg das Handy in einen anderen Raum. Geh raus, dusch dich, spül ab. Gib jemandem deine Karte.</p></div>
  <div class="row"><button class="y" data-a="won">Ich habe nicht gespielt</button><button class="line" data-a="lost">Ich habe gespielt</button></div>`);
  clearInterval(tick); const f = () => { if (!$('clock') || !S.run) return clearInterval(tick); const r = Math.max(0, S.run.end - Date.now()), s = Math.ceil(r / 1000); $('clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('bar').style.width = Math.min(100, (1 - r / LEN) * 100) + '%'; if (!r) { clearInterval(tick); over(); } }; f(); tick = setInterval(f, 500);
}
const over = () => show(`${X}<h2>15 Minuten geschafft. Wie ist es jetzt?</h2><div class="cta"><button class="y" data-a="won">Der Druck ist kleiner</button><button class="line" data-a="again">Noch da. Weitere 15 Minuten</button><button class="line" data-a="lost">Ich habe gespielt</button></div>`);
function won() { const a = S.run?.a || 0; S.bets.push({id: uid(), a, t: Date.now()}); S.run = null; save(); clearInterval(tick);
  show(`${X}${house(S.bets.length, true)}<h2>${a ? `Das Haus verliert ${eur(a)}.` : 'Das Haus verliert.'}</h2><p>Das warst du. Der nächste Druck kommt vielleicht wieder. Jetzt weißt du, dass er auch wieder geht.</p>${a ? `<div class="card"><h3>Bring das Geld in Sicherheit</h3><p>Überweis die ${eur(a)} jetzt auf ein Konto, an das du nicht sofort rankommst, oder an ${esc(tn())}.</p></div>` : ''}<button class="y" data-a="shut">Zurück</button>`); }
function lost() { S.run = null; S.days[day()] = 'slip'; save(); clearInterval(tick);
  show(`${X}<h2>Danke, dass du ehrlich bist.</h2><p>Gelöscht wird nichts. Alles, was du dem Haus schon abgenommen hast, bleibt.</p><div class="card"><h3>Jetzt nicht hinterherspielen</h3><p>Der nächste Gedanke ist oft: Ich hol es zurück. Genau darauf wartet das Haus.</p></div><div class="card"><h3>Ist es gerade richtig dunkel?</h3><p>Wenn du daran denkst, dir etwas anzutun, bleib nicht allein damit. Ruf jetzt an, Tag und Nacht. Bei akuter Gefahr die 112.</p>${tel('0800 1110111', 'red')}${tel('112', 'line')}</div><div class="card"><h3>Wenn du kannst: Halt diesen Moment fest</h3><p>Du weißt gerade besser als jeder andere, was du dir beim nächsten Mal sagen musst.</p><button class="y" data-rec="ich">Nachricht von danach aufnehmen</button></div>`); }

/* ---------- Aufnehmen ---------- */
let draft = null;
function record(who) { clearInterval(tick); draft = {who, audio: '', text: ''}; const mic = !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;
  show(`${X}<h2>${who === 'ich' ? 'Sag es dir selbst.' : 'Sag, dass du da bist.'}</h2><p>${who === 'ich' ? 'Was ist passiert? Was hat es dich gekostet? Was sollst du stattdessen tun? Sei ehrlich, aber red mit dir wie mit einem Freund.' : 'Gib jetzt deiner Vertrauensperson das Handy. Ein Satz reicht. Keine Vorwürfe, die wirken bei Druck nicht.'}</p>${mic ? '<div class="card"><button class="red" data-a="mic" id="mic">Aufnahme starten</button><p class="soft" id="micS">Bis zu 45 Sekunden</p><div id="heard"></div></div>' : ''}<label>${mic ? 'Oder schreiben' : 'Deine Nachricht'}<textarea id="mt" maxlength="1200"></textarea></label><button class="y" data-a="keep">Speichern</button>`); }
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
  const T = (t, y, s, f = '#171211') => { x.fillStyle = f; do { x.font = `900 ${s}px Archivo, sans-serif`; s -= 4; } while (x.measureText(t).width > 940 && s > 20); x.fillText(t, 70, y); };
  T('Das Haus gewinnt immer?', 230, 80); T('Nicht bei mir.', 340, 110, '#a80f18'); const n = S.bets.length, m = sum(); T(m ? eur(m) : `${n}-mal`, 600, 230); T(m ? 'habe ich nicht verspielt.' : 'nicht gespielt.', 700, 72);
  const im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = 'data:image/svg+xml,' + encodeURIComponent(house(n).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="756" ')); }); x.drawImage(im, 0, 850, 1080, 756); x.fillStyle = '#171211'; x.fillRect(0, 1600, 1080, 320); T('Das Haus verliert', 1720, 84, '#fff'); T(`${S.demo ? 'Beispiel. ' : ''}Hilfe, kostenlos und anonym: 0800 1372700`, 1810, 42, '#ffd02e');
  show(`${X}<img id="shareImg" alt="Bild zum Teilen mit dem Betrag, den du nicht verspielt hast"><p class="soft">Auf dem Handy: Bild lange drücken und sichern. Teil es nur, wenn du möchtest, dass andere davon wissen.</p><button class="y" id="sv" hidden>Bild speichern</button>`); $('shareImg').src = c.toDataURL('image/png');
  const d = await window.claude?.use('downloads').catch(() => null); if (d && $('sv')) { $('sv').hidden = false; $('sv').onclick = async () => { try { await d.save({filename: 'das-haus-verliert.png', data: await new Promise(r => c.toBlob(r, 'image/png'))}); } catch {} }; } }

/* ---------- Bedienung ---------- */
$('tricks').innerHTML = TRICKS.map(([a, b]) => `<div style="border-top:4px solid #171211;padding-top:10px"><h3>${a}</h3><p style="margin-top:6px">${b}</p></div>`).join('');
$('guide').innerHTML = GUIDE.map(([a, b, c]) => `<div class="card"><h3>${a}</h3><p class="say"><b>Hilft</b>${b}</p><p class="say soft"><b>Hilft nicht</b>${c}</p></div>`).join('');
$('help').innerHTML = HELP.map(([a, b, c]) => `<div class="card"><h3>${a}</h3><p>${b}</p>${tel(c)}</div>`).join('') + `<div class="card"><h3>Sperr dich selbst</h3><p>Mit der OASIS-Sperre dürfen dich angeschlossene Anbieter in Deutschland nicht mehr spielen lassen. Das ist einer der stärksten Schritte. Illegale Anbieter halten sich nicht daran.</p><a class="btn" href="https://rp-darmstadt.hessen.de/spieler-faqs" target="_blank" rel="noopener">Infos zur Sperre</a></div>`;
const A = {shut, amt() { const v = Math.round(parseFloat($('amt').value)); if (!(v > 0 && v <= 1e6)) return toast('Trag einen Betrag ein oder geh ohne Betrag weiter.'); begin(v); }, noamt: () => begin(0), won, lost, again: () => begin(S.run?.a || 0), mic, keep: keepMsg};
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a) A[d.a](); else if (d.amt) begin(+d.amt); else if (d.rec) record(d.rec); else if (d.del) { const i = S.msgs.findIndex(m => m.id === d.del), m = S.msgs[i]; if (i < 0) return; S.msgs.splice(i, 1); save(); draw(); toast('Nachricht gelöscht', () => { S.msgs.splice(i, 0, m); save(); draw(); }); } });
$('urge').onclick = () => S.run ? (S.run.end > Date.now() ? ride() : over()) : ask(); $('slip').onclick = lost; $('share').onclick = share;
$('ok').onclick = () => { const k = day(), old = S.days[k]; S.days[k] = 'ok'; save(); draw(); toast('Eingetragen. Wieder kein Geschäft fürs Haus.', () => { if (old) S.days[k] = old; else delete S.days[k]; save(); draw(); }); };
$('own').onclick = () => { S = blank(); lastN = null; save(); draw(); scrollTo(0, 0); toast('Los geht’s. Alles ist jetzt leer und gehört dir.'); };
$('wipe').onclick = () => { const o = S; S = blank(); lastN = null; save(); draw(); toast('Alles gelöscht', () => { S = o; save(); draw(); }); };
$('tName').oninput = e => { S.trust.name = e.target.value; save(); view2(); }; $('tTel').oninput = e => { S.trust.tel = e.target.value; save(); };
$('shares').onchange = e => { S.trust[e.target.id.slice(2)] = e.target.checked; save(); view2(); };
$('dlg').addEventListener('cancel', e => { e.preventDefault(); shut(); }); addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({s: S.demo ? S : null, t: $('mt') ? {who: draft?.who, text: $('mt').value, audio: draft?.audio} : null}));
const start = d => { if (d?.s && S.demo) S = d.s; draw(); if (d?.t?.who) { record(d.t.who); $('mt').value = d.t.text || ''; if (d.t.audio) { draft.audio = d.t.audio; if ($('heard')) $('heard').innerHTML = play(draft); } } else if (S.run) S.run.end > Date.now() ? ride() : over(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
}
