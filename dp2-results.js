// S2 赛程与赛果。状态可填「报名中」「比赛中」「已结束」。
// 首轮桌次是赛前抽签结果。报名后还没排桌的选手会自动显示在未分组名单。
// 各轮 players 用 { name: "选手名", outcome: "晋级" } 的格式；暂无赛果可留空。
// outcome 可填「晋级」「进入第 2 轮」「淘汰」「退赛」「冠军」。
const dp2Results = {
    status: "报名中",
    date: "",
    group: {
        matchups: "",
        advanceSlots: "",
        players: [],
        tables: [
            { label: "A 组", players: ["赌神", "AA", "林傲天", "wei", "Spasmotika", "甜心教主"] },
            { label: "B 组", players: ["Key", "牛的", "牛油果", "诗歌剧", "Basterado", "田鸡"] },
            { label: "C 组", players: ["PA", "BDsnake", "undefined", "fff", "冷茶", "miko"] },
        ],
    },
    secondQualifier: { entrants: "", advanceSlots: "", players: [] },
    final: { entrants: "", players: [] },
};

const outcomeClasses = {
    "晋级": "outcome-advance",
    "进入第 2 轮": "outcome-next",
    "淘汰": "outcome-out",
    "退赛": "outcome-out",
    "冠军": "outcome-advance",
};

document.querySelector("[data-tournament-status]").textContent = dp2Results.status;
for (const date of document.querySelectorAll("[data-tournament-date]")) {
    date.textContent = dp2Results.date || "待公布";
}
document.querySelector("[data-registration-note]").hidden = dp2Results.status !== "报名中";

const drawContainer = document.querySelector("[data-draw-tables]");
const drawTables = dp2Results.group.tables;
for (const [index, { label, players }] of drawTables.entries()) {
    const table = document.createElement("article");
    table.className = "stage-card draw-table";
    const heading = document.createElement("h3");
    const game = document.createElement("span");
    game.className = "game-number";
    game.textContent = `第 ${index + 1} 局`;
    heading.append(`${label} `, game);
    const names = document.createElement("ul");
    for (const name of players) {
        const entry = document.createElement("li");
        entry.textContent = name;
        names.append(entry);
    }
    table.append(heading, names);
    drawContainer.append(table);
}

const assignedPlayers = drawTables.flatMap(table => table.players);
const assignedNames = new Set(assignedPlayers);
const unassignedPlayers = dp2Players.filter(name => !assignedNames.has(name));
const unassignedList = document.querySelector("[data-unassigned-list]");
for (const name of unassignedPlayers) {
    const entry = document.createElement("li");
    entry.textContent = name;
    unassignedList.append(entry);
}
document.querySelector("[data-unassigned-count]").textContent = `（${unassignedPlayers.length} 人）`;

const drawMatchesRoster = assignedNames.size === assignedPlayers.length
    && assignedPlayers.every(name => dp2Players.includes(name));
document.querySelector("[data-draw-note]").hidden = drawMatchesRoster;

if (dp2Results.status === "已结束") {
    document.title = "第二届 DP 德州联赛 · 比赛赛果";
    document.querySelector("[data-page-title]").textContent = "比赛赛果";
    document.querySelector("[data-schedule-title]").textContent = "各轮赛果";
}

const winner = dp2Results.final.players.find(player => player.outcome === "冠军");
if (winner) {
    const champion = document.querySelector("[data-champion]");
    champion.textContent = winner.name;
    champion.classList.add("winner");
}

for (const stage of document.querySelectorAll("[data-round]")) {
    const round = dp2Results[stage.dataset.round];
    for (const detail of stage.querySelectorAll("[data-round-detail]")) {
        const value = round[detail.dataset.roundDetail] ?? "";
        if (value !== "") detail.textContent = value;
    }

    if (round.players.length === 0) continue;
    const results = stage.querySelector(".results");
    stage.querySelector("dl").hidden = true;
    results.hidden = false;

    for (const { name, outcome } of round.players) {
        const entry = document.createElement("li");
        const playerName = document.createElement("span");
        const resultLabel = document.createElement("span");
        if (Object.hasOwn(outcomeClasses, outcome)) entry.classList.add(outcomeClasses[outcome]);
        playerName.className = "result-name";
        playerName.textContent = name;
        resultLabel.className = "result-label";
        resultLabel.textContent = outcome || "待定";
        entry.append(playerName, resultLabel);
        results.append(entry);
    }
}
