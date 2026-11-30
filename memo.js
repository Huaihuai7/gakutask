// ▼ メモ画面の部品
const memoTitle = document.getElementById("memoTitle");
const memoBody = document.getElementById("memoBody");
const memoAddBtn = document.getElementById("memoAddBtn");
const memoSearch = document.getElementById("memoSearch");
const memoList = document.getElementById("memoList");
const favFilterBtn = document.getElementById("favFilterBtn");
const trashBtn = document.getElementById("trashBtn");
 
let favOnly = false; // 「お気に入りだけ」を表示しているか
let showTrash = false; // ごみ箱を表示しているか
 
// ごみ箱（削除したメモ）は、別の箱に保存する
let trashMemos = JSON.parse(localStorage.getItem("trashMemos")) || [];
function saveTrash() {
localStorage.setItem("trashMemos", JSON.stringify(trashMemos));
}
 
// ▼ ごみ箱の中を表示する
function renderTrash(q) {
const shown = trashMemos.filter(function (m) {
return ((m.title || "") + " " + (m.body || "")).toLowerCase().includes(q);
});
 
// 「ごみ箱を空にする」ボタン
if (trashMemos.length > 0) {
const clear = document.createElement("button");
clear.className = "btn-danger";
clear.textContent = "ごみ箱を空にする";
clear.addEventListener("click", function () {
if (!confirm("ごみ箱のメモを、すべて完全に削除します。元に戻せません。よろしいですか？")) return;
trashMemos = [];
saveTrash();
renderMemos();
});
memoList.appendChild(clear);
}
 
if (shown.length === 0) {
const p = document.createElement("p");
p.className = "empty";
p.textContent = trashMemos.length === 0 ? "ごみ箱は空です。" : "見つかりませんでした。";
memoList.appendChild(p);
return;
}
 
shown.forEach(function (m) {
const card = document.createElement("div");
card.className = "memo";
 
const head = document.createElement("div");
head.className = "memo-head";
 
const title = document.createElement("b");
title.textContent = m.title;
 
// 元に戻す
const restore = document.createElement("button");
restore.className = "btn-sub";
restore.textContent = "元に戻す";
restore.addEventListener("click", function () {
const back = Object.assign({}, m);
delete back.deletedAt; // 「削除した日」の印は、外す
memos.push(back);
// 新しい順（id が大きい順）に並べ直す
memos.sort(function (a, b) {
return b.id - a.id;
});
saveMemos();
trashMemos = trashMemos.filter(function (x) {
return x.id !== m.id;
});
saveTrash();
renderMemos();
});
 
// 完全に削除
const kill = document.createElement("button");
kill.className = "btn-danger";
kill.textContent = "完全に削除";
kill.addEventListener("click", function () {
if (!confirm("「" + m.title + "」を完全に削除します。元に戻せません。よろしいですか？")) return;
trashMemos = trashMemos.filter(function (x) {
return x.id !== m.id;
});
saveTrash();
renderMemos();
});
 
const actions = document.createElement("div");
actions.style.display = "flex";
actions.style.alignItems = "center";
actions.style.gap = "6px";
actions.append(restore, kill);
 
head.append(title, actions);
 
const body = document.createElement("p");
body.textContent = m.body;
 
const date = document.createElement("small");
date.textContent = m.date + (m.deletedAt ? "　（削除した日：" + m.deletedAt + "）" : "");
 
card.append(head, body, date);
memoList.appendChild(card);
});
}
 
// ▼ メモの一覧を描き直す（検索欄の文字と、お気に入りで絞り込む）
function renderMemos() {
// ボタンの色と文字を、いまの状態に合わせる
favFilterBtn.style.background = favOnly ? "#2563eb" : "";
favFilterBtn.style.color = favOnly ? "#fff" : "";
trashBtn.style.background = showTrash ? "#2563eb" : "";
trashBtn.style.color = showTrash ? "#fff" : "";
trashBtn.textContent = showTrash ? "メモに戻る" : "ごみ箱（" + trashMemos.length + "）";
 
memoList.innerHTML = "";
const q = memoSearch.value.trim().toLowerCase();
 
// ごみ箱の表示のときは、ごみ箱を描いて終わる
if (showTrash) {
renderTrash(q);
return;
}
 
const shown = memos.filter(function (m) {
if (favOnly && !m.fav) return false; // お気に入りだけ
return (m.title + " " + m.body).toLowerCase().includes(q);
});
 
if (shown.length === 0) {
const p = document.createElement("p");
p.className = "empty";
if (memos.length === 0) {
p.textContent = "学んだことを書いてみましょう。";
} else if (favOnly && q === "") {
p.textContent = "お気に入りのメモはありません。";
} else {
p.textContent = "見つかりませんでした。";
}
memoList.appendChild(p);
return;
}
 
shown.forEach(function (m) {
const card = document.createElement("div");
card.className = "memo";
 
const head = document.createElement("div");
head.className = "memo-head";
 
const title = document.createElement("b");
title.textContent = m.title;
 
// お気に入りの星ボタン
const star = document.createElement("button");
star.textContent = m.fav ? "★" : "☆";
star.style.background = "none";
star.style.border = "none";
star.style.cursor = "pointer";
star.style.fontSize = "20px";
star.style.color = m.fav ? "#f59e0b" : "#6b7280";
star.setAttribute("aria-label", m.fav ? "お気に入りを外す" : "お気に入りにする");
star.addEventListener("click", function () {
m.fav = !m.fav; // オンとオフを入れかえる
saveMemos();
renderMemos();
});
 
// ×を押すと、ごみ箱へ移す（完全には消さない）
const del = document.createElement("button");
del.className = "del";
del.textContent = "×";
del.setAttribute("aria-label", "メモをごみ箱へ移す");
del.addEventListener("click", function () {
const gone = Object.assign({}, m, {
deletedAt: new Date().toLocaleDateString("ja-JP")
});
trashMemos.unshift(gone);
saveTrash();
memos = memos.filter(function (x) {
return x.id !== m.id;
});
saveMemos();
renderMemos();
});
 
// 星と×を、右側にまとめて並べる
const actions = document.createElement("div");
actions.style.display = "flex";
actions.style.alignItems = "center";
actions.style.gap = "4px";
actions.append(star, del);
 
head.append(title, actions);
 
const body = document.createElement("p");
body.textContent = m.body;
 
const date = document.createElement("small");
date.textContent = m.date;
 
card.append(head, body, date);
memoList.appendChild(card);
});
}
 
// ▼ 「メモを保存」が押されたとき
memoAddBtn.addEventListener("click", function () {
const title = memoTitle.value.trim();
const body = memoBody.value.trim();
if (title === "" && body === "") return;
 
memos.unshift({
id: Date.now(),
title: title || "無題",
body: body,
date: new Date().toLocaleDateString("ja-JP"),
fav: false // 最初は、お気に入りではない
});
saveMemos();
showTrash = false; // 新しいメモは、ふつうの一覧に出す
renderMemos();
 
memoTitle.value = "";
memoBody.value = "";
});
 
// ▼ 検索欄に文字を入れるたびに、絞り込む
memoSearch.addEventListener("input", renderMemos);
 
// 「★お気に入りだけ」ボタン（押すたびに、オンとオフを切り替える）
favFilterBtn.addEventListener("click", function () {
favOnly = !favOnly;
showTrash = false; // ごみ箱の表示は、やめる
renderMemos();
});
 
// 「ごみ箱」ボタン（押すたびに、ごみ箱とメモを切り替える）
trashBtn.addEventListener("click", function () {
showTrash = !showTrash;
renderMemos();
});
 
renderMemos();