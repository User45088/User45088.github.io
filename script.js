// 《結晶》Prototype 01
// 這個檔案負責遊戲規則：數值、行動、時間與事件。

const initialState = () => ({
  day: 1,
  playerHp: 80,
  playerSat: 55,
  childHp: 100,
  childSat: 45,
  crystal: 0,
  money: 10,
  inventory: 0,
  totalCrystals: 0,
  ended: false,
  log: ["新的一天開始了。"],
  dialogue: "「早安！今天也一起吃早餐吧。」"
});

let state = initialState();
const $ = (id) => document.getElementById(id);

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function addLog(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 5);
}

function setDialogue(message) {
  state.dialogue = message;
}

// 每次行動都會經過時間：兩個人的飽食值下降。
function passTime() {
  state.day += 1;

  // 先檢查行動後的飽食值，再讓時間流逝，避免剛好跨過門檻時漏算。
  // 孩子處於過飽狀態時，身體會持續累積結晶。
  if (state.childSat > 70) {
    const gain = Math.min(12, Math.ceil((state.childSat - 70) / 2));
    state.crystal += gain;
    addLog(`孩子的結晶值增加了 ${gain}。`);
  }

  state.playerSat = clamp(state.playerSat - 8);
  state.childSat = clamp(state.childSat - 6);

  if (state.playerSat === 0) {
    state.playerHp = clamp(state.playerHp - 8);
    addLog("你太久沒有進食，生命減少了。" );
  }
  if (state.childSat === 0) {
    state.childHp = clamp(state.childHp - 8);
    addLog("孩子似乎餓壞了，生命減少了。" );
  }

  // 結晶值滿 100：產生一枚結晶，並消耗孩子生命。
  if (state.crystal >= 100) {
    state.crystal -= 100;
    state.inventory += 1;
    state.totalCrystals += 1;
    state.childHp = clamp(state.childHp - 15);
    addLog("一枚結晶從孩子身上生成了。孩子看起來有些疲倦。" );
    setDialogue("「……剛剛有一點痛。不過我沒事。」");
  }

  if (state.playerHp <= 0 || state.childHp <= 0) {
    state.ended = true;
  }
}

function act(action) {
  if (state.ended) return;

  if (action === "feedChild") {
    state.childSat = clamp(state.childSat + 30);
    setDialogue("「謝謝你！我最喜歡一起吃飯了。」");
    addLog("你替孩子準備了一份食物。" );
  } else if (action === "feedSelf") {
    if (state.money < 3) {
      setDialogue("你翻了翻口袋，錢似乎不太夠。" );
      addLog("金錢不足，無法購買自己的食物。" );
      render();
      return;
    }
    state.money -= 3;
    state.playerSat = clamp(state.playerSat + 30);
    setDialogue("你簡單吃了點東西。" );
    addLog("你花了 3 元買食物。" );
  } else if (action === "rest") {
    state.playerHp = clamp(state.playerHp + 7);
    state.childHp = clamp(state.childHp + 5);
    setDialogue("房間安靜下來。孩子似乎睡著了。" );
    addLog("你們休息了一會兒，恢復了一些生命。" );
  } else if (action === "sell") {
    if (state.inventory < 1) {
      setDialogue("目前還沒有可以出售的結晶。" );
      addLog("你檢查了存放結晶的盒子，裡面空空的。" );
      render();
      return;
    }
    const sold = state.inventory;
    state.money += sold * 8;
    state.inventory = 0;
    setDialogue("交易完成。你暫時不用擔心生活費了。" );
    addLog(`你出售了 ${sold} 枚結晶，得到 ${sold * 8} 元。`);
  }

  passTime();
  if (state.ended) {
    setDialogue(state.playerHp <= 0 ? "你再也沒有力氣站起來了。" : "孩子沒有再醒來。" );
  }
  render();
}

function getStage() {
  if (state.totalCrystals >= 8) return 3;
  if (state.totalCrystals >= 4) return 2;
  if (state.totalCrystals >= 1) return 1;
  return 0;
}

function render() {
  $("day").textContent = String(state.day).padStart(2, "0");
  $("playerHpText").textContent = `${state.playerHp} / 100`;
  $("playerSatText").textContent = `${state.playerSat} / 100`;
  $("childHpText").textContent = `${state.childHp} / 100`;
  $("childSatText").textContent = `${state.childSat} / 100`;
  $("crystalText").textContent = `${state.crystal} / 100`;
  $("money").textContent = state.money;
  $("inventory").textContent = state.inventory;
  $("totalCrystals").textContent = state.totalCrystals;

  $("playerHpBar").style.width = `${state.playerHp}%`;
  $("playerSatBar").style.width = `${state.playerSat}%`;
  $("childHpBar").style.width = `${state.childHp}%`;
  $("childSatBar").style.width = `${state.childSat}%`;
  $("crystalBar").style.width = `${state.crystal}%`;
  $("dialogue").textContent = state.dialogue;

  const stage = getStage();
  const child = $("child");
  child.className = `child stage-${stage}`;
  const holePositions = [
    [],
    [[31, 47], [71, 110]],
    [[24, 45], [75, 59], [42, 105], [88, 126], [58, 153]],
    [[22, 39], [62, 49], [94, 67], [43, 89], [79, 104], [28, 126], [64, 145], [95, 160], [49, 177], [12, 112], [104, 91]]
  ];
  $("holes").innerHTML = holePositions[stage].map(([x,y]) => `<i class="hole" style="left:${x}px;top:${y}px"></i>`).join("");

  const captions = ["早晨的光落在地板上。", "窗邊的光線似乎暗了一點。", "房間裡有一股淡淡的消毒水味。", "窗簾已經好幾天沒有拉開了。"];
  $("sceneCaption").textContent = captions[stage];
  $("log").innerHTML = state.log.map(item => `<li>${escapeHtml(item)}</li>`).join("");
  $("actionHint").textContent = state.ended ? "這段生活暫時告一段落。" : "每次行動都會經過一段時間。記得照顧好兩個人。";
  document.querySelectorAll(".action-button").forEach(button => button.disabled = state.ended);
  if (state.ended) showEnding();
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

function showEnding() {
  if ($("ending")) return;
  const title = state.childHp <= 0 ? "孩子沒有再醒來" : "你倒下了";
  const message = state.childHp <= 0
    ? "房間重新安靜下來。桌上還放著幾枚沒有出售的結晶。"
    : "你看著空蕩蕩的房間，已經沒有力氣再做任何事。";
  const overlay = document.createElement("div");
  overlay.id = "ending";
  overlay.className = "dead-overlay";
  overlay.innerHTML = `<div class="dead-card"><p class="eyebrow">END OF PROTOTYPE</p><h2>${title}</h2><p>${message}</p><button id="restartEnding">重新開始</button></div>`;
  document.body.appendChild(overlay);
  $("restartEnding").addEventListener("click", resetGame);
}

function resetGame() {
  state = initialState();
  const overlay = $("ending");
  if (overlay) overlay.remove();
  render();
}

$("feedChild").addEventListener("click", () => act("feedChild"));
$("feedSelf").addEventListener("click", () => act("feedSelf"));
$("rest").addEventListener("click", () => act("rest"));
$("sell").addEventListener("click", () => act("sell"));
$("reset").addEventListener("click", resetGame);

render();
