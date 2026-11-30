// ▼ メモ画面の部品
const memoTitle = document.getElementById("memoTitle");
const memoBody = document.getElementById("memoBody");
const memoAddBtn = document.getElementById("memoAddBtn");
const memoSearch = document.getElementById("memoSearch");
const memoList = document.getElementById("memoList");
const favFilterBtn = document.getElementById("favFilterBtn"); // ★追加
 
let favOnly = false; // ★追加：「お気に入りだけ」を表示しているか
 
// ▼ メモの一覧を描き直す（検索欄の文字と、お気に入りで絞り込む）
function renderMemos() {
// ★追加：絞り込みボタンの色を、いまの状態に合わせる
favFilterBtn.style.background = favOnly ? "#2563eb" : "";
favFilterBtn.style.color = favOnly ? "#fff" : "";
 
memoList.innerHTML = "";
const q = memoSearch.value.trim().toLowerCase();
 
const shown = memos.filter(function (m) {
if (favOnly && !m.fav) return false; // ★追加：お気に入りだけ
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
 
// ★追加：お気に入りの星ボタン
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
 
const del = document.createElement("button");
del.className = "del";
del.textContent = "×";
del.setAttribute("aria-label", "メモを削除");
del.addEventListener("click", function () {
memos = memos.filter(function (x) {
return x.id !== m.id;
});
saveMemos();
renderMemos();
});
 
// ★変更：星と×を、右側にまとめて並べる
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
fav: false // ★追加：最初は、お気に入りではない
});
saveMemos();
renderMemos();
 
memoTitle.value = "";
memoBody.value = "";
});
 
// ▼ 検索欄に文字を入れるたびに、絞り込む
memoSearch.addEventListener("input", renderMemos);
 
// ★追加：「★お気に入りだけ」ボタン（押すたびに、オンとオフを切り替える）
favFilterBtn.addEventListener("click", function () {
favOnly = !favOnly;
renderMemos();
});
 
renderMemos();
