// ▼ 振り返り画面の部品
const rvMemoPane = document.getElementById("memoPane");
const rvReviewPane = document.getElementById("reviewPane");
const rvTabMemoBtn = document.getElementById("tabMemoBtn");
const rvTabReviewBtn = document.getElementById("tabReviewBtn");
const rvWeekLabel = document.getElementById("rvWeekLabel");
const rvAuto = document.getElementById("rvAuto");
const rvLearned = document.getElementById("rvLearned");
const rvStuck = document.getElementById("rvStuck");
const rvNext = document.getElementById("rvNext");
const rvSaveBtn = document.getElementById("rvSaveBtn");
const rvMsg = document.getElementById("rvMsg");
const rvList = document.getElementById("rvList");
 
// ▼ 保存したデータを読み込む（なければ空の配列）
let reviews = JSON.parse(localStorage.getItem("reviews")) || [];
function saveReviews() {
localStorage.setItem("reviews", JSON.stringify(reviews));
}
 
// ▼ 日付まわりの道具
// 「2026-11-29」の文字を、Date に戻す
function rvParse(key) {
const p = key.split("-");
return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}
// その日を含む週の、日曜日の日付を求める
function rvWeekStart(d) {
return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
}
// 週の日曜日の文字（2026-11-29）から、「2026年11月29日 〜 12月5日」を作る
function rvLabel(startKey) {
const s = rvParse(startKey);
const e = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6);
return (
s.getFullYear() + "年" + (s.getMonth() + 1) + "月" + s.getDate() + "日 〜 " +
(e.getMonth() + 1) + "月" + e.getDate() + "日"
);
}
// 週の日曜日の文字から、土曜日の文字を求める
function rvWeekEndKey(startKey) {
const s = rvParse(startKey);
return dateKey(new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6));
}
 
// 今週（日曜日の日付の文字）。これを、保存するときの「名前札」にする
const rvThisWeek = dateKey(rvWeekStart(new Date()));
 
// ▼ 今週の、学習時間と、タスクの数を数える（自動で出す情報）
function rvCount() {
const from = rvThisWeek;
const to = rvWeekEndKey(rvThisWeek);
 
const studyMin = logs
.filter(function (l) {
return typeof l.date === "string" && l.date >= from && l.date <= to;
})
.reduce(function (sum, l) {
return sum + (l.min || 0);
}, 0);
 
// 今週が期限のタスク
const weekTasks = tasks.filter(function (t) {
return t.due && t.due >= from && t.due <= to;
});
const taskDone = weekTasks.filter(function (t) {
return t.done;
}).length;
 
return { studyMin: studyMin, taskDone: taskDone, taskTotal: weekTasks.length };
}
 
// 数字を、1行の文にする
function rvCountText(c) {
return (
"学習時間：" + fmtMin(c.studyMin) +
"　／　今週が期限のタスク：" + c.taskDone + " / " + c.taskTotal + " 件 完了"
);
}
 
// ▼ 今週の欄を、描き直す
function rvRenderThisWeek() {
rvWeekLabel.textContent = rvLabel(rvThisWeek);
rvAuto.textContent = "今週のまとめ　" + rvCountText(rvCount());
 
// すでに、今週の振り返りを保存していたら、入力欄に入れる
const mine = reviews.find(function (r) {
return r.id === rvThisWeek;
});
rvLearned.value = mine ? mine.learned : "";
rvStuck.value = mine ? mine.stuck : "";
rvNext.value = mine ? mine.next : "";
}
 
// ▼ 過去の振り返り（今週以外）を、新しい週から並べる
function rvRenderList() {
rvList.innerHTML = "";
 
const past = reviews.filter(function (r) {
return r.id !== rvThisWeek;
});
 
if (past.length === 0) {
const p = document.createElement("p");
p.className = "empty";
p.textContent = "過去の振り返りは、まだありません。";
rvList.appendChild(p);
return;
}
 
past.forEach(function (r) {
const card = document.createElement("div");
card.className = "memo";
 
const head = document.createElement("div");
head.className = "memo-head";
const title = document.createElement("b");
title.textContent = rvLabel(r.id);
head.appendChild(title);
card.appendChild(head);
 
// その週の、学習時間とタスクの数（保存したときの数字）
const stats = document.createElement("small");
stats.textContent = rvCountText({
studyMin: r.studyMin || 0,
taskDone: r.taskDone || 0,
taskTotal: r.taskTotal || 0
});
card.appendChild(stats);
 
// 3つの項目を、書いてあるものだけ出す
function section(label, text) {
if (!text) return;
const h = document.createElement("small");
h.textContent = label;
h.style.display = "block";
h.style.marginTop = "8px";
const p = document.createElement("p");
p.textContent = text;
p.style.whiteSpace = "pre-wrap"; // 改行を、そのまま見せる
p.style.margin = "2px 0 0";
card.append(h, p);
}
section("学んだこと", r.learned);
section("つまずいたこと・分からなかったこと", r.stuck);
section("来週やること", r.next);
 
rvList.appendChild(card);
});
}
 
// ▼ 「今週の振り返りを保存」が押されたとき
rvSaveBtn.addEventListener("click", function () {
const learned = rvLearned.value.trim();
const stuck = rvStuck.value.trim();
const next = rvNext.value.trim();
if (learned === "" && stuck === "" && next === "") {
rvMsg.textContent = "どれか1つは、書いてください。";
return;
}
 
const c = rvCount();
const rec = {
id: rvThisWeek, // 週の日曜日の日付。同じ週なら、上書きになる
learned: learned,
stuck: stuck,
next: next,
studyMin: c.studyMin,
taskDone: c.taskDone,
taskTotal: c.taskTotal,
updatedAt: dateKey(new Date())
};
 
const i = reviews.findIndex(function (r) {
return r.id === rvThisWeek;
});
if (i >= 0) {
reviews[i] = rec; // 書き直し
} else {
reviews.push(rec);
}
// 新しい週が上に来るように、並べ直す
reviews.sort(function (a, b) {
return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
});
saveReviews();
 
rvMsg.textContent = i >= 0 ? "今週の振り返りを、書き直しました。" : "今週の振り返りを、保存しました。";
rvRenderList();
});
 
// ▼ タブの切り替え
function rvShowTab(name) {
const isReview = name === "review";
rvMemoPane.style.display = isReview ? "none" : "";
rvReviewPane.style.display = isReview ? "" : "none";
 
rvTabMemoBtn.style.background = isReview ? "" : "#2563eb";
rvTabMemoBtn.style.color = isReview ? "" : "#fff";
rvTabReviewBtn.style.background = isReview ? "#2563eb" : "";
rvTabReviewBtn.style.color = isReview ? "#fff" : "";
 
if (isReview) {
rvRenderThisWeek(); // 開くたびに、最新の数字にする
rvMsg.textContent = "";
}
}
rvTabMemoBtn.addEventListener("click", function () {
rvShowTab("memo");
});
rvTabReviewBtn.addEventListener("click", function () {
rvShowTab("review");
});
 
// ▼ ページを開いたとき
rvRenderThisWeek();
rvRenderList();
rvShowTab("memo");
