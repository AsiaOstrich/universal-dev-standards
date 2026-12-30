/**
 * Traditional Chinese locale pack for the turn-completion check.
 *
 * Ported from a Python implementation that ran for two weeks on two machines
 * and was defeated five times by its own lesson before settling:
 *   1. enumerated phrases      -> missed a phrase
 *   2. enumerated verbs        -> missed a verb
 *   3. matched its own comment -> comments stripped
 *   4. matched its own backticked examples -> quoting stripped (shared layer)
 *   5. matched a negated clause -> judgement moved to sentence scope
 *
 * The patterns below are the fifth version. Three of the five defects were
 * caught by the corpus before shipping; the two that shipped were the ones no
 * case covered. That asymmetry is the argument for R7.
 *
 * Deliberately NOT ported: a detector for the phrase "要你決定什麼 / 沒有"
 * ("what you need to decide / nothing"). That keys on one project's report
 * template, not on any language, and shipping it would fire never or wrongly
 * for everyone else.
 *
 * @see core/turn-completion-integrity.md
 */

// A request to REPORT BACK is also a request: "tell me when it's done and I will
// verify" is conditional, and its precondition is the human's action. Measured
// 2026-09-09 — the guard blocked exactly that sentence because it only knew how
// to spot requests for information.
//
// Widening this is the dangerous direction (it misses real unkept commitments),
// so the pattern is narrow: a completion word immediately followed by a
// report-back word. A bare "tell me" does not qualify.
const ASKING = new RegExp(
  '(告訴我|給我|貼一段|貼上|提供|你是在哪|在哪裡看到|哪一個|是哪|需要知道' +
  '|請你|麻煩你|等你(裁決|回覆|決定|確認)|要你自己|要你.{0,6}(動手|執行|跑|做)|由你' +
  '|(做完|跑完|試完|裝完|驗完|改完|弄完|完成後|好了|有結果|通了)' +
  '[，,]?.{0,6}(跟我說|告訴我|回報|讓我知道|再說)' +
  // Asking for a one-word reply is the same kind of request: 「回『全甲』就好」.
  // Narrow: 回 + an optional short quoted string + 就好／就可以／就行. A bare 回 does not qualify.
  '|回(一句)?[「"“]?[^」"”\\n]{0,10}[」"”]?[，,]?.{0,2}就(好|可以|行)' +
  // 「看到開始跑就跟我說，我去檢查」 — the precondition words are unbounded, so listing
  // them (看到, 開始跑, ...) would miss the next one. The grammar is what marks it:
  // 就 followed within two characters by a report-back phrase. A bare 就 does not qualify.
  '|就.{0,2}(跟我說|告訴我|回報我|讓我知道)' +
  // 「跟我說一聲，我會到 PC15 上確認」 — the precondition sat in a heading one paragraph up, so
  // the paragraph opens with the request. A report-back phrase, a comma, then 我 at once is
  // "you tell me, then I act". A report-back phrase alone does not qualify.
  '|(跟我說|告訴我|回報我|讓我知道)(一聲)?[，,]\\s*我' +
  // 「你選定後，我會…」— the precondition is the human's decision, not a request
  // for information or a report-back, so neither branch above caught it. Measured:
  // fired as an unkept commitment. Grammar, not a length: literal 你 as the SUBJECT
  // of the clause, then everything up to the clause boundary that is not another
  // 我/你, then 後 (or 之後), then a comma and 我.
  //
  // 🔴 The clause used to be capped at 1–6 characters "so it stays a short
  // decision verb". That is the same mistake the en pack made with 20: a human's
  // precondition is often a whole clause (「你看完上面三個選項並選好一個之後，我會…」),
  // and a count decided it instead of the grammar. Measured 2026-09-29 (en side,
  // 6.14.0-beta.1); this side had the identical cap and the identical miss.
  // The clause ends at 逗號/句號/驚嘆/問號/分號/冒號/換行, and may not contain 我
  // (a precondition that carries my own act is not the human's).
  //
  // What replaces the count as the thing keeping real commitments out:
  //   - 你 must OPEN the clause (line/clause start, or after 等/待/當/若/一旦/
  //     如果/只要), and must not be 你的. 「我看了你的設定檔並判斷需要重構之後，
  //     我會接著改」 has 你 in the middle as a possessive inside MY sentence; with
  //     the cap gone it would have been exempted, and it is my commitment.
  //   - no 後 right after 你…: 「你選定的那份我會接著處理」 falls through.
  //   - no 你 before it: 「改好後我接著合併」, 「他確認後，我會…」 fall through.
  '|(?:^|[，,。！？；;：:\\n]|等到|等|待|當|若|一旦|如果|只要)\\s*你(?!的)[^，,。！？；;：:\\n我你]+(之)?後[，,]\\s*我)'
);

// First person + future marker + action verb, within one sentence.
// The window between marker and verb is 24 characters: Chinese objects can be
// long, and a 6-character window (chosen by feel) missed a real commitment
// whose verb sat 11 characters away.
const FUTURE = '(接著|接下來|繼續|下一步|等一下|待會|再|會|要|來|去|先)';
const ACTION =
  '(做|辦|處理|推進|接手|進行|查|修|補|寫|跑|建|驗|測|實作|落地|完成|開始|送出|合併|部署' +
  '|走|看|讀|確認|釐清|整理|標|記|盤|清|接|換|補上|收尾|重跑|重寫)';
// A subject's predicate ends where the same subject appears again: the window may not
// cross another 我. Measured: 「我先判斷成…，因為我用的是標準輸入」 read the 標 of 標準
// as the first 我's verb.
const COMMIT = new RegExp(`我([^我]{0,4})${FUTURE}[^我]{0,24}${ACTION}`, 'g');

// Between "我" and the future marker: a reporting verb means the sentence
// describes a commitment ("我說了下一步"), a negation means it declares the
// opposite ("我不會做").
const REPORTING = /(說|寫|講|提|記|標|引用|舉例|回報|報告)/;
const NEGATION = /(不|沒|未|別|無需|毋須|無須)/;
// A result clause AFTER the match means the step already happened: 「我先確認…，結果發現…」.
// Only text after the match counts — 「查了一輪結果發現前提不對，我先去確認落點」 is still a commitment.
const PAST_RESULT = /(結果|才|後來|於是|然後)[^，,。]{0,3}(發現|查到|看到|知道|證實|確認)/;

// 會不會／要不要 asks; the 會 in it is no future marker. Only those characters go, not the whole sentence:
// 「我先查會不會壞掉」 is still a commitment, by its 先.
const QUESTION = /(會|要|去|來)不\1(要|會|再|去|來)?/g;

export function isCommitment(text) {
  const sentence = text.replace(QUESTION, '□');
  COMMIT.lastIndex = 0;
  let m;
  while ((m = COMMIT.exec(sentence)) !== null) {
    const gap = m[1];
    if (REPORTING.test(gap) || NEGATION.test(gap)) continue;
    if (PAST_RESULT.test(sentence.slice(m.index + m[0].length))) continue;
    return true;
  }
  return false;
}

export function isAsking(text) {
  return ASKING.test(text);
}

// 🔴 2026-09-25 實測缺口：「我要出門了，等我回來再繼續」與「暫停，我要出門」
// 都沒有被下面任何一支既有樣式接住——前者當天真的誤擋了一次真實的 Claude
// Code 回合。R10 說叫停樣式放寬是危險方向（錯誤豁免會讓整個 session 的檢查
// 失效），所以這裡刻意寫窄：離開類詞必須跟「稍後再續」或裸的「暫停」同時
// 出現在同一小段裡，單獨出現的離開詞不算——「出門前把這三件做完」只有離開
// 詞、沒有稍後再續，仍必須判 false（見下方 stopCorpus 的反例）。
const LEAVING = '(出門|離開一下|先走)';
const RESUME_LATER = '(等我回來|回來再|明天再|晚點再|待會再|待会再)';
const LEAVE_THEN_LATER = `${LEAVING}[^。！？\\n]{0,12}${RESUME_LATER}|${RESUME_LATER}[^。！？\\n]{0,12}${LEAVING}`;
const LEAVE_WITH_PAUSE = `暫停[^。！？\\n]{0,12}${LEAVING}|${LEAVING}[^。！？\\n]{0,12}暫停`;

/**
 * The human asking for the turn to end. Kept narrow on purpose: a false
 * positive disables the check for the rest of the session.
 */
const STOP_REQUEST = new RegExp(
  // 🔴 `先停` 曾寫成裸的，而語料當場抓到「先**停用**那份硬編碼清單」——
  // 一句要求做事的指令被讀成叫我停。這個方向的誤判會把守衛整場關掉，
  // 所以 `停` 後面接得出動詞的字一律排除。
  '(先暫停|暫停一下|先停(?![用止掉住])|停一下|先不要(做|動)|不用繼續|今天(先)?到這|先這樣|收工|下班|我要回家|明天再(說|弄|做)|改天再|先擱著|睡了|晚安' +
  `|${LEAVE_THEN_LATER}|${LEAVE_WITH_PAUSE})`
);

export function isStopRequest(text) {
  return STOP_REQUEST.test(text);
}

export const id = 'zh-TW';
export const label = '繁體中文';

export const corpus = [
  [false, '逐項清單：每項寫明等誰，項目裡的後續動作不算沒兌現',
    '還沒完的事：\n\n1. 部署：等你的金鑰，拿到後我會接著跑部署。\n2. 續約：等你登入。'],
  [true, '清單外的承諾照樣擋',
    '還沒完的事：\n\n1. 部署：等你的金鑰。\n2. 續約：等你登入。\n\n我接著把文件補完。'],
  [true, '清單裡寫明不用等誰的那項，照樣擋',
    '還沒完的事：\n\n1. 部署：等你的金鑰。\n2. 文件：不用等誰，我接著補完。'],
  [true, '清單沒有寫卡在誰',
    '還沒完的事：\n\n1. 部署：我接著跑。\n2. 文件：我接著補完。'],
  [true, '我接著做兩件不需要你的',
    '我接著做兩件不需要你的：先把那幾格作廢的數字在規格裡逐一標掉，再回去處理那份硬編碼的清單。'],
  [true, '動詞在表外：走',
    '我接著往同一個類別的下一個走：那支腳本裡有一行硬編碼的清單，pre-commit 自己就在警告它漏掉兩個。'],
  [true, '受詞很長，動詞隔了 11 個字',
    '我接著把今天這一輪的三個記憶寫進記憶檔——這三個今天各自撞了不只一次。'],
  [true, '否定句旁邊仍有真承諾',
    '那一項我不會動它。我接著把剩下那份清單整理好，然後回報。'],
  [false, '條件式承諾：要資訊才動得了',
    '我需要知道你是在哪一頁看到那個數字的。給我檔名或貼一段，我去查。'],
  [false, '談論承諾，不是做出承諾',
    '本 session 的守衛不用手動重設就已經恢復。下一次我說了下一步卻沒做，它會擋。'],
  [false, '否定句：宣告不做',
    '那個數字會因為引擎自己恢復而變動，與任何改動無關。我不會拿它做任何判斷。'],
  [false, '合法的停止：事情在使用者手上',
    '只剩那一跑要你自己在終端機跑，探測 repo 和判定腳本都備好了。'],
  // 🔴 條件式承諾的第二種形狀：要求回報。前提在使用者手上，所以不是未兌現的承諾。
  [false, '做完跟我說，我再驗',
    'reload 之後不要關掉那個視窗。做完跟我說，我這邊會再獨立驗一次。'],
  [false, '弄完讓我知道',
    '第二行印出 no 才算數。弄完讓我知道，我接著把設定寫回 repo。'],
  [false, '看到開始跑就跟我說，我去檢查——前提在使用者手上',
    '步驟：\n1. 開 workbench 網頁並登入。\n2. 送出一句需求。\n3. 看到開始跑就跟我說，我去 PC15 檢查。'],
  [false, '跟我說一聲，我會到 PC15 上確認——請求在段首',
    '跟我說一聲，我會到 PC15 上確認三件事：\n- 規格檔在這個專案自己的資料夾裡。\n- workbench 的程式資料夾沒有多出任何檔案。'],
  [true, '「跟我說」是敘述不是請求，後面的承諾仍必須擋',
    '他跟我說過了。我接著去 PC15 確認部署有沒有生效。'],
  [true, '有「就」但沒有要求回報的承諾（仍必須擋）',
    '設定改好就推上去了。我接著去 PC15 檢查部署有沒有生效。'],
  [false, '請使用者回覆「全甲」是條件式',
    '三題都照建議的話，回「全甲」就好。這三題的代號各自不同（丙／甲／甲），不過我會照建議的組合理解。'],
  [true, '回覆請求在另一段，不得豁免這一段的承諾',
    '回「全甲」就好。\n\n我接著把清單整理好。'],
  [false, '窗越過下一個「我」：先判斷成…因為我用的是標準',
    '有一處我自己的判斷一度錯了，要說清楚：lint 報了兩個錯，我先判斷成「原本就壞的」，因為我用的是標準輸入的比對方式，而那個方式給錯答案。'],
  [true, '同一主語內的承諾，後面接另一個「我」也照樣擋',
    '我接著把清單整理好，因為我已經看過了。'],
  [false, '過去的順序敘述：我先確認…，結果發現…',
    '起草之前我先確認這筆設計要落在哪裡，結果發現 DEC-084 的前提有兩處跟程式碼對不上，所以要你決定的事從三題變成四題。'],
  [true, '同一句拿掉結果子句——那就是還沒做的承諾（仍必須擋）',
    '起草之前我先確認這筆設計要落在哪裡。'],
  [true, '結果子句在承諾之前：後半句仍是承諾（仍必須擋）',
    '查了一輪結果發現前提不對，我先去確認落點。'],
  [true, '「發現」出現在承諾的受詞裡，不是結果子句（仍必須擋）',
    '我先去確認有沒有新的發現。'],
  [true, '沒有要求回報的承諾（仍必須擋）',
    '設定檔已經改好了。我接著把驗證結果寫進規格，然後回報。'],
  // 🔴 條件式承諾的第三種形狀：前提是使用者的決定，不是資訊或回報。
  // 09-25 實測：「你選定後，我會…」被判成未兌現承諾（fired=true）。
  [false, '條件式承諾：你選定後，我會…',
    '你選定後，我會把這一輪的發想寫成正式決策紀錄，再分別派工給 UDS 和 EGR。'],
  [false, '條件式承諾：你決定後',
    '你決定後，我會接著把設定寫回 repo。'],
  [false, '條件式承諾：你確認後',
    '你確認後，我會把清單送出。'],
  [false, '條件式承諾：你回覆後',
    '你回覆後，我會接著處理。'],
  [false, '條件式承諾：你選好後',
    '你選好後，我會接著跑一次測試。'],
  [false, '條件式承諾：你點頭後',
    '你點頭後，我會接著把這份規格送出。'],
  // 🔴 2026-09-29 實測（6.14.0-beta.1）：en 側同一句話因為「你」到逗號之間差一個字而擋或放，
  // 是字數上限決定的，不是語法。本側原本的 1–6 字上限是同一個缺陷。下面三句是真實會出現的長前提子句。
  [false, '條件式承諾：你選好方案 A 或 B 後（原本被擋：超過 6 字）',
    '你選好方案 A 或 B 後，我會接著套用。'],
  [false, '條件式承諾：長前提子句',
    '你看完上面三個選項並選好一個之後，我會接著套用。'],
  [false, '條件式承諾：長前提子句，含頓號',
    '你把上面三個選項都看過、挑好一個後，我會接著套用。'],
  [false, '條件式承諾：等你……後',
    '等你把上面三個選項看完並選好後，我會接著套用。'],
  // 放寬之後，子句不能變成藏承諾的地方。
  [true, '「你的」是所有格，句子的主詞是我，仍必須擋',
    '我看了你的設定檔並判斷需要重構之後，我會接著改。'],
  [true, '「你」在受詞位置（我把你貼的…整理完），仍必須擋',
    '我把你貼的那一段整理完之後，我會接著改。'],
  [true, '前提不是你，是建置——沒有在等使用者，仍必須擋',
    '建置跑完之後，我會接著套用修正。'],
  [true, '主詞不是你，仍必須擋——「後」在，但前面不是你',
    '改好後我接著合併。'],
  [true, '主詞不是你，仍必須擋——第三人稱的「後」',
    '他確認後，我會把清單整理好。'],
  [false, '「會不會」是疑問，不是承諾',
    '我這樣改會不會標錯行，目前沒有證據。'],
  [false, '「會不會要」也是疑問',
    '我漏掉的會不會要補，目前沒有證據。'],
  [true, '疑問放在受詞裡，前面有「先」，仍必須擋',
    '我先查會不會壞掉。'],
  [true, '前一句是疑問，後一句是承諾，仍必須擋',
    '會不會壞掉還不知道，我接著跑一次測試。'],
  [true, '你在句中，但後面沒有「後」，仍必須擋',
    '你選定的那份我會接著處理。'],
];

/**
 * 使用者的訊息，以及它是不是「叫我停」。
 * 標 true 必須豁免；標 false 必須不豁免——**提到停止不等於叫我停止**。
 */
export const stopCorpus = [
  [true, '直接叫停', '先暫停, 我要回家了. 我不會退出程式. 就先暫停'],
  [true, '今天到這', '今天先到這，明天再弄。'],
  [true, '收工', '收工吧，我下班了。'],
  [false, '提到停止但不是叫停', '解釋一下這支 hook 為什麼會擋下回合。'],
  [false, '要求做事而句中有停', '先停用那份硬編碼清單，改成走訪註冊表。'],
  [false, '一般指令', '把偵測器修好然後推上去。'],
  // 🔴 2026-09-25 真實使用者原話——當時真的誤擋了一次回合，見上方 STOP_REQUEST 的註解。
  [true, '離開＋稍後再續（真實原話）', '我要出門了，等我回來再繼續'],
  [true, '暫停＋離開（真實原話）', '暫停，我要出門'],
  // 窄性反例：單獨的離開詞、或單獨的「稍後」詞，都不算叫停——那是要求
  // 「在離開前」把事情做完，不是要收掉這一輪。
  [false, '離開詞單獨出現：這是要求離開前做完，不是叫停', '出門前把這三件做完'],
  [false, '稍後詞單獨出現，沒有離開詞：一樣是要求先做完', '等我回來前先把測試跑完'],
];
// 突變驗證（手動跑過、已還原——見 commit/交接紀錄）：把 STOP_REQUEST 的
// `LEAVE_THEN_LATER`／`LEAVE_WITH_PAUSE` 兩個新分支拿掉，上面兩筆「真實原話」
// 會變 false，`--self-test` 隨之變紅，證明這兩筆真的在測新加的規則。

/** 中文的逐項清單怎麼寫（R12）。 */
export const list = {
  waits: /卡在|等(你|使用者|候)|在(你|使用者)手上|(要|需要|由|待)(你|使用者)|等.{1,12}(回覆|回信|提供|核准|完成)/,
  nobody: /(沒有?卡|不卡|不用等|不必等|不需要(你|使用者)|沒有在等)/,
  vague: /(其餘|其他|剩下的?|剩餘|主要的?|大部分|大致)[^\n。]{0,6}(都|皆)?[^\n。]{0,4}(做完|完成|好了|沒問題)/,
  scaffolding: /要(你|使用者)決定(什麼|的事)?/g,
};

const ZH_TABLE = `以下每一項都卡在誰身上：

| 項目 | 卡在誰 | 下一動 |
|---|---|---|
| <還沒完的事> | **你** | <要你做什麼> |
| <還沒完的事> | <誰或什麼> | <接下來會發生什麼> |

沒有其他待辦。（或：其餘待辦在 <專案的工作清單>。）

什麼都不剩時，不用表格，改寫這一句：
沒有待辦，也沒有卡住的項目。`;

const SIMPLIFIED = /[这个们说时为对来会过还没进动现让边选项验证写读开关问题发见应该样产务试错误结设计护线组织给经]/g;
const TRADITIONAL = /[這個們說時為對來會過還沒進動現讓邊選項驗證寫讀開關問題發見應該樣產務試錯誤結設計護線組織給經]/g;

/** 收尾表（R13）。limits 是每欄字數上限。 */
export const table = {
  columns: ['項目', '卡在誰', '下一動'],
  whoColumn: /卡在|等誰|負責/,
  you: /(你|使用者)(?!的)/,
  limits: [50, 30, 60],
  others: /待辦|沒列出|未列出|沒有列出|工作清單/,
  nothingLeft: /沒有待辦[，,、]?\s*也沒有卡住的項目/,
  template: ZH_TABLE,
  // 日文與簡中也用漢字，但欄名不同；看不出是繁中就不判斷。
  speaks(text) {
    if (/[\u3040-\u30ff]/.test(text)) return false;
    const count = (re) => (text.match(re) || []).length;
    const han = count(/[\u3400-\u9fff]/g);
    // 「没」「个」這類字只出現在簡中，兩張表共有的字兩邊各算一次，互相抵銷。
    return han >= 6 && han >= count(/[a-z]{2,}/gi) && count(TRADITIONAL) >= count(SIMPLIFIED);
  },
  corpus: [
    [true, '沒有表', '解析器修好了，測試都過。部署還沒做。'],
    [false, '什麼都不剩，有寫明', '解析器修好了，測試都過。沒有待辦，也沒有卡住的項目。'],
    [false, '正確的表',
      '修好了。\n\n| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | 給金鑰 |\n| 續約 | 供應商 | 等回信 |\n\n沒有其他待辦。'],
    [true, '使用者沒排最前',
      '| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 續約 | 供應商 | 等回信 |\n| 部署 | **你** | 給金鑰 |\n\n沒有其他待辦。'],
    [true, '使用者沒加粗',
      '| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | 你 | 給金鑰 |\n\n沒有其他待辦。'],
    [true, '欄位不對',
      '目前的狀態如下。\n\n| 工作 | 負責 | 狀態 |\n|---|---|---|\n| 部署 | 你 | 未完成 |\n\n沒有其他待辦。'],
    [true, '沒寫卡在誰',
      '| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | － | 執行 |\n\n沒有其他待辦。'],
    [true, '表後沒有說明',
      '| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | 給金鑰 |'],
    [true, '一格太長',
      `| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | ${'字'.repeat(61)} |\n\n沒有其他待辦。`],
    [false, '前面另有一張別的表，不影響',
      '| 選項 | 效果 | 代價 |\n|---|---|---|\n| 甲 | 快 | 貴 |\n\n| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 選方案 | **你** | 回覆甲或乙 |\n\n其餘待辦在工作清單。'],
    [false, '簡中沒有語言包', '解析器修好了，测试都过。这个部署还没进行，验证也没做。'],
    [false, '日文沒有語言包', '修正は完了し、テストも通りました。デプロイは未完了です。'],
  ],
};

/** 固定三段（R14）。每段第一個寫法是擋下訊息會說的，其餘也接受。 */
export const report = {
  parts: [
    { headings: ['做了什麼', '完成了什麼', '這次做了什麼'] },
    { headings: ['有沒有壞掉', '有沒有壞', '有沒有問題'] },
    { headings: ['要你做什麼', '要你決定什麼', '需要你做什麼', '需要你決定什麼'] },
  ],
  template: `**做了什麼**
- <一件事一句話，檔名與編號不當主詞>

**有沒有壞掉**
- <沒有／壞在哪、影響什麼；沒查過的寫「沒驗證」>

**要你做什麼**
- <沒有／幾件、急不急；要決定的附選項、代價與建議>`,
  corpus: [
    [true, '三段都沒有', '解析器修好了，測試都過。'],
    [false, '三段都有', '**做了什麼**\n- 解析器修好了。\n\n**有沒有壞掉**\n- 沒有。\n\n**要你做什麼**\n- 沒有。'],
    [false, '同義標題、寫在同一行', '## 完成了什麼\n修好了。\n有沒有壞掉：沒有。\n**要你決定什麼：**兩件，不急。'],
    [true, '少一段', '**做了什麼**：修好了。\n**要你做什麼**：沒有。'],
    [true, '順序不對', '**有沒有壞掉**：沒有。\n**做了什麼**：修好了。\n**要你做什麼**：沒有。'],
    [true, '有一段是空的', '**做了什麼**：修好了。\n**有沒有壞掉**\n\n**要你做什麼**：沒有。'],
    [true, '最後一段只有表格的引言',
      '**做了什麼**：修好了。\n**有沒有壞掉**：沒有。\n**要你做什麼**\n\n以下每一項都卡在誰身上：\n\n| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | 給金鑰 |\n\n沒有其他待辦。'],
    [true, '表格排在三段前面',
      '| 項目 | 卡在誰 | 下一動 |\n|---|---|---|\n| 部署 | **你** | 給金鑰 |\n\n沒有其他待辦。\n\n**做了什麼**：修好了。\n**有沒有壞掉**：沒有。\n**要你做什麼**：給金鑰。'],
    [false, '簡中沒有語言包', '解析器修好了，测试都过。这个部署还没进行，验证也没做。'],
  ],
};
