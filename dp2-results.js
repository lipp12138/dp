// S2 赛程与赛果。状态可填「报名中」「比赛中」「已结束」。
// 首轮各桌的 players 留空时显示「待定」。已有名单时可先填 name，赛后再填 outcome。
// name 使用报名名。需要显示简称时可填 displayName。
// outcome 可填「晋级总决赛」「进入败者组」「晋级」「淘汰」「退赛」「冠军」。
const dp2Results = {
    status: "比赛中",
    date: "",
    group: {
        matchups: "",
        advanceSlots: "",
        tables: [
            {
                label: "A 组",
                players: [
                    { name: "诗歌剧", outcome: "进入败者组" },
                    { name: "赌神", outcome: "进入败者组" },
                    { name: "Basterado", outcome: "进入败者组" },
                    { name: "undefined", outcome: "晋级总决赛" },
                    { name: "PA", outcome: "进入败者组" },
                    { name: "牛油果", outcome: "进入败者组" },
                ],
            },
            {
                label: "B 组",
                players: [
                    { name: "甜心教主", outcome: "进入败者组" },
                    { name: "miko", outcome: "进入败者组" },
                    { name: "BDsnake", outcome: "进入败者组" },
                    { name: "Key", outcome: "进入败者组" },
                    { name: "fff", outcome: "晋级总决赛" },
                    { name: "Spasmotika", displayName: "Spa", outcome: "进入败者组" },
                ],
            },
            { label: "C 组", players: [] },
        ],
    },
    secondQualifier: { entrants: "", advanceSlots: "", players: [] },
    final: { entrants: "", players: [] },
};

const outcomeClasses = {
    "晋级": "outcome-advance",
    "晋级总决赛": "outcome-advance",
    "进入败者组": "outcome-next",
    "淘汰": "outcome-out",
    "退赛": "outcome-out",
    "冠军": "outcome-advance",
};

function createResultEntry({ name, displayName = name, outcome }) {
    const entry = document.createElement("li");
    const playerName = document.createElement("span");
    const resultLabel = document.createElement("span");
    if (Object.hasOwn(outcomeClasses, outcome)) entry.classList.add(outcomeClasses[outcome]);
    playerName.className = "result-name";
    playerName.textContent = displayName;
    resultLabel.className = "result-label";
    resultLabel.textContent = outcome || "待定";
    entry.append(playerName, resultLabel);
    return entry;
}

document.querySelector("[data-tournament-status]").textContent = dp2Results.status;
const registrationOpen = dp2Results.status === "报名中";
for (const date of document.querySelectorAll("[data-tournament-date]")) {
    date.textContent = dp2Results.date || "待公布";
    date.parentElement.hidden = !dp2Results.date && !registrationOpen;
}
document.querySelector("[data-registration-note]").hidden = !registrationOpen;
document.querySelector("[data-registration-roster]").hidden = !registrationOpen;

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
    table.append(heading);
    if (players.length) {
        const names = document.createElement("ul");
        names.setAttribute("role", "list");
        names.append(...players.map(createResultEntry));
        table.append(names);
    } else {
        const pending = document.createElement("p");
        pending.className = "draw-pending";
        pending.textContent = "待定";
        table.append(pending);
    }
    drawContainer.append(table);
}

const assignedPlayers = drawTables.flatMap(({ players }) => players.map(({ name }) => name));
const assignedNames = new Set(assignedPlayers);
const unassignedPlayers = dp2Players.filter(name => !assignedNames.has(name));
const unassignedList = document.querySelector("[data-unassigned-list]");
for (const name of unassignedPlayers) {
    const entry = document.createElement("li");
    entry.textContent = name;
    unassignedList.append(entry);
}
document.querySelector("[data-unassigned-count]").textContent = `（${unassignedPlayers.length} 人）`;
document.querySelector("[data-unassigned]").hidden = unassignedPlayers.length === 0;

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

    if (!round.players?.length) continue;
    const results = stage.querySelector(".results");
    stage.querySelector("dl").hidden = true;
    results.hidden = false;

    results.append(...round.players.map(createResultEntry));
}
