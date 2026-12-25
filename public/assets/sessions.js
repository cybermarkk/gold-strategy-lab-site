/* Market sessions: 24-hour dial, city cards, killzones. Runs in the browser, fetches no data. Same rules as the Trader Tools app. */
(function () {
"use strict";
var root = document.getElementById("ms"); if (!root) return;
var NY = "America/New_York", LDN = "Europe/London", MIN = 60000, KEY = "gsl_sessions_zone";
var CITIES = [["Sydney", "Australia/Sydney", "au", 1], ["Tokyo", "Asia/Tokyo", "jp", 0], ["London", LDN, "uk", 1], ["New York", NY, "us", 1]];
var ZONES = [["Argentina","","America/Argentina/Buenos_Aires","AR"],["Australia","Adelaide","Australia/Adelaide","AU"],["Australia","Brisbane","Australia/Brisbane","AU"],["Australia","Perth","Australia/Perth","AU"],["Australia","Sydney, Melbourne","Australia/Sydney","AU"],["Austria","","Europe/Vienna","AT"],["Bahrain","","Asia/Bahrain","BH"],["Bangladesh","","Asia/Dhaka","BD"],["Belgium","","Europe/Brussels","BE"],["Brazil","Manaus","America/Manaus","BR"],["Brazil","Sao Paulo, Rio","America/Sao_Paulo","BR"],["Canada","Calgary, Edmonton","America/Edmonton","CA"],["Canada","Halifax","America/Halifax","CA"],["Canada","Toronto, Montreal","America/Toronto","CA"],["Canada","Vancouver","America/Vancouver","CA"],["Canada","Winnipeg","America/Winnipeg","CA"],["Chile","","America/Santiago","CL"],["China","","Asia/Shanghai","CN"],["Colombia","","America/Bogota","CO"],["Czechia","","Europe/Prague","CZ"],["Denmark","","Europe/Copenhagen","DK"],["Egypt","","Africa/Cairo","EG"],["Finland","","Europe/Helsinki","FI"],["France","","Europe/Paris","FR"],["Germany","","Europe/Berlin","DE"],["Ghana","","Africa/Accra","GH"],["Greece","","Europe/Athens","GR"],["Hong Kong","","Asia/Hong_Kong","HK"],["India","","Asia/Kolkata","IN"],["Indonesia","Bali, Makassar","Asia/Makassar","ID"],["Indonesia","Jakarta","Asia/Jakarta","ID"],["Indonesia","Jayapura","Asia/Jayapura","ID"],["Iraq","","Asia/Baghdad","IQ"],["Ireland","","Europe/Dublin","IE"],["Israel","","Asia/Jerusalem","IL"],["Italy","","Europe/Rome","IT"],["Japan","","Asia/Tokyo","JP"],["Jordan","","Asia/Amman","JO"],["Kenya","","Africa/Nairobi","KE"],["Kuwait","","Asia/Kuwait","KW"],["Lebanon","","Asia/Beirut","LB"],["Malaysia","","Asia/Kuala_Lumpur","MY"],["Mexico","Mexico City","America/Mexico_City","MX"],["Mexico","Tijuana","America/Tijuana","MX"],["Morocco","","Africa/Casablanca","MA"],["Nepal","","Asia/Kathmandu","NP"],["Netherlands","","Europe/Amsterdam","NL"],["New Zealand","","Pacific/Auckland","NZ"],["Nigeria","","Africa/Lagos","NG"],["Norway","","Europe/Oslo","NO"],["Oman","","Asia/Muscat","OM"],["Pakistan","","Asia/Karachi","PK"],["Peru","","America/Lima","PE"],["Philippines","","Asia/Manila","PH"],["Poland","","Europe/Warsaw","PL"],["Portugal","","Europe/Lisbon","PT"],["Qatar","","Asia/Qatar","QA"],["Romania","","Europe/Bucharest","RO"],["Russia","Moscow","Europe/Moscow","RU"],["Russia","Novosibirsk","Asia/Novosibirsk","RU"],["Russia","Vladivostok","Asia/Vladivostok","RU"],["Russia","Yekaterinburg","Asia/Yekaterinburg","RU"],["Saudi Arabia","","Asia/Riyadh","SA"],["Singapore","","Asia/Singapore","SG"],["South Africa","","Africa/Johannesburg","ZA"],["South Korea","","Asia/Seoul","KR"],["Spain","","Europe/Madrid","ES"],["Sri Lanka","","Asia/Colombo","LK"],["Sweden","","Europe/Stockholm","SE"],["Switzerland","","Europe/Zurich","CH"],["Taiwan","","Asia/Taipei","TW"],["Tanzania","","Africa/Dar_es_Salaam","TZ"],["Thailand","","Asia/Bangkok","TH"],["Turkey","","Europe/Istanbul","TR"],["Ukraine","","Europe/Kyiv","UA"],["United Arab Emirates","Dubai, Abu Dhabi","Asia/Dubai","AE"],["United Kingdom","","Europe/London","GB"],["United States","Alaska","America/Anchorage","US"],["United States","Chicago, Dallas","America/Chicago","US"],["United States","Denver","America/Denver","US"],["United States","Hawaii","Pacific/Honolulu","US"],["United States","Los Angeles","America/Los_Angeles","US"],["United States","New York, Miami","America/New_York","US"],["United States","Phoenix","America/Phoenix","US"],["Uzbekistan","","Asia/Tashkent","UZ"],["Vietnam","","Asia/Ho_Chi_Minh","VN"]];
/* Words for each site language, in the order of KEYS */
var KEYS = "open closed holiday goldOpen goldClosed closes opens in left local times device deviceNote universal none asian ldnKz nyKz busy d h m dial noSession sydney tokyo london newyork".split(" ");
var WORDS = {
en: "OPEN|CLOSED|HOLIDAY|GOLD OPEN|GOLD CLOSED|closes in {t}|opens in {t}|in {t}|{t} left|{t} local|Times in {t}|Device time|The clock on this device|Universal time|No country found. Choose Device time instead.|Asian killzone|London killzone|New York killzone|Busiest hours: London + New York|d|h|m|24-hour dial. Open now: |no session|Sydney|Tokyo|London|New York",
fr: "OUVERT|FERMÉ|FÉRIÉ|OR OUVERT|OR FERMÉ|ferme dans {t}|ouvre dans {t}|dans {t}|encore {t}|{t} heure locale|Heure : {t}|Heure de l'appareil|L'horloge de cet appareil|Temps universel|Aucun pays trouvé. Choisissez l'heure de l'appareil.|Killzone asiatique|Killzone de Londres|Killzone de New York|Heures les plus actives : Londres + New York|j|h|min|Cadran 24 heures. Ouvert maintenant : |aucune session|Sydney|Tokyo|Londres|New York",
es: "ABIERTO|CERRADO|FESTIVO|ORO ABIERTO|ORO CERRADO|cierra en {t}|abre en {t}|en {t}|quedan {t}|{t} hora local|Hora: {t}|Hora del dispositivo|El reloj de este dispositivo|Hora universal|No se encontró el país. Elige la hora del dispositivo.|Killzone asiática|Killzone de Londres|Killzone de Nueva York|Horas más activas: Londres + Nueva York|d|h|min|Reloj de 24 horas. Abierto ahora: |ninguna sesión|Sídney|Tokio|Londres|Nueva York",
ar: "مفتوح|مغلق|عطلة|الذهب مفتوح|الذهب مغلق|يغلق بعد {t}|يفتح بعد {t}|بعد {t}|متبقٍ {t}|{t} بالتوقيت المحلي|التوقيت: {t}|توقيت الجهاز|ساعة هذا الجهاز|التوقيت العالمي|لم يتم العثور على بلد. اختر توقيت الجهاز.|Killzone الآسيوية|Killzone لندن|Killzone نيويورك|أكثر الساعات نشاطًا: لندن + نيويورك|ي|س|د|ساعة 24. المفتوح الآن: |لا توجد جلسة|سيدني|طوكيو|لندن|نيويورك",
pt: "ABERTO|FECHADO|FERIADO|OURO ABERTO|OURO FECHADO|fecha em {t}|abre em {t}|em {t}|faltam {t}|{t} hora local|Horário: {t}|Horário do dispositivo|O relógio deste dispositivo|Horário universal|Nenhum país encontrado. Escolha o horário do dispositivo.|Killzone asiática|Killzone de Londres|Killzone de Nova York|Horas mais movimentadas: Londres + Nova York|d|h|min|Relógio de 24 horas. Aberto agora: |nenhuma sessão|Sydney|Tóquio|Londres|Nova York",
bn: "খোলা|বন্ধ|ছুটি|গোল্ড খোলা|গোল্ড বন্ধ|{t} পরে বন্ধ|{t} পরে খুলবে|{t} পরে|{t} বাকি|{t} স্থানীয়|সময়: {t}|ডিভাইসের সময়|এই ডিভাইসের ঘড়ি|সর্বজনীন সময়|কোনো দেশ পাওয়া যায়নি। ডিভাইসের সময় বেছে নিন।|এশিয়ান killzone|লন্ডন killzone|নিউ ইয়র্ক killzone|সবচেয়ে ব্যস্ত সময়: লন্ডন + নিউ ইয়র্ক|দিন|ঘ|মি|24 ঘণ্টার ডায়াল। এখন খোলা: |কোনো সেশন নেই|সিডনি|টোকিও|লন্ডন|নিউ ইয়র্ক",
tl: "BUKAS|SARADO|HOLIDAY|GOLD: BUKAS|GOLD: SARADO|magsasara sa {t}|magbubukas sa {t}|sa {t}|{t} pa|{t} lokal|Oras: {t}|Oras ng device|Ang orasan ng device na ito|Universal na oras|Walang nakitang bansa. Piliin ang Oras ng device.|Asian killzone|London killzone|New York killzone|Pinaka-abalang oras: London + New York|d|h|m|24-oras na dial. Bukas ngayon: |walang sesyon|Sydney|Tokyo|London|New York",
hi: "खुला|बंद|छुट्टी|गोल्ड खुला|गोल्ड बंद|{t} में बंद|{t} में खुलेगा|{t} में|{t} बाकी|{t} स्थानीय|समय: {t}|डिवाइस का समय|इस डिवाइस की घड़ी|यूनिवर्सल समय|कोई देश नहीं मिला। डिवाइस का समय चुनें।|एशियन killzone|लंदन killzone|न्यूयॉर्क killzone|सबसे व्यस्त समय: लंदन + न्यूयॉर्क|दिन|घं|मि|24 घंटे का डायल। अभी खुला: |कोई सेशन नहीं|सिडनी|टोक्यो|लंदन|न्यूयॉर्क",
ur: "کھلا|بند|چھٹی|گولڈ کھلا|گولڈ بند|{t} میں بند|{t} میں کھلے گا|{t} میں|{t} باقی|{t} مقامی|وقت: {t}|ڈیوائس کا وقت|اس ڈیوائس کی گھڑی|عالمی وقت|کوئی ملک نہیں ملا۔ ڈیوائس کا وقت منتخب کریں۔|ایشیائی killzone|لندن killzone|نیویارک killzone|مصروف ترین اوقات: لندن + نیویارک|دن|گھ|منٹ|24 گھنٹے کا ڈائل۔ ابھی کھلا: |کوئی سیشن نہیں|سڈنی|ٹوکیو|لندن|نیویارک",
id: "BUKA|TUTUP|LIBUR|EMAS BUKA|EMAS TUTUP|tutup dalam {t}|buka dalam {t}|dalam {t}|sisa {t}|{t} setempat|Waktu: {t}|Waktu perangkat|Jam di perangkat ini|Waktu universal|Negara tidak ditemukan. Pilih Waktu perangkat.|Killzone Asia|Killzone London|Killzone New York|Jam tersibuk: London + New York|hr|j|mnt|Dial 24 jam. Buka sekarang: |tidak ada sesi|Sydney|Tokyo|London|New York",
tr: "AÇIK|KAPALI|TATİL|ALTIN AÇIK|ALTIN KAPALI|{t} sonra kapanır|{t} sonra açılır|{t} sonra|{t} kaldı|{t} yerel|Saat: {t}|Cihaz saati|Bu cihazın saati|Evrensel saat|Ülke bulunamadı. Cihaz saatini seçin.|Asya killzone|Londra killzone|New York killzone|En yoğun saatler: Londra + New York|g|sa|dk|24 saatlik kadran. Şu an açık: |seans yok|Sidney|Tokyo|Londra|New York",
ru: "ОТКРЫТА|ЗАКРЫТА|ПРАЗДНИК|XAU: ОТКРЫТО|XAU: ЗАКРЫТО|до закрытия {t}|до открытия {t}|через {t}|осталось {t}|{t} местное|Время: {t}|Время устройства|Часы этого устройства|Всемирное время|Страна не найдена. Выберите время устройства.|Азиатская killzone|Лондонская killzone|Нью-йоркская killzone|Самые активные часы: Лондон + Нью-Йорк|д|ч|мин|24-часовой циферблат. Сейчас открыто: |нет сессий|Сидней|Токио|Лондон|Нью-Йорк"};
var LANG = (document.documentElement.lang || "en").slice(0, 2); if (!WORDS[LANG]) LANG = "en";
var L = {}; WORDS[LANG].split("|").forEach(function (w, i) { L[KEYS[i]] = w; });
var LOC = LANG === "en" ? "en-GB" : (LANG === "tl" ? "fil" : LANG) + "-u-nu-latn", RTL = LANG === "ar" || LANG === "ur";
function say(k, v) { return L[k].replace("{t}", v); }
if (LANG !== "en") try {      /* country names in the page's language; the English name still works in the search */
  var names = new Intl.DisplayNames([LOC], {type: "region", style: "short"});
  ZONES.forEach(function (z) { z[4] = z[0]; z[0] = names.of(z[3]) || z[0]; });
  ZONES.sort(function (a, b) { return a[0].localeCompare(b[0], LOC); });
} catch (e) {}
var fmts = {};
function parts(ms, tz) {
  var f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat("en-GB", {timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23"})), o = {};
  f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
  return o;
}
/* The moment when the clock in tz shows this date and hour. Days may overflow (day 0, day 32). */
function at(tz, y, m, d, h) {
  var want = Date.UTC(y, m - 1, d, h), t = want, i, p;
  for (i = 0; i < 3; i++) { p = parts(t, tz); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return t;
}
/* First window that has not ended. Weekends, New Year's Day and (where kept) Christmas Day are skipped. */
function next(now, tz, xmas, make) {
  var p = parts(now, tz);
  for (var i = 0; i < 12; i++) {
    var d = new Date(Date.UTC(p.year, p.month - 1, p.day + i)), w = d.getUTCDay(), m = d.getUTCMonth() + 1, n = d.getUTCDate();
    if (w === 0 || w === 6 || (m === 1 && n === 1) || (xmas && m === 12 && n === 25)) continue;
    var r = make(d.getUTCFullYear(), m, n);
    if (r[1] > now) return r;
  }
}
function session(now, c) { return next(now, c[1], c[3], function (y, m, d) { return [at(c[1], y, m, d, 8), at(c[1], y, m, d, 17)]; }); }
function ny(now, dayShift, from, to) { return next(now, NY, 1, function (y, m, d) { return [at(NY, y, m, d + dayShift, from), at(NY, y, m, d, to)]; }); }
function busiest(now) { return next(now, NY, 1, function (y, m, d) { return [Math.max(at(NY, y, m, d, 8), at(LDN, y, m, d, 8)), Math.min(at(NY, y, m, d, 17), at(LDN, y, m, d, 17))]; }); }
function holiday(now, c) { var p = parts(now, c[1]), w = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); return w > 0 && w < 6 && ((p.month === 1 && p.day === 1) || (c[3] && p.month === 12 && p.day === 25)); }
function on(w, now) { return now >= w[0] && now < w[1]; }
function unit(n, k) { return n + (L[k].length > 1 ? "\u00a0" : "") + L[k]; }
function left(ms) {
  var m = Math.ceil(ms / MIN);
  return m < 60 ? unit(m, "m") : m < 1440 ? unit(Math.floor(m / 60), "h") + " " + unit(("0" + m % 60).slice(-2), "m") : unit(Math.floor(m / 1440), "d") + " " + unit(Math.floor(m % 1440 / 60), "h");
}
function known(z) { return z === "UTC" || z === "local" || ZONES.some(function (x) { return x[2] === z; }); }
var zone = "UTC";
try { var saved = localStorage.getItem(KEY); if (saved && known(saved)) zone = saved; } catch (e) {}
function tzOpt(tz) { return tz === "local" ? {} : {timeZone: tz}; }
function clock(ms, tz) {
  var o = tzOpt(tz || zone); o.hour = zone === "UTC" ? "2-digit" : "numeric"; o.minute = "2-digit"; if (zone === "UTC" || RTL) o.hourCycle = "h23";
  return new Intl.DateTimeFormat(zone === "UTC" ? "en-GB" : LANG === "en" ? undefined : LOC, o).format(new Date(ms));
}
function day(ms, tz) { var o = tzOpt(tz || zone); o.weekday = "short"; return new Intl.DateTimeFormat(LOC, o).format(new Date(ms)); }
function label() { if (zone === "UTC") return "UTC"; if (zone === "local") return L.device; return ZONES.filter(function (x) { return x[2] === zone; })[0][0]; }
function span(w, now) { return (day(w[0]) === day(now) && w[0] - now < 864e5 ? "" : day(w[0]) + (RTL ? "\u060c " : ", ")) + '<bdi dir="ltr">' + clock(w[0]) + " - " + clock(w[1]) + "</bdi>"; }

function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function star(x, y, r, n) { var p = []; for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * .45 : r; p.push((x + d * Math.cos(a)).toFixed(1) + "," + (y + d * Math.sin(a)).toFixed(1)); } return '<polygon fill="#fff" points="' + p.join(" ") + '"/>'; }
var UNION = '<path fill="#012169" d="M0 0h100v100H0z"/><path stroke="#fff" stroke-width="20" d="M0 0l100 100M100 0L0 100"/><path class="ms-ruk" stroke="#C8102E" stroke-width="7" d="M0 0l100 100M100 0L0 100"/><path stroke="#fff" stroke-width="32" d="M50 0v100M0 50h100"/><path class="ms-ruk" stroke="#C8102E" stroke-width="18" d="M50 0v100M0 50h100"/>';
function stripes() { var s = '<path fill="#fff" d="M0 0h100v100H0z"/>', i, j; for (i = 0; i < 13; i += 2) s += '<rect y="' + (i * 100 / 13).toFixed(2) + '" width="100" height="7.7" class="ms-rus" fill="#B22234"/>'; s += '<path fill="#3C3B6E" d="M0 0h54v53.8H0z"/>'; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s += star(11 + j * 12.5 + (i % 2 ? 5 : 0), 9 + i * 12, 4.6, 5); return s; }
var ART = {uk: UNION, jp: '<path fill="#fff" d="M0 0h100v100H0z"/><circle cx="50" cy="50" r="27" class="ms-rjp" fill="#BC002D"/>', us: stripes(),
  au: '<path fill="#012169" d="M0 0h100v100H0z"/><svg x="4" y="8" width="46" height="46" viewBox="0 0 100 100">' + UNION + "</svg>" + star(28, 73, 12, 7) + star(72, 22, 7, 7) + star(88, 43, 7, 7) + star(58, 47, 7, 7) + star(72, 82, 8, 7) + star(79, 57, 4, 5)};
function flag(c, x, y, size) { return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100"><g clip-path="url(#ms-round)">' + ART[c] + '</g><circle cx="50" cy="50" r="48" fill="none" stroke="#C39A45" stroke-width="4"/></svg>'; }

function angle(ms) { var tz = zone === "local" ? undefined : zone, p; if (tz) p = parts(ms, tz); else { var d = new Date(ms); p = {hour: d.getHours(), minute: d.getMinutes()}; } return -Math.PI / 2 + (p.hour + p.minute / 60) / 12 * Math.PI; }
function pt(r, a) { return (200 + r * Math.cos(a)).toFixed(2) + " " + (200 + r * Math.sin(a)).toFixed(2); }
function dial(now) {
  var s = "", h, a;
  for (h = 0; h < 24; h++) {
    a = -Math.PI / 2 + h / 12 * Math.PI;
    if (h % 3 === 0) { var q = pt(188, a).split(" "); s += '<text x="' + q[0] + '" y="' + q[1] + '" class="' + (h % 6 ? "ms-h" : "ms-h ms-h6") + '">' + ("0" + h).slice(-2) + "</text>"; }
    else s += '<path class="ms-tick" d="M' + pt(184, a) + "L" + pt(190, a) + '"/>';
  }
  CITIES.forEach(function (c, i) {
    var w = session(now, c), r = 166 - i * 22.5, from = angle(w[0]), to = from + (w[1] - w[0]) / 864e5 * 2 * Math.PI, f = pt(r, from).split(" ");
    s += '<circle class="ms-ring" cx="200" cy="200" r="' + r + '"/><path class="ms-arc' + (on(w, now) ? " on" : "") + '" d="M' + pt(r, from) + "A" + r + " " + r + " 0 " + (to - from > Math.PI ? 1 : 0) + " 1 " + pt(r, to) + '"/>' + flag(c[2], f[0] - 11, f[1] - 11, 22);
  });
  a = angle(now);
  return s + '<path class="ms-hand" d="M' + pt(82, a) + "L" + pt(177, a) + '"/><circle cx="' + pt(177, a).split(" ")[0] + '" cy="' + pt(177, a).split(" ")[1] + '" r="4.5" fill="#fff"/>';
}
function cityName(c) { return L[c[0].toLowerCase().replace(" ", "")]; }
function pill(yes, text) { return '<b class="ms-pill' + (yes ? " on" : "") + '">' + text + "</b>"; }
function when(w, now, a, b) { return on(w, now) ? say(a, left(w[1] - now)) : say(b, left(w[0] - now)); }
function q(s) { return root.querySelector(s); }

function draw(now) {
  var gold = ny(now, -1, 18, 17), busy = busiest(now), g = on(gold, now), b = on(busy, now);
  var open = CITIES.filter(function (c) { return on(session(now, c), now); }).map(cityName);
  q(".ms-dial svg").innerHTML = '<defs><clipPath id="ms-round"><circle cx="50" cy="50" r="49"/></clipPath></defs>' + dial(now);
  q(".ms-dial svg").setAttribute("aria-label", L.dial + (open.length ? open.join(", ") : L.noSession));
  q(".ms-mid").innerHTML = "<strong>" + clock(now) + "</strong><span>" + esc(label()) + "</span>" + pill(g, g ? L.goldOpen : L.goldClosed) + "<span>" + when(gold, now, "closes", "opens") + "</span>";
  q(".ms-zone span").textContent = say("times", label());
  q(".ms-cities").innerHTML = CITIES.map(function (c) {
    var w = session(now, c), o = on(w, now), pc = o ? (now - w[0]) / (w[1] - w[0]) * 100 : 0;
    return '<li class="ms-city' + (o ? " on" : "") + '"><div class="ms-row"><svg class="ms-flag" viewBox="0 0 100 100" aria-hidden="true">' + flag(c[2], 0, 0, 100) + '</svg><div class="ms-n"><b>' + cityName(c) + "</b><span>" + say("local", day(now, c[1]) + " " + clock(now, c[1])) + '</span></div><div class="ms-s">' + pill(o, o ? L.open : holiday(now, c) ? L.holiday : L.closed) + "<em>" + when(w, now, "closes", "opens") + '</em></div></div><div class="ms-bar"><i style="width:' + pc.toFixed(1) + '%"></i></div><small>' + span(w, now) + " " + esc(label()) + "</small></li>";
  }).join("");
  var kz = [[L.asian, ny(now, -1, 20, 0)], [L.ldnKz, ny(now, 0, 2, 5)], [L.nyKz, ny(now, 0, 7, 10)]];
  q(".ms-kz").innerHTML = [[L.busy, busy]].concat(kz).map(function (k) {
    var o = on(k[1], now); return '<li class="' + (o ? "on" : "") + '"><b>' + k[0] + "</b><span>" + span(k[1], now) + "</span><em>" + (o ? say("left", left(k[1][1] - now)) : say("in", left(k[1][0] - now))) + "</em></li>";
  }).join("");
}

/* Country choice */
var btn = q(".ms-zone"), box = q(".ms-pick"), input = box.querySelector("input"), list = box.querySelector("ul");
function fill() {
  var t = input.value.trim().toLowerCase(), rows = [];
  if (!t) rows = [[L.universal, "UTC", "UTC"], [L.device, L.deviceNote, "local"]];
  rows = rows.concat(ZONES.filter(function (z) { return (z[0] + " " + z[1] + " " + (z[4] || "")).toLowerCase().indexOf(t) >= 0; }));
  list.innerHTML = rows.map(function (z) { return '<li><button type="button" data-z="' + z[2] + '"' + (z[2] === zone ? ' aria-current="true"' : "") + "><b>" + esc(z[0]) + "</b><span>" + esc(z[1]) + "</span></button></li>"; }).join("") || "<li><p>" + L.none + "</p></li>";
}
function show(yes) { box.hidden = !yes; btn.setAttribute("aria-expanded", yes ? "true" : "false"); if (yes) { input.value = ""; fill(); list.scrollTop = 0; input.focus({preventScroll: true}); } }
btn.addEventListener("click", function () { show(box.hidden); });
input.addEventListener("input", fill);
list.addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  zone = b.getAttribute("data-z"); try { localStorage.setItem(KEY, zone); } catch (x) {}
  show(false); btn.focus({preventScroll: true}); draw(Date.now());
});
document.addEventListener("click", function (e) { if (!box.hidden && !e.target.closest(".ms-top")) show(false); });
root.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) { show(false); btn.focus({preventScroll: true}); } });

var last = -1;
function tick() { var now = Date.now(), m = Math.floor(now / MIN); if (m !== last) { last = m; draw(now); } }
tick(); setInterval(tick, 1000);
})();
