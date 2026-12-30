// ゲーム画面にキャプションの帯と文字を重ねて、15 言語のストア画像を作る
//   出力：fastlane/metadata/android/<locale>/images/phoneScreenshots/1.png … 6.png
//         fastlane/metadata/android/<locale>/images/featureGraphic.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const RAW = path.join(__dirname, 'raw');
const OUT = path.join(__dirname, '../../fastlane/metadata/android');
const ICON = fs.readFileSync(path.join(__dirname, '../../assets/icon-only.png')).toString('base64');
const TITLES = JSON.parse(fs.readFileSync(path.join(__dirname, 'play_titles.json'), 'utf8'));
// Play Console の言語コード → ゲームの言語
const LOCALES = { 'ja-JP': 'ja', 'en-US': 'en', 'es-419': 'es', 'pt-BR': 'pt', 'de-DE': 'de', 'fr-FR': 'fr', 'it-IT': 'it', 'ko-KR': 'ko', 'zh-TW': 'zh-TW', 'id': 'id', 'ru-RU': 'ru', 'vi': 'vi', 'tr-TR': 'tr', 'th': 'th', 'ar': 'ar' };
const FONT = { ja: "'Noto Sans CJK JP'", 'zh-TW': "'Noto Sans CJK TC'", ko: "'Noto Sans CJK KR'", th: "'Noto Sans Thai'", ar: "'Noto Sans Arabic'" };
const font = l => `${FONT[l] || "'Noto Sans'"}, 'Noto Sans', 'Noto Sans CJK JP', sans-serif`;
// キャプション（1 枚 1 文。ゲームに実在する遊び・特徴だけ）
const CAP = {
  ja: ['港区に六本木ヒルズが<br>生えてきた！', '上にスワイプで<br>引っこ抜け！', '地下鉄ごと引っこ抜くと<br>ボーナス！', '抜いたビルは<br>ドスンと着地！', '本物の港区の<br>街並みが舞台！', 'スコアとランクを<br>シェアしよう！'],
  en: ['Roppongi Hills are sprouting in Tokyo!', 'Swipe up to pull them out!', 'Pull up a subway train for a bonus!', 'Pulled towers crash down in a cloud of dust!', 'Set in the real streets of Tokyo!', 'Share your score and rank!'],
  es: ['¡Las Roppongi Hills brotan en Tokio!', '¡Desliza hacia arriba para arrancarlas!', '¡Arranca un tren de metro y gana un bono!', '¡Las torres caen entre nubes de polvo!', '¡Juega en las calles reales de Tokio!', '¡Comparte tu puntuación y tu rango!'],
  pt: ['Os Roppongi Hills estão brotando em Tóquio!', 'Deslize para cima para arrancá-los!', 'Arranque um trem de metrô e ganhe bônus!', 'Os prédios caem numa nuvem de poeira!', 'Jogue nas ruas reais de Tóquio!', 'Compartilhe sua pontuação e seu rank!'],
  de: ['In Tokio sprießen Roppongi Hills!', 'Wisch nach oben und reiß sie aus!', 'Reiß einen U-Bahn-Zug mit aus für einen Bonus!', 'Die Türme krachen in eine Staubwolke!', 'Spiel in den echten Straßen Tokios!', 'Teile deine Punkte und deinen Rang!'],
  fr: ['Des Roppongi Hills poussent à Tokyo !', 'Glisse vers le haut pour les arracher !', 'Arrache une rame de métro pour un bonus !', 'Les tours s’écrasent dans un nuage de poussière !', 'Joue dans les vraies rues de Tokyo !', 'Partage ton score et ton rang !'],
  it: ['A Tokyo spuntano le Roppongi Hills!', 'Scorri in su per sradicarle!', 'Sradica un treno della metro per un bonus!', 'Le torri crollano in una nuvola di polvere!', 'Gioca nelle vere strade di Tokyo!', 'Condividi punteggio e grado!'],
  ko: ['도쿄에 롯폰기 힐스가 자라난다!', '위로 스와이프해서 뽑아라!', '지하철째로 뽑으면 보너스!', '뽑은 빌딩이 흙먼지와 함께 쿵!', '진짜 도쿄 거리가 무대!', '점수와 랭크를 공유하자!'],
  'zh-TW': ['東京冒出了六本木之丘！', '向上滑把它拔起來！', '連地鐵一起拔起<br>有額外加分！', '拔起的大樓轟然落地、<br>塵土飛揚！', '以真實的東京街道<br>為舞台！', '分享你的分數和等級！'],
  id: ['Roppongi Hills tumbuh di Tokyo!', 'Usap ke atas untuk mencabutnya!', 'Cabut kereta bawah tanah untuk bonus!', 'Gedung jatuh dalam kepulan debu!', 'Bermain di jalanan asli Tokyo!', 'Bagikan skor dan peringkatmu!'],
  ru: ['В Токио прорастают Roppongi Hills!', 'Проведи вверх, чтобы выдернуть их!', 'Выдерни поезд метро и получи бонус!', 'Башни падают в облаке пыли!', 'Играй на настоящих улицах Токио!', 'Поделись очками и рангом!'],
  vi: ['Roppongi Hills mọc khắp Tokyo!', 'Vuốt lên để nhổ chúng!', 'Nhổ cả tàu điện ngầm để được thưởng!', 'Tòa nhà rơi xuống giữa đám bụi mù!', 'Chơi trên đường phố thật của Tokyo!', 'Chia sẻ điểm và hạng của bạn!'],
  tr: ["Tokyo'da Roppongi Hills bitiyor!", 'Sökmek için yukarı kaydır!', 'Metro trenini de sök, bonus kazan!', 'Kuleler toz bulutu içinde düşüyor!', "Tokyo'nun gerçek sokaklarında oyna!", 'Puanını ve rütbeni paylaş!'],
  th: ['รปปงงิฮิลส์งอกขึ้นทั่วโตเกียว!', 'ปัดขึ้นเพื่อถอนออกมา!', 'ถอนรถไฟใต้ดินมาด้วยรับโบนัส!', 'ตึกที่ถอนร่วงลงพร้อมฝุ่นตลบ!', 'เล่นบนถนนจริงของโตเกียว!', 'แชร์คะแนนและแรงก์ของคุณ!'],
  ar: ['أبراج Roppongi Hills تنبت في طوكيو!', 'اسحب لأعلى لتقتلعها!', 'اقتلع قطار المترو معها لتحصل على مكافأة!', 'تسقط الأبراج وسط سحابة من الغبار!', 'العب في شوارع طوكيو الحقيقية!', 'شارك نتيجتك ورتبتك!'],
};
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
// FG_ONLY=1 のときは、フィーチャーグラフィックだけを作り直す（スクリーンショットはそのまま）
const FG_ONLY = process.env.FG_ONLY === '1';
(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage();
  const fgPage = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
  const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(RAW, f)).toString('base64');
  for (const [loc, L] of Object.entries(LOCALES)) {
    if (ONLY.length && !ONLY.includes(loc)) continue;
    const dir = path.join(OUT, loc, 'images', 'phoneScreenshots');
    fs.mkdirSync(dir, { recursive: true });
    const rtl = L === 'ar';
    for (let n = 1; n <= (FG_ONLY ? 0 : 6); n++) {
      const src = n >= 2 && n <= 4 ? `n-${n}.png` : `${L}-${n}.png`;
      // 3 枚目：引っこ抜いたときの表示をその言語で重ねる
      let pops = '';
      if (n === 3) {
        const T = await textsFor(L);
        pops = `<div class="pop" style="top:17%;color:#ffe14d;font-size:30px">${T.gGold}<small>+500</small></div>
                <div class="pop" style="top:27%;color:#ff6fb0;font-size:21px">${T.trainOedo}<small>+100</small></div>`;
      }
      await page.setContent(`<!doctype html><html lang="${L}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
        html,body{margin:0;width:360px;height:640px;overflow:hidden;background:#000;font-family:${font(L)}}
        img{position:absolute;inset:0;width:360px;height:640px}
        .band{position:absolute;left:0;right:0;top:0;padding:16px 14px 30px;text-align:center;
          background:linear-gradient(180deg,rgba(15,18,40,.95) 0%,rgba(15,18,40,.85) 68%,rgba(15,18,40,0) 100%)}
        .band b{display:block;word-break:keep-all;overflow-wrap:anywhere;font-size:${capSize(CAP[L][n - 1], L)}px;line-height:1.3;font-weight:900;color:#ffcf33;text-shadow:0 2px 0 #000}
        .pop{position:absolute;left:8px;right:8px;text-align:center;font-weight:900;line-height:1.15;word-break:keep-all;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:0 3px 6px rgba(0,0,0,.7)}
        .pop small{display:block;font-size:.55em}
      </style></head><body><img src="${img(src)}">${pops}<div class="band"><b>${CAP[L][n - 1]}</b></div></body></html>`);
      await page.waitForFunction(() => document.fonts.ready.then(() => [...document.images].every(i => i.complete)));
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(dir, `${n}.png`) });
    }
    // フィーチャーグラフィック：その言語の登録済みタイトル＋アイコン
    const title = TITLES[loc];
    await fgPage.setContent(`<!doctype html><html lang="${L}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
      html,body{margin:0;width:1024px;height:500px;overflow:hidden;font-family:${font(L)}}
      .bg{position:absolute;inset:0;width:1024px;height:500px;${rtl ? '' : 'transform:scaleX(-1);'}}
      .nw{white-space:nowrap}
      .shade{position:absolute;inset:0;background:linear-gradient(${rtl ? '270deg' : '90deg'},rgba(15,18,40,.92) 0%,rgba(15,18,40,.8) 42%,rgba(15,18,40,0) 68%)}
      .box{position:absolute;top:0;bottom:0;${rtl ? 'right' : 'left'}:70px;width:500px;display:flex;flex-direction:column;justify-content:center;align-items:${rtl ? 'flex-end' : 'flex-start'};text-align:${rtl ? 'right' : 'left'}}
      .box img{width:104px;height:104px;border-radius:24px;box-shadow:0 6px 18px rgba(0,0,0,.45);margin-bottom:20px}
      h1{margin:0;color:#ffcf33;font-weight:900;line-height:1.15;text-shadow:0 3px 0 #000;font-size:64px;word-break:keep-all}
    </style></head><body><img class="bg" src="${img('fg-bg.png')}"><div class="shade"></div>
      <div class="box"><img src="data:image/png;base64,${ICON}"><h1 id="t">${titleHtml(title, L)}</h1></div></body></html>`);
    await fgPage.waitForFunction(() => document.fonts.ready.then(() => [...document.images].every(i => i.complete)));
    // タイトルが 3 行・枠内に収まるまで文字を小さくする
    const size = await fgPage.evaluate(() => {
      const h = document.getElementById('t'); let s = 64;
      const ok = () => h.scrollWidth <= 500 && h.getBoundingClientRect().height <= 3 * s * 1.15 + 2;
      while (s > 30 && !ok()) { s -= 2; h.style.fontSize = s + 'px'; }
      return s;
    });
    await fgPage.screenshot({ path: path.join(OUT, loc, 'images', 'featureGraphic.png') });
    console.log(loc, 'done, title font', size);
  }
  await b.close();
})();
// 「Roppongi Hills」などは途中で改行しない。日本語はスペースの位置でだけ改行する
function titleHtml(t, L) {
  let h = esc(t);
  // 日本語は意味の切れ目で 3 行に分ける（文言は登録済みのタイトルのまま）
  if (L === 'ja' && h === '六本木ヒルズを引っこ抜け 東京3D筍狩りゲーム') return ['六本木ヒルズを', '引っこ抜け', '東京3D筍狩りゲーム'].map(w => `<span class="nw">${w}</span>`).join('<br>');
  if (L === 'ja') return h.split(' ').map(w => `<span class="nw">${w}</span>`).join(' ');
  for (const w of ['Roppongi Hills', '六本木之丘', 'รปปงงิฮิลส์']) h = h.replace(w, `<span class="nw">${w}</span>`);
  return h;
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
// 長い文は少し小さく
function capSize(s, L) { const n = Math.max(...s.split('<br>').map(x => [...x].length)); const cjk = ['ja', 'zh-TW', 'ko'].includes(L); const w = cjk ? n * 2 : n; return w > 46 ? 22 : w > 36 ? 24 : 27; }
const cache = {};
async function textsFor(L) {
  if (cache[L]) return cache[L];
  const fs2 = require('fs');
  let d;
  if (L === 'ja' || L === 'en') {
    const src = fs2.readFileSync(path.join(__dirname, '../../i18n.js'), 'utf8');
    const m = src.slice(0, src.indexOf('// 日本語・英語以外'));
    const DICT = new Function(m.replace(/export /g, '') + '; return DICT;')();
    d = DICT[L];
  } else {
    const js = fs2.readFileSync(path.join(__dirname, `../../lang/${L}.js`), 'utf8');
    d = JSON.parse(js.slice(js.indexOf('{'), js.lastIndexOf('}') + 1));
  }
  return (cache[L] = d);
}
