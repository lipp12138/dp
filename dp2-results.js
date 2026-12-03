// S2 赛程与赛果。状态可填「报名中」「比赛中」「已结束」。
// 首轮各桌的 players 留空时显示「待定」。已有名单时可先填 name，赛后再填 outcome。
// name 使用报名名。赛果公布时需要显示不同写法，可填 displayName。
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
            {
                label: "C 组",
                players: [
                    { name: "牛的", outcome: "进入败者组" },
                    { name: "AA", outcome: "进入败者组" },
                    { name: "林傲天", outcome: "进入败者组" },
                    { name: "wei", outcome: "进入败者组" },
                    { name: "鲸鱼马戏团", outcome: "晋级总决赛" },
                    { name: "冷茶", outcome: "进入败者组" },
                    { name: "田鸡", displayName: "田忌", outcome: "进入败者组" },
                ],
            },
        ],
    },
    secondQualifier: {
        entrants: "",
        advanceSlots: "",
        players: [],
        tables: [
            {
                label: "A 组",
                names: ["牛的", "BDsnake", "甜心教主", "AA", "林傲天", "冷茶"],
                winner: "林傲天",
            },
        ],
    },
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

function createResultEntry({ name, displayName = name, outcome, showOutcome = true }) {
    const entry = document.createElement("li");
    const playerName = document.createElement("span");
    playerName.className = "result-name";
    playerName.textContent = displayName;
    entry.append(playerName);
    if (showOutcome) {
        const resultLabel = document.createElement("span");
        if (Object.hasOwn(outcomeClasses, outcome)) entry.classList.add(outcomeClasses[outcome]);
        resultLabel.className = "result-label";
        resultLabel.textContent = outcome || "待定";
        entry.append(resultLabel);
    }
    return entry;
}

function renderUnassigned(container, names) {
    if (!container) return;

    const list = container.querySelector("[data-unassigned-list]");
    for (const name of names) {
        const entry = document.createElement("li");
        entry.textContent = name;
        list.append(entry);
    }
    container.querySelector("[data-unassigned-count]").textContent = `（${names.length} 人）`;
    container.hidden = names.length === 0;
}

document.querySelector("[data-tournament-status]").textContent = dp2Results.status;
const registrationOpen = dp2Results.status === "报名中";
for (const date of document.querySelectorAll("[data-tournament-date]")) {
    date.textContent = dp2Results.date || "待公布";
    date.parentElement.hidden = !dp2Results.date && !registrationOpen;
}
document.querySelector("[data-registration-note]").hidden = !registrationOpen;
document.querySelector("[data-registration-roster]").hidden = !registrationOpen;

function renderDrawTables(container, tables, firstGame) {
    for (const [index, { label, players }] of tables.entries()) {
        const table = document.createElement("article");
        table.className = "stage-card draw-table";
        const heading = document.createElement("h3");
        const game = document.createElement("span");
        game.className = "game-number";
        game.textContent = `第 ${firstGame + index} 局`;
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
        container.append(table);
    }
}

const drawTables = dp2Results.group.tables;
renderDrawTables(document.querySelector("[data-draw-tables]"), drawTables, 1);

const firstRoundPlayers = drawTables.flatMap(({ players }) => players);
const lowerDrawContainer = document.querySelector("[data-lower-draw-tables]");
if (lowerDrawContainer) {
    const displayNames = new Map(firstRoundPlayers.map(({ name, displayName }) => [name, displayName]));
    const lowerDraw = dp2Results.secondQualifier.tables;
    const lowerTables = lowerDraw.map(({ label, names, winner }) => ({
        label,
        players: names.map(name => ({
            name,
            displayName: displayNames.get(name),
            outcome: name === winner ? "晋级总决赛" : "淘汰",
            showOutcome: Boolean(winner),
        })),
    }));
    renderDrawTables(lowerDrawContainer, lowerTables, drawTables.length + 1);

    const assignedLowerNames = new Set(lowerDraw.flatMap(({ names }) => names));
    const unassignedLowerNames = firstRoundPlayers
        .filter(({ name, outcome }) => outcome === "进入败者组" && !assignedLowerNames.has(name))
        .map(({ name, displayName = name }) => displayName);
    renderUnassigned(document.querySelector("[data-lower-unassigned]"), unassignedLowerNames);
}

const assignedPlayers = firstRoundPlayers.map(({ name }) => name);
const assignedNames = new Set(assignedPlayers);
const unassignedPlayers = dp2Players.filter(name => !assignedNames.has(name));
renderUnassigned(document.querySelector("[data-unassigned]"), unassignedPlayers);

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
