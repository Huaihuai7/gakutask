// ▼ 統計画面の部品
const ring = document.getElementById("ring");
const ringText = document.getElementById("ringText");
const ringSub = document.getElementById("ringSub");
const statGrid = document.getElementById("statGrid");
const catStats = document.getElementById("catStats");
const priStats = document.getElementById("priStats");
// 学習時間グラフの部品
const timeStats = document.getElementById("timeStats");
const timeWeekBtn = document.getElementById("timeWeekBtn");
const timeMonthBtn = document.getElementById("timeMonthBtn");
 
// ▼ Date を「2026-11-19」の形の文字に変える（タスクの期限と同じ形）
function ymd(d) {
return d.getFullYear() + "-" +
String(d.getMonth() + 1).padStart(2, "0") + "-" +
String(d.getDate()).padStart(2, "0");
}
 
const today = ymd(new Date());
const in7 = new Date();
in7.setDate(in7.getDate() + 7);
const limit = ymd(in7); // 7日後の日付
 
// ▼ 「ラベル　■■■□□　完了数/全体」の1行を作る
function barRow(label, done, total, cat) {
const rate = total === 0 ? 0 : Math.round((done / total) * 100);
return (
'<div class="bar-row">' +
"<em>" + label + "</em>" +
'<div class="bar-track"><div class="bar-fill"' +
(cat ? ' data-cat="' + cat + '"' : "") +
' style="width:' + rate + '%"></div></div>' +
"<span>" + done + "/" + total + "</span>" +
"</div>"
);
}
 
// ▼ 全体の数字を計算する
const total = tasks.length;
const done = tasks.filter(function (t) { return t.done; }).length;
const rate = total === 0 ? 0 : Math.round((done / total) * 100);
 
const overdue = tasks.filter(function (t) {
return !t.done && t.due && t.due < today; // 未完了で、期限が過ぎている
}).length;
 
const soon = tasks.filter(function (t) {
return !t.done && t.due && t.due >= today && t.due <= limit; // 今日から7日以内が期限
}).length;
 
// ▼ 円グラフ（--p に、進捗率の数字を入れる。CSSが円の長さを決める）
ring.style.setProperty("--p", rate);
ringText.textContent = rate + "%";
ringSub.textContent =
total === 0 ? "タスクを追加すると、ここに表示されます。" : done + " / " + total + " 件 完了";
 
// ▼ 4つの数字
const cards = [
["未完了", total - done],
["期限切れ", overdue],
["今後7日の期限", soon],
["メモの数", memos.length]
];
statGrid.innerHTML = cards
.map(function (c) {
return "<div><small>" + c[0] + "</small><b>" + c[1] + "</b></div>";
})
.join("");
 
// ▼ 学習時間のグラフ ------------------------------------
 
let timeMode = "week"; // いまの表示（"week" か "month"）
 
// 分を「1時間30分」「45分」の形にする
function fmtTime(m) {
if (m >= 60) return Math.floor(m / 60) + "時間" + (m % 60) + "分";
return m + "分";
}
 
// 日付が prefix で始まる学習記録の「分」を、全部足す
// （prefix が "2026-11-29" なら1日分、"2026-11" なら1か月分）
function sumLogs(prefix) {
return logs
.filter(function (l) {
return typeof l.date === "string" && l.date.indexOf(prefix) === 0;
})
.reduce(function (sum, l) {
return sum + (l.min || 0);
}, 0);
}
 
// 「週別」「月別」ボタンの色を、いまの表示に合わせる
function paintTimeButtons() {
function paint(btn, active) {
btn.style.background = active ? "#2563eb" : "";
btn.style.color = active ? "#fff" : "";
}
paint(timeWeekBtn, timeMode === "week");
paint(timeMonthBtn, timeMode === "month");
}
 
function renderTime() {
paintTimeButtons();
 
// 表示する行を作る（label: 表示する名前、prefix: 日付の頭の文字、min: 分）
const rows = [];
if (timeMode === "week") {
// 直近7日間（今日を含めて7日）
const names = ["日", "月", "火", "水", "木", "金", "土"];
for (let i = 6; i >= 0; i--) {
const d = new Date();
d.setDate(d.getDate() - i);
rows.push({
label: (d.getMonth() + 1) + "/" + d.getDate() + "（" + names[d.getDay()] + "）",
prefix: ymd(d),
min: sumLogs(ymd(d))
});
}
} else {
// 直近6か月（今月を含めて6か月）
const now = new Date();
for (let i = 5; i >= 0; i--) {
const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
const prefix = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
rows.push({
label: d.getFullYear() + "年" + (d.getMonth() + 1) + "月",
prefix: prefix,
min: sumLogs(prefix)
});
}
}
 
const mins = rows.map(function (r) { return r.min; });
const sumAll = mins.reduce(function (a, b) { return a + b; }, 0);
const maxMin = Math.max.apply(null, mins);
 
// 期間の記録が1つも無いとき
if (sumAll === 0) {
timeStats.innerHTML =
'<p class="empty">この期間の学習記録はありません。ホームで、学習時間を記録してください。</p>';
return;
}
 
// 一番長い日（月）を、100% として、棒の長さを決める
let html = "";
rows.forEach(function (r) {
const w = Math.round((r.min / maxMin) * 100);
html +=
'<div class="bar-row">' +
"<em>" + r.label + "</em>" +
'<div class="bar-track"><div class="bar-fill" style="width:' + w + '%"></div></div>' +
"<span>" + fmtTime(r.min) + "</span>" +
"</div>";
});
html += '<p class="set-note">この期間の合計：' + fmtTime(sumAll) + "</p>";
 
// ★追加：この期間の、科目ごとの学習時間
const bySubject = {};
logs.forEach(function (l) {
if (typeof l.date !== "string") return;
// この記録の日付が、表示している期間に入っているか
const inPeriod = rows.some(function (r) {
return l.date.indexOf(r.prefix) === 0;
});
if (!inPeriod) return;
// 科目の一覧にない名前は、「その他」にまとめる
const cat = CATS.indexOf(l.cat) >= 0 ? l.cat : "その他";
bySubject[cat] = (bySubject[cat] || 0) + (l.min || 0);
});
 
const subjects = CATS.filter(function (c) {
return bySubject[c] > 0;
});
if (subjects.length > 0) {
const maxSub = Math.max.apply(
null,
subjects.map(function (c) { return bySubject[c]; })
);
html += '<p class="set-note"><b>科目別の内訳（この期間）</b></p>';
subjects.forEach(function (c) {
const w = Math.round((bySubject[c] / maxSub) * 100);
html +=
'<div class="bar-row">' +
"<em>" + c + "</em>" +
'<div class="bar-track"><div class="bar-fill" data-cat="' + c + '" style="width:' + w + '%"></div></div>' +
"<span>" + fmtTime(bySubject[c]) + "</span>" +
"</div>";
});
}
 
timeStats.innerHTML = html;
}
 
timeWeekBtn.addEventListener("click", function () {
timeMode = "week";
renderTime();
});
timeMonthBtn.addEventListener("click", function () {
timeMode = "month";
renderTime();
});
 
renderTime();
 
// ▼ 学習時間のグラフ、ここまで -----------------------------------------------
 
// ▼ 科目別
let catHtml = "";
CATS.forEach(function (cat) {
const items = tasks.filter(function (t) { return (t.cat || "その他") === cat; });
if (items.length === 0) return;
const d = items.filter(function (t) { return t.done; }).length;
catHtml += barRow(cat, d, items.length, cat);
});
catStats.innerHTML = catHtml || '<p class="empty">まだデータがありません。</p>';
 
// ▼ 優先度別
let priHtml = "";
["高", "中", "低"].forEach(function (p) {
const items = tasks.filter(function (t) { return (t.priority || "中") === p; });
if (items.length === 0) return;
const d = items.filter(function (t) { return t.done; }).length;
priHtml += barRow("優先度：" + p, d, items.length, "");
});
priStats.innerHTML = priHtml || '<p class="empty">まだデータがありません。</p>';
