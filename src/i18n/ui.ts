export const LANGS = ["en", "ja"] as const;
export type Lang = (typeof LANGS)[number];
export type L10n = Record<Lang, string>;

export const NATIVE_NAME: Record<Lang, string> = { en: "English", ja: "日本語" };

export const ui = {
  siteTitle: { en: "How chat apps work", ja: "チャットアプリのしくみ" },
  siteDescription: {
    en: "Follow one chat message from the send button to a read receipt, hop by hop, with step-through sequence diagrams.",
    ja: "送信ボタンから既読がつくまで、1 通のメッセージが通る道をシーケンス図で 1 ステップずつ追う。",
  },
  heroTitle: { en: "Sent, delivered, read.", ja: "既読が\nつくまで" },
  heroLede: {
    en: "You tap send, a bubble appears on someone else's screen, and a moment later yours says Read. Getting it there takes a fraction of a second. This is what travels between the phones and the servers in that time, one step at a time.",
    ja: "「送信」を押すと相手の画面に吹き出しが出て、しばらくすると「既読」がつく。相手の端末に届くまでは 1 秒もかからない。その間に端末とサーバーを何が行き来しているのかを、1 ステップずつ追っていく。",
  },
  toc: { en: "Contents", ja: "目次" },
  diagram: { en: "Sequence diagram", ja: "シーケンス図" },
  step: { en: "Step", ja: "ステップ" },
  prev: { en: "Previous step", ja: "前のステップ" },
  next: { en: "Next step", ja: "次のステップ" },
  restart: { en: "Back to the first step", ja: "最初のステップへ" },
  play: { en: "Play", ja: "再生" },
  pause: { en: "Pause", ja: "一時停止" },
  wire: { en: "What gets sent", ja: "流れるデータ" },
  stored: { en: "What gets stored", ja: "保存される内容" },
  query: { en: "The query", ja: "問い合わせの中身" },
  calc: { en: "The calculation", ja: "計算の中身" },
  terms: { en: "Words in this chapter", ja: "この章に出てくる言葉" },
  legendTitle: { en: "How to read the diagrams", ja: "図の読み方" },
  legendWho: { en: "Colour shows who is talking", ja: "色は「誰が話しているか」" },
  speakers: {
    en: "A, the sender|B, the recipient|C, also in the group|the app's own servers|services run by other companies",
    ja: "送る側の A|受け取る側の B|グループにいる C|アプリのサーバー|他社のサービス",
  },
  legendHow: { en: "The line shows how", ja: "線は「どう伝えるか」" },
  legend: {
    en: "sends or asks|gets an answer back|the server speaks first, without being asked|sent, but never arrives|work done inside one box",
    ja: "送る・頼む|返事が戻る|頼まれなくてもサーバーから送る|送ったが途中で消えた|箱の中での処理",
  },
  keys: {
    en: "Step with the buttons or the ← → keys, or pick any step from the list or the diagram. An outlined bubble is a step you haven't reached yet. After chapter 2 the gateway is left out to keep the diagrams small; everything between a phone and a server still passes through it.",
    ja: "ボタンか ← → キーで 1 つずつ進む。一覧や図から好きなステップに飛んでもいい。枠だけの吹き出しは、まだ進んでいないステップ。第 3 章からは図を小さくするためにゲートウェイを省くが、端末とサーバーのやりとりは実際にはすべてここを通る。",
  },
  sources: { en: "Sources", ja: "出典" },
  footer: {
    en: "Protocol names, fields and numbers in the diagrams are invented for illustration. Statements about real apps come from the cited sources and are as of 22 November 2026.",
    ja: "図中のプロトコル・フィールド名・数値は説明のための架空のもの。実在のアプリについての記述は各出典によるもので、2026 年 11 月 22 日時点の内容。",
  },
  editOnGitHub: { en: "Source on GitHub", ja: "GitHub でソースを見る" },
  license: {
    en: "Text and diagrams CC BY 4.0, code MIT.",
    ja: "文章と図は CC BY 4.0、コードは MIT。",
  },
  skip: { en: "Skip to content", ja: "本文へスキップ" },
} satisfies Record<string, L10n>;

export type UiKey = keyof typeof ui;

export function tr(lang: Lang, key: UiKey): string {
  return ui[key][lang];
}

export function list(lang: Lang, key: UiKey): string[] {
  return tr(lang, key).split("|");
}

export function pick(lang: Lang, v: string | L10n): string {
  return typeof v === "string" ? v : v[lang];
}
