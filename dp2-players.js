// S2 报名名单。新增选手时，在下面加一行名字，两个 S2 页面会一起更新。
const dp2Players = [
    "miko",
    "赌神",
    "牛油果",
    "鲸鱼马戏团",
    "牛的",
    "PA",
    "nu11",
    "fff",
    "冷茶",
    "yus",
    "BDsnake",
    "诗歌剧",
    "Key",
    "nico",
    "林傲天",
    "wei",
    "undefined",
    "AA",
    "甜心教主",
    "田鸡",
    "Spasmotika",
    "Basterado",
];

const playerList = document.querySelector("[data-player-list]");
const playerCount = document.querySelector("[data-player-count]");
const playerMessage = document.querySelector("[data-player-message]");

playerList.classList.toggle("players-dense", dp2Players.length > 8);

for (const name of dp2Players) {
    const player = document.createElement("li");
    player.textContent = name;
    player.classList.toggle("long-name", name.length > 4);
    playerList.append(player);
}

playerCount.textContent = `${dp2Players.length} 位`;
playerCount.hidden = false;
playerMessage.textContent = "暂时还没有报名选手";
playerMessage.hidden = dp2Players.length > 0;
