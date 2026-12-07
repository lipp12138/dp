// S2 赛程与赛果。状态可填「报名中」「比赛中」「已结束」。
// 首轮各桌的 players 留空时显示「待定」。已有名单时可先填 name，赛后再填 outcome。
// name 使用报名名。赛果公布时需要显示不同写法，可填 displayName。
// outcome 可填「晋级总决赛」「进入败者组」「晋级」「淘汰」「退赛」「冠军」。
const dp2Results = {
    status: "已结束",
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
                    { name: "Spasmotika", outcome: "进入败者组" },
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
            {
                label: "B 组",
                names: ["Spasmotika", "PA", "Basterado", "wei", "Key"],
                winner: "Basterado",
            },
            {
                label: "C 组",
                names: ["诗歌剧", "赌神", "牛油果", "miko", "田鸡"],
                winner: "赌神",
            },
        ],
    },
    final: { entrants: "", winner: "fff", players: [] },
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

function isFinalQualifier({ outcome, showOutcome = true }) {
    return showOutcome && outcome === "晋级总决赛";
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

function renderFinalSeatList(list, seats, seatCount) {
    for (let index = 0; index < seatCount; index++) {
        const { label = "—", name } = seats[index] ?? {};
        const entry = document.createElement("li");
        const source = document.createElement("span");
        source.className = "seat-source";
        const player = document.createElement("span");
        source.textContent = label;
        player.textContent = name || "待确认";
        if (!name) entry.className = "seat-pending";
        entry.append(player, source);
        list.append(entry);
    }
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
        table.className = "match-card";
        const header = document.createElement("header");
        header.className = "match-heading";
        const tableTitle = document.createElement("span");
        tableTitle.className = "match-table-title";
        const heading = document.createElement("strong");
        heading.textContent = label;
        const game = document.createElement("span");
        game.className = "match-game";
        game.textContent = `第 ${firstGame + index} 局`;
        tableTitle.append(heading, game);
        header.append(tableTitle);
        table.append(header);

        const qualifier = players.find(isFinalQualifier);
        const remainingPlayers = players.filter(player => player !== qualifier);
        const otherOutcome = remainingPlayers[0]?.outcome;
        const sharedOutcome = otherOutcome && remainingPlayers.every(({ outcome, showOutcome = true }) =>
            showOutcome && outcome === otherOutcome);

        if (sharedOutcome) {
            const outcome = document.createElement("span");
            outcome.className = "match-outcome";
            if (Object.hasOwn(outcomeClasses, otherOutcome)) outcome.classList.add(outcomeClasses[otherOutcome]);
            outcome.textContent = qualifier ? `其余${otherOutcome}` : otherOutcome;
            header.append(outcome);
        }
        if (qualifier) {
            const lead = document.createElement("div");
            lead.className = "match-lead";
            const name = document.createElement("strong");
            name.className = "result-name";
            name.textContent = qualifier.displayName ?? qualifier.name;
            const destination = document.createElement("span");
            destination.className = "match-destination";
            destination.textContent = firstGame === 1 ? "直通决赛" : "晋级决赛";
            lead.append(name, destination);
            table.append(lead);
        } else if (!players.some(({ outcome, showOutcome = true }) => showOutcome && outcome)) {
            const status = document.createElement("span");
            status.className = "match-status";
            status.textContent = players.length ? `待赛 · ${players.length} 人` : "分组待定";
            header.append(status);
            table.classList.toggle("match-awaiting", players.length > 0);
        }

        if (remainingPlayers.length) {
            const names = document.createElement("ul");
            names.className = "match-players";
            const namesOnly = sharedOutcome || remainingPlayers.every(player => player.showOutcome === false);
            names.classList.toggle("match-players-compact", namesOnly);
            names.setAttribute("role", "list");
            names.append(...remainingPlayers.map(player =>
                createResultEntry(sharedOutcome ? { ...player, showOutcome: false } : player)));
            table.append(names);
        }
        container.append(table);
    }
}

const drawTables = dp2Results.group.tables;
renderDrawTables(document.querySelector("[data-draw-tables]"), drawTables, 1);

const firstRoundPlayers = drawTables.flatMap(({ players }) => players);
const displayNames = new Map(firstRoundPlayers.map(({ name, displayName = name }) => [name, displayName]));
const lowerDraw = dp2Results.secondQualifier.tables;
const lowerDrawContainer = document.querySelector("[data-lower-draw-tables]");
if (lowerDrawContainer) {
    const lowerTables = lowerDraw.map(({ label, names, winner }) => ({
        label,
        players: names.map(name => ({
            name,
            displayName: displayNames.get(name),
            outcome: name === winner ? "晋级总决赛" : "淘汰",
            showOutcome: names.includes(winner),
        })),
    }));
    renderDrawTables(lowerDrawContainer, lowerTables, drawTables.length + 1);

    const assignedLowerNames = new Set(lowerDraw.flatMap(({ names }) => names));
    const unassignedLowerNames = firstRoundPlayers
        .filter(({ name, outcome }) => outcome === "进入败者组" && !assignedLowerNames.has(name))
        .map(({ name, displayName = name }) => displayName);
    renderUnassigned(document.querySelector("[data-lower-unassigned]"), unassignedLowerNames);
}

const finalSeats = document.querySelector("[data-final-seats]");
if (finalSeats) {
    const openingSeats = drawTables.map(({ label, players }) => {
        const qualifier = players.find(isFinalQualifier);
        return { label, name: displayNames.get(qualifier?.name) };
    });
    const lowerSeats = lowerDraw.map(({ label, names, winner }) => ({
        label,
        name: names.includes(winner) ? displayNames.get(winner) : undefined,
    }));
    const seatsPerRound = drawTables.length;
    renderFinalSeatList(finalSeats.querySelector("[data-opening-seats]"), openingSeats, seatsPerRound);
    renderFinalSeatList(finalSeats.querySelector("[data-lower-seats]"), lowerSeats, seatsPerRound);
    finalSeats.hidden = false;

    const confirmedSeats = [...openingSeats, ...lowerSeats].filter(({ name }) => name).length;
    document.querySelector("[data-final-seat-count]").textContent = `${confirmedSeats} / ${seatsPerRound * 2}`;
    document.querySelector("[data-final-progress]").hidden = false;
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

const winner = dp2Results.final.winner
    ?? dp2Results.final.players.find(player => player.outcome === "冠军")?.name;
if (winner) {
    const champion = document.querySelector("[data-champion]");
    champion.textContent = displayNames.get(winner) ?? winner;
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
    const overview = stage.querySelector("[data-round-overview]") ?? stage.querySelector("dl");
    overview.hidden = true;
    results.hidden = false;

    results.append(...round.players.map(createResultEntry));
}
