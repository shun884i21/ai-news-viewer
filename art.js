// 記事の挿絵。話題をキーワードで判定し、カード色（--f/--d/--l）に合わせたSVGを返す。
const TOPICS = {
  chip: ["半導体", "チップ", "gpu", "エヌビディア", "nvidia", "tsmc", "メモリ", "hbm", "インテル", "amd", "サムスン", "ハイニックス", "asml", "輸出規制"],
  law: ["法案", "規制", "議会", "提訴", "訴訟", "裁判", "判決", "大統領", "政府", "政権", "州知事", "上院", "下院", "法律", "当局", "eu", "司法", "国防", "独占禁止"],
  money: ["資金", "調達", "評価額", "ipo", "上場", "買収", "出資", "投資", "株", "億ドル", "兆ドル", "売上", "収益", "決算", "料金", "値上げ", "値下げ"],
  security: ["セキュリティ", "攻撃", "ハッカー", "ハッキング", "脆弱性", "サイバー", "流出", "漏えい", "不正", "詐欺", "乗っ取", "マルウェア", "暗号"],
  robot: ["ロボット", "ヒト型", "ロボティクス", "人型", "ドローン"],
  car: ["自動運転", "ロボタクシー", "waymo", "ウェイモ", "テスラ", "車両", "自動車"],
  energy: ["データセンター", "電力", "原発", "原子力", "発電", "エネルギー", "冷却", "環境負荷", "サーバー"],
  code: ["コーディング", "コード", "開発者", "プログラ", "github", "cursor", "ソフトウェア", "codex", "オープンソース"],
  science: ["科学", "医療", "創薬", "病", "治療", "研究成果", "数学", "生物", "臨床", "宇宙", "物理"],
  media: ["動画", "画像", "映画", "音楽", "著作権", "クリエイター", "youtube", "写真", "ディープフェイク", "ゲーム", "sora"],
  people: ["雇用", "従業員", "人員", "解雇", "採用", "辞職", "辞任", "退社", "就任", "移籍", "労働", "組合", "学校", "教育", "子ども", "学生"],
  device: ["スマートフォン", "iphone", "アップル", "apple", "siri", "端末", "メガネ", "グラス", "android", "ウェアラブル"],
  chat: ["新モデル", "モデル", "chatgpt", "gemini", "claude", "チャットボット", "アシスタント", "エージェント", "検索", "gpt"],
};

function rankTopics(it) {
  const t = (it.title || "").toLowerCase(), s = (it.summary || "").toLowerCase();
  return Object.entries(TOPICS)
    .map(([k, words]) => [k, words.reduce((n, w) => n + (t.includes(w) ? 3 : 0) + (s.includes(w) ? 1 : 0), 0)])
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

// 同じ日の中では、できるだけ違う挿絵になるように割り当てる
function assignTopics(items) {
  const used = new Set();
  return items.map((it) => {
    const r = rankTopics(it);
    const k = r.find((x) => !used.has(x)) || (used.has("world") ? r[0] : "") || "world";
    used.add(k);
    return k;
  });
}

const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const W = "#fff", K = "#1c2140", Y = "#ffd84d", F = "var(--f)", D = "var(--d)", L = "var(--l)";

const ART = {
  chip: () => `
    <g stroke="${L}" stroke-width="5" fill="none">
      <path d="M0 60h110l40 30h40M0 100h150M0 145h100l45-25h50M400 50h-70l-35 30h-40M400 100h-120M400 150h-60l-40-30h-40"/>
    </g>
    <g fill="${W}"><circle cx="110" cy="60" r="7"/><circle cx="100" cy="145" r="7"/><circle cx="330" cy="50" r="7"/><circle cx="340" cy="150" r="7"/></g>
    <g fill="${Y}">${rep(5, (i) => `<rect x="${161 + i * 22}" y="28" width="10" height="150" rx="3"/><rect x="135" y="${54 + i * 22}" width="150" height="10" rx="3"/>`)}</g>
    <rect x="150" y="43" width="120" height="120" rx="14" fill="${K}"/><path d="M150 149V57a14 14 0 0 1 14-14h92z" fill="#343b68"/>
    <rect x="180" y="73" width="60" height="60" rx="8" fill="${W}"/><path d="M210 82l6 15 15 6-15 6-6 15-6-15-15-6 15-6z" fill="${F}"/>`,
  law: () => `
    <circle cx="205" cy="92" r="82" fill="${L}"/>
    <path d="M205 22l110 48H95z" fill="${W}"/><path d="M205 22l110 48H205z" fill="#e4e6f4"/><circle cx="205" cy="54" r="9" fill="${Y}"/>
    <rect x="103" y="70" width="204" height="12" fill="${K}"/>
    ${rep(5, (i) => `<rect x="${113 + i * 41}" y="82" width="20" height="66" fill="${W}"/><rect x="${125 + i * 41}" y="82" width="8" height="66" fill="#cfd3ea"/>`)}
    <rect x="95" y="148" width="220" height="12" fill="${W}"/><rect x="80" y="160" width="250" height="14" fill="#e4e6f4"/><rect x="62" y="174" width="286" height="30" fill="${D}"/>`,
  money: () => `
    <path d="M40 200V150l70-30 60 14 80-64 70 10 80-60v180z" fill="${L}"/>
    ${[[92, 3], [160, 5], [228, 7]].map(([x, n]) => rep(n, (i) => `<g transform="translate(${x} ${172 - i * 17})"><ellipse cx="0" cy="10" rx="31" ry="10" fill="#e0a500"/><rect x="-31" width="62" height="10" fill="#e0a500"/><ellipse rx="31" ry="10" fill="${Y}"/><ellipse rx="20" ry="6" fill="#ffeb9c"/></g>`)).join("")}
    <path d="M272 118l54-54M288 58h42v42" fill="none" stroke="${W}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
  security: () => `
    <circle cx="200" cy="102" r="92" fill="${D}"/><circle cx="200" cy="102" r="70" fill="${L}"/>
    <path d="M200 26c24 16 46 21 68 22 2 62-18 104-68 130-50-26-70-68-68-130 22-1 44-6 68-22z" fill="${W}"/>
    <path d="M200 26c24 16 46 21 68 22 2 62-18 104-68 130z" fill="#dfe2f3"/>
    <path d="M180 96V82a20 20 0 0 1 40 0v14" fill="none" stroke="${K}" stroke-width="9"/><rect x="168" y="94" width="64" height="48" rx="9" fill="${K}"/>
    <circle cx="200" cy="113" r="7" fill="${Y}"/><rect x="197" y="115" width="6" height="16" rx="3" fill="${Y}"/>`,
  robot: () => `
    <circle cx="200" cy="112" r="94" fill="${L}"/>
    <path d="M120 200c0-34 30-48 80-48s80 14 80 48z" fill="${K}"/><rect x="182" y="132" width="36" height="26" fill="#8f95b8"/>
    <rect x="196" y="22" width="8" height="26" fill="${K}"/><circle cx="200" cy="20" r="10" fill="${Y}"/>
    <rect x="136" y="46" width="128" height="94" rx="28" fill="${W}"/><path d="M200 46h36a28 28 0 0 1 28 28v38a28 28 0 0 1-28 28h-36z" fill="#e2e5f5"/>
    <rect x="122" y="76" width="16" height="34" rx="8" fill="${D}"/><rect x="262" y="76" width="16" height="34" rx="8" fill="${D}"/>
    <rect x="152" y="66" width="96" height="46" rx="20" fill="${K}"/><circle cx="180" cy="89" r="10" fill="${Y}"/><circle cx="220" cy="89" r="10" fill="${Y}"/>
    <path d="M184 124q16 10 32 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
  car: () => `
    <path d="M0 200V84h40V58h46v26h30V40h52v60h40V66h44v30h40V48h52v36h56v116z" fill="${L}"/>
    <rect y="164" width="400" height="36" fill="${K}"/><path d="M20 183h50M110 183h50M240 183h50M330 183h50" stroke="${Y}" stroke-width="5"/>
    <path d="M150 74q50-34 100 0" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 162v-28q2-14 24-17l24-28q6-7 16-7h74q10 0 18 8l24 26q28 4 30 22v24z" fill="${W}"/><path d="M100 162v-16h210v16z" fill="#d9dcef"/>
    <path d="M158 114l16-20h26v20zM210 94h24q6 0 10 5l14 15h-48z" fill="${K}"/><rect x="192" y="70" width="26" height="12" rx="4" fill="${D}"/>
    <g fill="${K}"><circle cx="148" cy="164" r="21"/><circle cx="264" cy="164" r="21"/></g><g fill="#aeb4d2"><circle cx="148" cy="164" r="9"/><circle cx="264" cy="164" r="9"/></g>`,
  energy: () => `
    <rect y="172" width="400" height="28" fill="${D}"/>
    ${rep(4, (i) => `<g transform="translate(${36 + i * 62} ${i % 2 ? 40 : 54})"><rect width="54" height="140" rx="6" fill="${i % 2 ? K : "#343b68"}"/>${rep(5, (j) => `<rect x="8" y="${12 + j * 21}" width="38" height="13" rx="3" fill="#59608f"/><circle cx="40" cy="${18.5 + j * 21}" r="3" fill="${(i + j) % 3 ? "#7ff0c0" : Y}"/>`)}</g>`)}
    <circle cx="324" cy="98" r="58" fill="${L}"/><path d="M336 36l-46 70h30l-10 54 50-74h-32z" fill="${Y}"/><path d="M328 86h32l-50 74 10-54z" fill="#f2b705"/>`,
  code: () => `
    <circle cx="200" cy="96" r="90" fill="${L}"/>
    <rect x="104" y="30" width="192" height="126" rx="12" fill="${K}"/><rect x="114" y="40" width="172" height="106" rx="5" fill="#2b3160"/>
    <g stroke-width="8" stroke-linecap="round"><path d="M130 60h40" stroke="${Y}"/><path d="M184 60h56" stroke="${W}"/><path d="M146 80h66" stroke="#ff9db9"/><path d="M146 100h34" stroke="${W}"/><path d="M194 100h62" stroke="#7fd6ff"/><path d="M130 122h52" stroke="${Y}"/></g>
    <path d="M76 158h248l16 18q0 8-10 8H70q-10 0-10-8z" fill="${W}"/><path d="M60 176h280q0 8-10 8H70q-10 0-10-8z" fill="#c9cde6"/>`,
  science: () => `
    <circle cx="190" cy="100" r="88" fill="${L}"/>
    <path d="M168 24h48v52l50 86q8 20-14 22H132q-22-2-14-22l50-86z" fill="${W}"/><path d="M146 114h92l28 48q8 20-14 22H132q-22-2-14-22z" fill="${D}"/><path d="M192 114h46l28 48q8 20-14 22h-60z" fill="${K}" opacity=".18"/>
    <rect x="158" y="18" width="68" height="13" rx="6" fill="${K}"/>
    <g fill="${Y}"><circle cx="168" cy="152" r="10"/><circle cx="204" cy="136" r="7"/><circle cx="222" cy="162" r="12"/></g><g fill="${W}"><circle cx="286" cy="58" r="12"/><circle cx="312" cy="92" r="8"/><circle cx="300" cy="28" r="6"/></g>`,
  media: () => `
    <rect x="44" y="40" width="190" height="126" rx="12" fill="${L}" transform="rotate(-7 139 103)"/>
    <g transform="rotate(4 220 104)"><rect x="112" y="34" width="216" height="140" rx="14" fill="${W}"/><rect x="124" y="46" width="192" height="116" rx="6" fill="#8bd3f7"/>
    <circle cx="276" cy="78" r="15" fill="${Y}"/><path d="M124 156l52-60 40 40 26-22 74 44v4H124z" fill="${D}"/><path d="M124 162v-14l40-24 60 38z" fill="${K}"/></g>
    <circle cx="216" cy="106" r="31" fill="${W}"/><path d="M206 90l27 16-27 16z" fill="${K}"/>`,
  people: () => `
    <rect y="176" width="400" height="24" fill="${D}"/>
    ${[[112, L, K, "#ffd9bd"], [288, L, "#6b3f2a", "#e9b48c"]].map(([x, c, h, s]) => `<path d="M${x - 50} 200c0-46 20-62 50-62s50 16 50 62z" fill="${c}"/><circle cx="${x}" cy="102" r="31" fill="${s}"/><path d="M${x - 33} 102a33 33 0 0 1 66 0q-26-2-36-18-8 16-30 18z" fill="${h}"/>`).join("")}
    <path d="M134 200c0-60 26-76 66-76s66 16 66 76z" fill="${W}"/><path d="M186 124h28l-14 44z" fill="${Y}"/><circle cx="200" cy="80" r="40" fill="#f6c9a3"/><path d="M158 82c-6-60 90-62 84 0q-12-26-34-28-30 0-50 28z" fill="${K}"/>`,
  device: () => `
    <circle cx="200" cy="100" r="88" fill="${L}"/>
    <g transform="rotate(-9 200 100)"><rect x="150" y="10" width="100" height="184" rx="18" fill="${K}"/><rect x="158" y="18" width="84" height="168" rx="11" fill="${W}"/><rect x="184" y="23" width="32" height="8" rx="4" fill="${K}"/>
    <rect x="168" y="44" width="64" height="44" rx="9" fill="${D}"/>${rep(6, (i) => `<rect x="${168 + (i % 3) * 23}" y="${98 + Math.floor(i / 3) * 25}" width="18" height="18" rx="5" fill="${[Y, F, K, F, K, Y][i]}"/>`)}</g>`,
  chat: () => `
    <path d="M60 40h150q18 0 18 18v52q0 18-18 18H112l-34 28v-28H60q-18 0-18-18V58q0-18 18-18z" fill="${L}"/>
    <path d="M172 58h160q20 0 20 20v58q0 20-20 20h-14v32l-38-32H172q-20 0-20-20V78q0-20 20-20z" fill="${W}"/>
    <path d="M206 76l8 21 21 8-21 8-8 21-8-21-21-8 21-8z" fill="${D}"/><g stroke="${K}" stroke-width="8" stroke-linecap="round"><path d="M250 92h76M250 112h54"/></g>
    <circle cx="342" cy="44" r="13" fill="${Y}"/>`,
  world: () => `
    <circle cx="200" cy="100" r="78" fill="${W}"/><path d="M200 22a78 78 0 0 1 0 156z" fill="#dfe3f5"/>
    <path d="M146 60q22-22 46-16l-6 22 14 14-24 12-6 26-22-14q-14-22-2-44zM214 92l36-8 20 18-6 32-30 24-12-28-14-16zM222 44l26 8-10 12-18-4z" fill="${D}"/>
    <ellipse cx="200" cy="100" rx="128" ry="34" transform="rotate(-18 200 100)" fill="none" stroke="${Y}" stroke-width="6"/><circle cx="318" cy="52" r="12" fill="${K}"/><circle cx="84" cy="146" r="8" fill="${K}"/>`,
};

const artSvg = (topic) =>
  `<svg class="art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(ART[topic] || ART.world)()}</svg>`;
