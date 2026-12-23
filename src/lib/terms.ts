import type { L10n } from "../i18n/ui";
import type { SequenceId } from "./sequences";

export interface Term {
  word: L10n;
  meaning: L10n;
}

const same = (word: string, en: string, ja: string): Term => ({
  word: { en: word, ja: word },
  meaning: { en, ja },
});
const term = (word: L10n, en: string, ja: string): Term => ({ word, meaning: { en, ja } });

/** Words a chapter's diagram uses, explained before the diagram. */
export const terms: Record<SequenceId, Term[]> = {
  overview: [
    term(
      { en: "frame", ja: "フレーム" },
      "one unit of data on the connection, such as SEND or ACK",
      "接続の上を流れるデータのひとまとまり。SEND や ACK など",
    ),
    same(
      "ACK",
      'short for acknowledgement: "got it"',
      "acknowledgement の略。「受け取った」の返事",
    ),
    same(
      "seq",
      "the number the server gives each message in a chat",
      "サーバーがチャットの中のメッセージに振る通し番号",
    ),
    same(
      "clientMsgId",
      "the ID the phone gives a message before the server has seen it",
      "サーバーに届く前に、端末がメッセージに付けておく ID",
    ),
    same("RPC", "a call from one server to another", "サーバーから別のサーバーを呼び出すこと"),
    term(
      { en: "ciphertext", ja: "ciphertext" },
      "the message after encryption (chapter 5)",
      "暗号化したあとの本文 (第 5 章)",
    ),
  ],
  connection: [
    same(
      "TCP",
      "the two-way connection most internet traffic runs on",
      "インターネットの通信の多くが使う、双方向の接続",
    ),
    same(
      "TLS",
      "encryption on top of TCP, the same as in https",
      "TCP の上に重ねる暗号化。https と同じもの",
    ),
    same(
      "TTL",
      "how long an entry stays valid before it expires",
      "登録した情報が有効な時間。過ぎると消える",
    ),
    same(
      "NAT",
      "carrier equipment that lets many phones share one public address",
      "1 つのグローバルアドレスを多くの端末で共有する、通信会社側の仕組み",
    ),
    term(
      { en: "session table", ja: "セッション表" },
      "who is connected right now, and to which gateway",
      "いま誰がどのゲートウェイにつながっているかの表",
    ),
  ],
  retry: [
    same(
      "ACK",
      'the server\'s "got it", as in chapter 1',
      "サーバーからの「受け取った」。第 1 章と同じ",
    ),
    term(
      { en: "outbox", ja: "送信待ちキュー" },
      "messages the phone has not had an ACK for yet",
      "まだ ACK が返ってきていないメッセージを、端末に並べておく場所",
    ),
    term(
      { en: "dedup", ja: "重複検知" },
      "short for deduplication: spotting a message that is already stored",
      "すでに保存したメッセージかどうかを見分けること",
    ),
  ],
  offline: [
    same(
      "APNs / FCM",
      "the push services run by Apple and by Google",
      "Apple と Google がそれぞれ動かしているプッシュ通知サービス",
    ),
    term(
      { en: "payload", ja: "ペイロード" },
      "the data carried inside a notification",
      "通知に載せて運ぶデータ",
    ),
    term(
      { en: "cursor", ja: "カーソル" },
      "the latest seq a phone holds: its bookmark in the chat",
      "端末が持っている最新の seq。チャットに挟んだしおり",
    ),
    same("SYNC", '"send me everything after my cursor"', "「カーソルより後ろを全部ください」"),
  ],
  e2ee: [
    term(
      { en: "public / private key", ja: "公開鍵 / 秘密鍵" },
      "a matching pair: one is safe to show anyone, the other stays secret",
      "対になった 2 つの鍵。片方は誰に見せてもよく、もう片方は秘密にする",
    ),
    same(
      "ECDH",
      "a way for two sides to work out the same secret without sending it",
      "秘密の値を送らずに、両側で同じ値を計算する方法",
    ),
    same(
      "AES-GCM",
      "a cipher that also detects tampering",
      "暗号化と改ざんの検知を同時に行う暗号方式",
    ),
    term(
      { en: "ct", ja: "ct" },
      "ciphertext: the scrambled message",
      "ciphertext の略。暗号化したあとの本文",
    ),
    same(
      "KDF",
      "key derivation function: turns that secret into a usable key",
      "鍵導出関数。計算した秘密の値から、実際に使う鍵を作る",
    ),
  ],
  group: [
    same(
      "fan-out",
      "turning one message into a delivery for every member",
      "1 通のメッセージを、メンバー全員への配送に広げること",
    ),
    term(
      { en: "worker", ja: "ワーカー" },
      "a server process that does queued jobs in the background",
      "キューに積まれた仕事を裏で片付けるサーバー側の処理",
    ),
    same("E2EE", "end-to-end encryption (chapter 5)", "エンドツーエンド暗号化 (第 5 章)"),
  ],
  media: [
    same(
      "CDN",
      "copies of files kept in many places, so you fetch from a nearby one",
      "ファイルの写しを各地に置き、近くから配る仕組み",
    ),
    term(
      { en: "signed URL", ja: "署名付き URL" },
      "a link that lets whoever holds it upload this file, for a short time only",
      "持っている人だけが、短い時間だけこのファイルをアップロードできるリンク",
    ),
    same(
      "blob",
      "the encrypted file, as one opaque lump of bytes",
      "暗号化したファイル。中身のわからないひとかたまりのデータ",
    ),
    same(
      "SHA-256",
      "a short fingerprint of a file; change the file and it changes",
      "ファイルの短い「指紋」(ハッシュ)。中身が変われば値も変わる",
    ),
  ],
};
