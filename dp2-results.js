// S2 赛程与赛果。状态可填「报名中」「比赛中」「已结束」。
// 人数和日期确认后再填。各轮 players 用 { name: "选手名", outcome: "晋级" } 的格式。
// outcome 可填「晋级」「进入败者组」「淘汰」「退赛」「冠军」；暂未出结果可留空。
const dp2Results = {
    status: "报名中",
    date: "",
    group: { matchups: "", advanceSlots: "", players: [] },
    losers: { entrants: "", advanceSlots: "", players: [] },
    final: { entrants: "", players: [] },
};

const outcomeClasses = {
    "晋级": "outcome-advance",
    "进入败者组": "outcome-losers",
    "淘汰": "outcome-out",
    "退赛": "outcome-out",
    "冠军": "outcome-advance",
};

document.querySelector("[data-tournament-status]").textContent = dp2Results.status;
for (const date of document.querySelectorAll("[data-tournament-date]")) {
    date.textContent = dp2Results.date || "待公布";
}
document.querySelector("[data-registration-note]").hidden = dp2Results.status !== "报名中";

const { entrants, advanceSlots } = dp2Results.losers;
if (entrants !== "") {
    document.querySelector("[data-rule-losers]").textContent = `${entrants}人进入败者组`;
}
if (advanceSlots !== "") {
    document.querySelector("[data-rule-advance]").textContent = `${advanceSlots}人`;
}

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
