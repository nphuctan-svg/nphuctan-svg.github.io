// src/content.ts
var WIDTH = 15;
var HEIGHT = 11;
var TICK_RATE = 30;
var BASE_BOMB_RANGE = 1;
var ROOT_LANCE_BONUS = 2;
var ARENA_TEAMS = [
  { name: "Gold", color: "#ffda7d", shape: "diamond" },
  { name: "Lavender", color: "#d9beff", shape: "circle" }
];
var CRITTERS = {
  hare: { name: "Pip", species: "Hare", color: "#f5ca6d", unlock: 1 },
  fox: { name: "Bramble", species: "Fox", color: "#ef9472", unlock: 1 },
  frog: { name: "Moss", species: "Frog", color: "#a4ca85", unlock: 1 },
  mole: { name: "Button", species: "Mole", color: "#cbb2df", unlock: 1 },
  owl: { name: "Juniper", species: "Owl", color: "#a2c5e0", unlock: 4 },
  cat: { name: "Clover", species: "Cat", color: "#e8b0a7", unlock: 7 }
};
var GADGETS = {
  standard: { name: "Acorn bomb", detail: "Blast in all four directions.", unlock: 1, fuse: 72 },
  long: { name: "Slowburn", detail: "Four-way blast with more time to escape.", unlock: 2, fuse: 108 },
  directional: { name: "Root lance", detail: "Blast only the way you face.", unlock: 3, fuse: 72 },
  shield: { name: "Bark shield", detail: "Block one hit per chamber or round.", unlock: 5, fuse: 72 }
};
var bombFuseFor = (gadget, quick) => GADGETS[gadget].fuse - (quick ? 20 : 0);
function missions(id, items, order) {
  return items.map(([name, briefing], i) => ({
    id: id + "-" + (i + 1),
    name,
    briefing,
    objective: order[i] ?? "boss",
    chambers: [3, 3, 4, 3][i]
  }));
}
var REGIONS = [
  {
    id: "roots",
    name: "Rootwarren",
    area: "The Woodland Burrows",
    mechanic: "A chain reaction near a root gate opens it.",
    boss: "The Briarback",
    palette: ["#536341", "#485b3c", "#6e7c51", "#b8834d"],
    discoveries: ["Amber acorn", "Fern fossil"],
    missions: missions("roots", [
      ["Beneath the Bramble", "Learn to dodge a blast, lure a moth, and open a root gate."],
      ["Root Signal", "Blast each relay. Chain bombs to open the root gates."],
      ["The Long Way Round", "Find the exit before the tunnels close."],
      ["The Briarback", "Dodge the charge. Strike while the Briarback is stunned."]
    ], ["rescue", "relay", "escape"])
  },
  {
    id: "reeds",
    name: "Reedwater",
    area: "The Rushlight Marsh",
    mechanic: "Tall reeds block fire but let critters pass.",
    boss: "The Reed King",
    palette: ["#486259", "#3e564e", "#688b78", "#bd925c"],
    discoveries: ["Glass snail", "Rushlight flute"],
    missions: missions("reeds", [
      ["Lanterns in the Rushes", "Send a signal from each lantern before crossing the marsh."],
      ["Low Tide", "Race through the channels while the crossings are clear."],
      ["Reed Rescue", "Search the pockets behind tall reeds for the missing kits."],
      ["The Reed King", "The king tears through reeds. Catch him after the charge."]
    ], ["relay", "escape", "rescue"])
  },
  {
    id: "ice",
    name: "Frosthollow",
    area: "The Blueglass Caverns",
    mechanic: "Bombs slide on ice in the direction you face.",
    boss: "The Glacier Snout",
    palette: ["#506776", "#435c70", "#83a5b7", "#b78375"],
    discoveries: ["Snow quartz", "Bluebell in ice"],
    missions: missions("ice", [
      ["First Thaw", "Slide bombs into the ice corridors and find a route out."],
      ["Lost Mitten", "Free the kits sheltering on both sides of the cave."],
      ["Blueglass Beacon", "Slide charges toward the distant signal relays."],
      ["The Glacier Snout", "The Snout freezes its trail. Slide a bomb into its path."]
    ], ["escape", "rescue", "relay"])
  },
  {
    id: "rails",
    name: "Copperdeep",
    area: "The Old Mine",
    mechanic: "Rail lamps flash before a minecart sweeps its lane.",
    boss: "The Copper Claw",
    palette: ["#675847", "#5b4b3f", "#8f7356", "#c88656"],
    discoveries: ["Miner\u2019s badge", "Copper cicada"],
    missions: missions("rails", [
      ["Crossing Bell", "Trigger the switches between passing minecarts."],
      ["End of the Line", "Find the exit by switching between the two rail lanes."],
      ["Shift Change", "Get the missing kits clear of the active tracks."],
      ["The Copper Claw", "The claw shoves bombs down the rails. Watch where they land."]
    ], ["relay", "escape", "rescue"])
  },
  {
    id: "vents",
    name: "Sporelight",
    area: "The Mushroom Vault",
    mechanic: "Fungal vents warn before releasing a cross of spores.",
    boss: "The Puffcap",
    palette: ["#5d5273", "#514669", "#8773a0", "#b7766c"],
    discoveries: ["Mooncap print", "Glow beetle shell"],
    missions: missions("vents", [
      ["Glowcap Nursery", "Pick a gap between spore bursts and get the kits home."],
      ["Spore Circuit", "Ignite relays while the vents cycle."],
      ["The Breathing Tunnel", "Watch the warning rings and move between bursts."],
      ["The Puffcap", "Dodge the Puffcap\u2019s spore cross, then strike while it\u2019s stunned."]
    ], ["rescue", "relay", "escape"])
  },
  {
    id: "shutters",
    name: "Emberforge",
    area: "The Warmstone Works",
    mechanic: "Timed shutters block movement and blasts while closed.",
    boss: "The Kilnkeeper",
    palette: ["#765753", "#644743", "#a47361", "#cc9561"],
    discoveries: ["Kiln token", "Obsidian button"],
    missions: missions("shutters", [
      ["The Second Bell", "Time the shutters and reach the far exit."],
      ["Keepers of the Kiln", "Reach trapped kits through the shutter galleries."],
      ["The Last Signal", "Set every relay off before the forge resets."],
      ["The Kilnkeeper", "The Kilnkeeper charges twice. Wait for the second strike."]
    ], ["escape", "rescue", "relay"])
  }
];
var CAMPAIGN = REGIONS.flatMap((region) => region.missions);
var levelFor = (xp) => Math.min(20, 1 + Math.floor(xp / 100));
var regionFor = (missionId) => REGIONS.find((region) => region.missions.some((mission) => mission.id === missionId)) ?? REGIONS[0];
var missionFor = (id) => CAMPAIGN.find((mission) => mission.id === id) ?? CAMPAIGN[0];
function campaignEntry(id, offset = 0) {
  const index2 = CAMPAIGN.findIndex((mission2) => mission2.id === id);
  const mission = index2 < 0 ? void 0 : CAMPAIGN[index2 + offset];
  return mission && { missionId: mission.id, seed: (index2 + offset) * 109 + 117 };
}
var arenaOptions = REGIONS.map((region) => ({ id: region.id, name: region.name + " Arena" }));
function expeditionFor(now) {
  const week = Math.floor((now - Date.UTC(2026, 0, 5)) / (7 * 864e5));
  const offset = (week % REGIONS.length + REGIONS.length) % REGIONS.length;
  return { seed: week + 87329 >>> 0, missionId: REGIONS[offset].missions[week % 2 === 0 ? 1 : 2].id, week };
}

// src/rootwarren.ts
var markKinds = { B: "bomb", H: "cover", "1": "first", "2": "second" };
function lesson(kind, title, briefing, hint, rows) {
  if (rows.length !== HEIGHT || rows.some((row) => row.length !== WIDTH)) {
    throw new Error("Invalid Rootwarren chamber dimensions for " + title);
  }
  const cells = rows.join("").split("");
  const marks = cells.flatMap((symbol, index2) => Object.hasOwn(markKinds, symbol) ? [{ point: { x: index2 % WIDTH, y: Math.floor(index2 / WIDTH) }, kind: markKinds[symbol] }] : []);
  const gate = cells.indexOf("G");
  return {
    kind,
    title,
    briefing,
    hint,
    cells,
    marks,
    gate: gate < 0 ? void 0 : { x: gate % WIDTH, y: Math.floor(gate / WIDTH) }
  };
}
var openingLessons = [
  lesson("corner", "Around the Hedge", "Blast the kit\u2019s crate and turn into the leaf-marked nook.", "Plant on the gold mark. Back up, then turn up into cover.", [
    "###############",
    "#a.c....#######",
    "#.#.#.#.#######",
    "#b.d+.C.#######",
    "#F#.#.#.#######",
    "#.....C.#######",
    "#####H#########",
    "#####.BK......#",
    "#########.#.#.#",
    "#########....E#",
    "###############"
  ]),
  lesson("lure", "Moth and Fuse", "Draw the moth down the lane and leave a bomb in its path.", "Get its attention at the gold mark, plant a bomb, then duck around the corner.", [
    "###############",
    "###############",
    "#.E..##########",
    "#abcd.#########",
    "#....H#########",
    "#.....B..M#####",
    "#.#.###########",
    "#.#RC##########",
    "#....##########",
    "###############",
    "###############"
  ]),
  lesson("chain", "The Second Spark", "Break the crate to find an extra bomb, then chain two bombs to open the root gate.", "Plant on 1 and 2, then back up and turn into the nook.", [
    "###############",
    "###############",
    "#abcd##########",
    "#.....#########",
    "#.#H###########",
    "#..+.21G......#",
    "#########.#.#.#",
    "#########.....#",
    "#########.#.E.#",
    "###############",
    "###############"
  ])
];
function rootwarrenLesson(mode, missionId, chamber) {
  if ((mode === "adventure" || mode === "challenge") && missionId === "roots-1") return openingLessons[chamber];
}

// src/engine.ts
var VISUAL_CUE_TICKS = {
  crate: 19,
  gate: 19,
  knockout: 22,
  "enemy-defeat": 17
};
var DEFAULT_SETTINGS = {
  mode: "adventure",
  missionId: CAMPAIGN[0].id,
  arena: "roots",
  seed: 117,
  teams: false,
  difficulty: "normal",
  crates: "normal",
  fuse: "classic"
};
var startingBuild = { range: BASE_BOMB_RANGE, capacity: 1, speed: 0 };
var upgradeLimit = { range: 6, capacity: 5, speed: 3 };
var bombBufferTicks = 3;
var DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};
var directionList = Object.keys(DIRECTIONS);
var FLAME_LINKS = { up: 1, down: 2, left: 4, right: 8 };
var spawns = [{ x: 1, y: 1 }, { x: 13, y: 9 }, { x: 13, y: 1 }, { x: 1, y: 9 }];
var coSpawns = [{ x: 1, y: 1 }, { x: 1, y: 3 }, { x: 3, y: 1 }, { x: 3, y: 3 }];
var levelSlots = [
  [5, 1],
  [9, 1],
  [13, 1],
  [13, 3],
  [13, 7],
  [13, 9],
  [9, 9],
  [5, 9],
  [1, 9],
  [3, 7],
  [7, 3],
  [9, 5],
  [5, 5],
  [11, 7]
];
var index = (point) => point.y * WIDTH + point.x;
var distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
var same = (a, b) => a.x === b.x && a.y === b.y;
var nextPoint = (point, direction) => ({
  x: point.x + DIRECTIONS[direction].x,
  y: point.y + DIRECTIONS[direction].y
});
var tileAt = (state2, point) => point.x < 0 || point.x >= WIDTH || point.y < 0 || point.y >= HEIGHT ? "wall" : state2.tiles[index(point)];
var shutterClosed = (point, tick) => (tick + point.x * 11 + point.y * 7) % 150 >= 91;
var passable = (state2, point, tick = state2.tick) => {
  const tile = tileAt(state2, point);
  return tile !== "wall" && tile !== "crate" && tile !== "root" && (tile !== "shutter" || !shutterClosed(point, tick));
};
var capacityFor = (player) => Math.max(1, player.capacity - Number(player.gadget === "shield"));
var moveDelay = (player) => Math.max(3, 6 - player.speed);
function slidePosition(from, to, progress) {
  const amount = Math.min(1, Math.max(0, progress));
  return { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount };
}
function playerPosition(player, tick) {
  const step = player.step;
  if (!step) return { x: player.x, y: player.y };
  const progress = (tick - step.started) / (player.moveAt - step.started);
  if (!step.corner) return slidePosition(step.from, player, progress);
  return slidePosition(slidePosition(step.from, step.corner, progress), slidePosition(step.corner, player, progress), progress);
}
var gridCell = (point) => ({ x: Math.round(point.x), y: Math.round(point.y) });
function playerCell(player, tick) {
  return gridCell(playerPosition(player, tick));
}
var canMove = (state2, point, tick = state2.tick) => passable(state2, point, tick) && !state2.bombs.some((bomb) => same(bomb, point));
function planPlayerMove(state2, player, direction, tick = state2.tick) {
  const origin = { x: player.x, y: player.y };
  const destination = nextPoint(origin, direction);
  if (!canMove(state2, destination, tick)) return;
  const stride = moveDelay(player);
  const current = player.step;
  if (!current || tick >= player.moveAt) {
    const passedCenter = current?.direction === direction && tick <= player.moveAt + 1;
    return { ...destination, moveAt: tick + stride, step: { from: origin, started: tick, direction, passedCenter } };
  }
  if (!current.direction || direction === current.direction) return;
  const from = playerPosition(player, tick);
  const heading = DIRECTIONS[current.direction];
  const reverse = same(DIRECTIONS[direction], { x: -heading.x, y: -heading.y });
  const offAxis = heading.x ? from.y !== origin.y : from.x !== origin.x;
  if (offAxis && !same(gridCell(from), origin) && !(reverse && current.corner)) return;
  if (reverse) {
    const remaining = Math.hypot(from.x - destination.x, from.y - destination.y);
    return { ...destination, moveAt: tick + Math.max(1, Math.ceil(remaining * stride)), step: { from, started: tick, direction } };
  }
  return { ...destination, moveAt: player.moveAt + stride, step: { from, started: tick, direction, corner: origin } };
}
function catchLateTurn(state2, player, forward, direction, tick) {
  const step = player.step;
  if (!step?.passedCenter || tick >= player.moveAt) return;
  const heading = DIRECTIONS[forward];
  const opening = { x: player.x - heading.x, y: player.y - heading.y };
  if (!same(step.from, opening)) return;
  const from = playerPosition(player, tick);
  const overshoot = distance(from, opening);
  if (overshoot > 0.67 || !canMove(state2, opening, tick)) return;
  const destination = nextPoint(opening, direction);
  if (!canMove(state2, destination, tick)) return;
  const stride = moveDelay(player);
  return {
    ...destination,
    moveAt: tick + stride + Math.ceil(overshoot * stride / 2),
    step: { from, started: tick, direction, corner: opening }
  };
}
function steerPlayer(state2, player, input, tick = state2.tick) {
  const forward = player.step?.direction;
  const queued = player.bufferedTurn && tick <= player.bufferedTurn.expires ? player.bufferedTurn : void 0;
  const followQueued = !input.alternate && queued && (!input.direction || input.direction === forward);
  const requested = input.turn ?? (followQueued ? queued.direction : input.direction);
  if (!requested) return {};
  const turn = planPlayerMove(state2, player, requested, tick);
  if (turn) return { move: turn };
  const perpendicular = forward && Boolean(DIRECTIONS[forward].x) !== Boolean(DIRECTIONS[requested].x);
  if (perpendicular && (!input.alternate || input.turn === requested)) {
    const recovered = catchLateTurn(state2, player, forward, requested, tick);
    if (recovered) return { move: recovered };
  }
  if (input.alternate) {
    if (canMove(state2, nextPoint(player, requested), tick)) return {};
    const alternate = input.direction === requested ? input.alternate : input.direction;
    return { move: alternate && planPlayerMove(state2, player, alternate, tick) };
  }
  const continuing = queued?.direction === requested;
  if (!perpendicular || !continuing && tick > player.moveAt) return {};
  const move = planPlayerMove(state2, player, forward, tick);
  if (!move && tick >= player.moveAt) return {};
  const entered = input.turn === requested || input.direction === requested;
  const bufferedTurn = !continuing || entered ? { direction: requested, expires: tick + 2 * moveDelay(player) } : queued;
  return { move, bufferedTurn };
}
function rng(seed) {
  let state2 = seed >>> 0;
  return () => {
    state2 = state2 + 1831565813 >>> 0;
    let value2 = Math.imul(state2 ^ state2 >>> 15, state2 | 1);
    value2 ^= value2 + Math.imul(value2 ^ value2 >>> 7, value2 | 61);
    return ((value2 ^ value2 >>> 14) >>> 0) / 4294967296;
  };
}
function emit(state2, kind, point) {
  state2.events.push({ id: ++state2.serial, tick: state2.tick, kind, x: point.x, y: point.y });
  if (state2.events.length > 28) state2.events.shift();
}
function addArenaBots(seats, total) {
  const used = new Set(seats.map((seat) => seat.critter));
  const bots = ["fox", "frog", "mole", "owl", "cat", "hare"].filter((critter) => !used.has(critter));
  return [...seats, ...Array.from({ length: Math.max(0, Math.min(4, total) - seats.length) }, (_, i) => ({
    id: "bot-" + i,
    critter: bots[i],
    gadget: "standard",
    bot: true
  }))];
}
function createGame(settings2, seats, checkpoint) {
  const arena = settings2.mode === "arena";
  const mission = missionFor(settings2.missionId);
  const state2 = {
    settings: settings2,
    tiles: [],
    players: seats.slice(0, 4).map((seat, position) => ({
      ...seat,
      ...spawns[position],
      facing: "down",
      team: settings2.teams ? position % 2 : position,
      ...startingBuild,
      hp: 1,
      shield: false,
      moveAt: 0,
      safeUntil: 0,
      brainAt: 0
    })),
    bombs: [],
    flames: [],
    items: [],
    hidden: {},
    enemies: [],
    targets: [],
    exit: { x: 13, y: 9 },
    stage: checkpoint?.stage ?? 0,
    stages: arena ? 1 : mission.chambers,
    tick: 0,
    elapsed: checkpoint?.elapsed ?? 0,
    limit: 0,
    score: checkpoint?.score ?? 0,
    discoveries: [...checkpoint?.discoveries ?? []],
    status: "playing",
    round: 1,
    wins: [0, 0, 0, 0],
    winner: null,
    restartAt: 0,
    events: [],
    cues: [],
    serial: 0,
    checkpoint: { stage: 0, score: 0, discoveries: [], builds: [], elapsed: 0 }
  };
  for (const player of state2.players) {
    const build = checkpoint?.builds.find((item) => item.id === player.id);
    if (build) {
      const { spareHeart, ...upgrades } = build;
      Object.assign(player, upgrades, { hp: spareHeart ? 2 : 1 });
    }
  }
  loadChamber(state2);
  return state2;
}
function placeFloor(state2, point) {
  state2.tiles[index(point)] = "floor";
  delete state2.hidden[index(point)];
}
function loadChamber(state2) {
  const mission = missionFor(state2.settings.missionId);
  const arena = state2.settings.mode === "arena";
  const feature = arena ? state2.settings.arena : regionFor(mission.id).id;
  state2.bombs = [];
  state2.flames = [];
  state2.cues = [];
  state2.items = [];
  state2.hidden = {};
  state2.enemies = [];
  state2.targets = [];
  state2.carving = void 0;
  state2.chainSupply = void 0;
  const timeLimit = mission.objective === "escape" ? 110 + state2.stage * 12 : 360;
  state2.limit = state2.tick + TICK_RATE * (arena ? 180 : state2.settings.mode === "challenge" ? Math.floor(timeLimit * 0.7) : timeLimit);
  const lesson2 = rootwarrenLesson(state2.settings.mode, mission.id, state2.stage);
  const origin = lesson2 ? loadRootwarrenLesson(state2, lesson2) : generateChamber(state2, mission, feature, arena);
  for (const [position, player] of state2.players.entries()) {
    if (arena || state2.stage === 0) Object.assign(player, startingBuild);
    Object.assign(player, origin[position], {
      hp: !arena && player.hp === 2 ? 2 : 1,
      shield: player.gadget === "shield",
      facing: "right",
      moveAt: state2.tick,
      step: void 0,
      bufferedTurn: void 0,
      bufferedBomb: void 0,
      safeUntil: state2.tick + 18,
      brainAt: state2.tick + (position + 1) * 2
    });
  }
  state2.checkpoint = {
    stage: state2.stage,
    score: state2.score,
    discoveries: [...state2.discoveries],
    elapsed: state2.elapsed,
    builds: state2.players.map(({ id, range, capacity, speed, hp }) => ({ id, range, capacity, speed, spareHeart: hp === 2 }))
  };
  emit(state2, "chamber", origin[0]);
}
function loadRootwarrenLesson(state2, lesson2) {
  const starts = [];
  state2.tiles = lesson2.cells.map((symbol, cell) => {
    const point = { x: cell % WIDTH, y: Math.floor(cell / WIDTH) };
    const seat = "abcd".indexOf(symbol);
    if (seat >= 0) starts[seat] = point;
    if (symbol === "E") state2.exit = point;
    if (symbol === "+" || symbol === "F") {
      state2.hidden[cell] = { ...point, kind: symbol === "+" ? "capacity" : "range" };
      return "crate";
    }
    if (symbol === "K") state2.targets.push({ ...point, done: false });
    if (symbol === "M") addEnemy(state2, point, "moth", 1).next = state2.tick + 30;
    if (symbol === "R" && !state2.discoveries.includes("roots:0")) {
      state2.hidden[cell] = { ...point, kind: "relic", relic: "roots:0" };
      state2.carving = { x: point.x - 1, y: point.y };
    }
    if (symbol === "#") return "wall";
    if (symbol === "G") return "root";
    if (symbol === "C" || symbol === "K" || symbol === "R") return "crate";
    return "floor";
  });
  if (lesson2.gate) state2.chainSupply = { x: lesson2.gate.x - 2, y: lesson2.gate.y };
  return starts;
}
function generateChamber(state2, mission, feature, arena) {
  const regionalIndex = REGIONS.findIndex((region) => region.id === feature);
  const finalBoss = !arena && mission.objective === "boss" && state2.stage === state2.stages - 1;
  const random = rng(state2.settings.seed ^ Math.imul(1 + state2.stage, 374761393) ^ Math.imul(state2.round, 1597334677));
  const density = arena ? { light: 0.24, normal: 0.4, dense: 0.56 }[state2.settings.crates] : 0.36 + state2.stage % 3 * 0.07;
  const points = Array.from({ length: WIDTH * HEIGHT }, (_, i) => ({ x: i % WIDTH, y: Math.floor(i / WIDTH) }));
  state2.tiles = points.map((point) => {
    const { x, y } = point;
    if (x === 0 || x === WIDTH - 1 || y === 0 || y === HEIGHT - 1 || x % 2 === 0 && y % 2 === 0) return "wall";
    if (random() > density) return "floor";
    const chance = random();
    const kind = chance < 0.23 ? "range" : chance < 0.42 ? "capacity" : chance < 0.52 ? "speed" : !arena && chance < 0.54 ? "heart" : void 0;
    if (kind) state2.hidden[index(point)] = { ...point, kind };
    return "crate";
  });
  const origin = arena ? spawns : coSpawns;
  for (const point of origin) {
    placeFloor(state2, point);
    for (const dir of directionList) {
      const adjacent = nextPoint(point, dir);
      if (tileAt(state2, adjacent) !== "wall") placeFloor(state2, adjacent);
    }
  }
  applyTerrain(state2, feature, arena, mission.id, finalBoss);
  const gateTrial = !arena && mission.id === "roots-2" && state2.stage === 1;
  if (gateTrial) {
    for (let y = 1; y < HEIGHT - 1; y++) {
      const point = { x: 7, y };
      placeFloor(state2, point);
      state2.tiles[index(point)] = y === 5 ? "root" : "wall";
    }
    for (let x = 2; x < 7; x++) placeFloor(state2, { x, y: 5 });
    placeFloor(state2, { x: 8, y: 5 });
    placeFloor(state2, { x: 9, y: 5 });
    placeFloor(state2, { x: 3, y: 4 });
  }
  if (!arena) {
    const end = state2.stage % 2 === 0 ? { x: 13, y: 9 } : { x: 13, y: 1 };
    state2.exit = end;
    placeFloor(state2, end);
    const available = levelSlots.map(([x, y]) => ({ x, y })).filter((point) => distance(point, coSpawns[0]) >= 5 && distance(point, end) >= 2 && tileAt(state2, point) !== "wall" && tileAt(state2, point) !== "root" && (!gateTrial || point.x >= 9));
    const choose = () => available.splice(Math.floor(random() * available.length), 1)[0];
    if (mission.objective === "rescue" || mission.objective === "relay" || !finalBoss && mission.objective === "boss") {
      const count2 = 2 + Number(state2.stage >= 2);
      for (let i = 0; i < count2; i++) {
        const point = choose();
        state2.targets.push({ ...point, done: false });
        placeFloor(state2, point);
        if (mission.objective === "rescue") state2.tiles[index(point)] = "crate";
      }
    }
    const count = finalBoss ? Math.min(1 + regionalIndex, 3) : Math.min(2 + regionalIndex + state2.stage + Math.floor((state2.players.length - 1) / 2), 7);
    for (let i = 0; i < count; i++) {
      const point = choose();
      if (!point) break;
      placeFloor(state2, point);
      const kind = ["beetle", "moth", "crab"][(i + state2.stage + regionalIndex) % 3];
      addEnemy(state2, point, kind, 1 + Number(kind === "crab"));
    }
    if (finalBoss) {
      const point = { x: 7, y: 5 };
      for (const tile of points) if (distance(tile, point) <= 3 && tileAt(state2, tile) === "crate") placeFloor(state2, tile);
      placeFloor(state2, point);
      addEnemy(state2, point, "boss", 4 + regionalIndex + Math.floor((state2.players.length - 1) / 2));
    }
    const missionIndex = regionFor(mission.id).missions.indexOf(mission);
    if (missionIndex === 0 && state2.stage === 1 || missionIndex === 2 && state2.stage === 2) {
      const relic = feature + ":" + Number(missionIndex === 2);
      const point = choose();
      if (point && !state2.discoveries.includes(relic)) {
        state2.tiles[index(point)] = "crate";
        state2.hidden[index(point)] = { ...point, kind: "relic", relic };
        state2.carving = directionList.map((direction) => nextPoint(point, direction)).find((next) => tileAt(state2, next) === "wall" && next.x > 0 && next.x < WIDTH - 1 && next.y > 0 && next.y < HEIGHT - 1) ?? point;
      }
    }
    if (gateTrial) {
      state2.chainSupply = { x: 5, y: 5 };
      const cell = index(state2.chainSupply);
      state2.tiles[cell] = "crate";
      state2.hidden[cell] = { ...state2.chainSupply, kind: "capacity" };
    }
  }
  const spareCrates = points.filter((point) => tileAt(state2, point) === "crate" && !state2.hidden[index(point)] && !state2.targets.some((target) => same(target, point)));
  if (!arena) spareCrates.sort((a, b) => distance(a, origin[0]) - distance(b, origin[0]));
  for (const kind of ["range", "capacity"]) {
    if (arena && Object.values(state2.hidden).some((item) => item.kind === kind)) continue;
    const point = arena ? spareCrates.splice(Math.floor(random() * spareCrates.length), 1)[0] : spareCrates.shift();
    if (point) state2.hidden[index(point)] = { ...point, kind };
  }
  return origin;
}
function applyTerrain(state2, feature, arena, missionId, boss) {
  const put = (x, y, tile) => {
    const point = { x, y };
    if (tileAt(state2, point) === "wall" || (arena ? spawns : coSpawns).some((spawn) => distance(point, spawn) < 2)) return;
    state2.tiles[index(point)] = tile;
    delete state2.hidden[index(point)];
  };
  if (feature === "roots") {
    const gates = missionId === "roots-1" && !arena ? [[8, 5], [10, 7]] : [[7, 3], [7, 5], [7, 7], [10, 5]];
    if (!boss) for (const [x, y] of gates) put(x, y, "root");
  }
  const openPosts = {
    reeds: [[4, 2], [6, 2], [6, 4], [10, 6], [10, 8], [12, 8]],
    ice: [[4, 4], [4, 6], [8, 4], [8, 6], [12, 4], [12, 6]],
    rails: [[4, 4], [4, 6], [8, 2], [8, 8], [12, 4], [12, 6]],
    vents: [[4, 6], [6, 4], [8, 6], [10, 4], [12, 8]],
    shutters: [[6, 4], [6, 6], [8, 4], [8, 6], [10, 4], [10, 6]]
  };
  for (const [x, y] of openPosts[feature] ?? []) placeFloor(state2, { x, y });
  if (feature === "reeds") for (const [x, y] of [[5, 2], [5, 3], [5, 6], [7, 3], [8, 5], [10, 3], [9, 7], [11, 6]]) put(x, y, "reed");
  if (feature === "ice") for (let x = 4; x < 13; x++) {
    put(x, 3, "ice");
    put(x, 7, "ice");
    if (x % 2 === 1) put(x, 5, "ice");
  }
  if (feature === "rails") for (let x = 1; x < 14; x++) {
    put(x, 5, "rail");
    put(x, state2.stage % 2 ? 3 : 7, "rail");
  }
  if (feature === "vents") for (const [x, y] of [[5, 3], [5, 7], [7, 5], [9, 3], [9, 7], [11, 5]]) put(x, y, "vent");
  if (feature === "shutters") for (const [x, y] of [[6, 3], [6, 7], [7, 4], [7, 6], [8, 3], [8, 7], [10, 5]]) put(x, y, "shutter");
}
function addEnemy(state2, point, kind, hp) {
  const enemy = {
    ...point,
    id: ++state2.serial,
    kind,
    hp,
    maxHp: hp,
    facing: "down",
    phase: "roam",
    home: point,
    followup: false,
    next: state2.tick + (kind === "boss" ? 45 : 120) + state2.enemies.length * 11,
    until: 0,
    safeUntil: 0
  };
  state2.enemies.push(enemy);
  return enemy;
}
function hazardAt(state2, point, tick = state2.tick) {
  const tile = tileAt(state2, point);
  if (state2.settings.mode === "arena") {
    const until = state2.limit - tick;
    const depth = Math.min(point.x - 1, WIDTH - 2 - point.x, point.y - 1, HEIGHT - 2 - point.y);
    if (depth >= 0 && depth < 4) {
      const hitAt = (48 - depth * 10) * TICK_RATE;
      if (until < hitAt) return "hit";
      if (until < hitAt + 75) return "warn";
    }
  }
  if (tile === "rail") {
    const phase = (tick + point.y * 26) % 210;
    if (phase > 165) return "warn";
    if (phase < 47 && Math.abs(point.x - 1 - Math.floor(phase / 3)) <= 1) return "hit";
  }
  let warning = false;
  for (const center of [point, ...directionList.map((direction) => nextPoint(point, direction))]) {
    if (tileAt(state2, center) !== "vent" || !passable(state2, point, tick)) continue;
    const phase = (tick + center.x * 8 + center.y * 7) % 185;
    if (phase >= 162) warning = true;
    if (phase < 17) return "hit";
  }
  return warning ? "warn" : null;
}
function blocksBlast(tile, point, tick) {
  return tile === "wall" || tile === "reed" || tile === "root" || tile === "shutter" && shutterClosed(point, tick);
}
function blastPoints(state2, bomb, tick = state2.tick, struckGates) {
  if (!passable(state2, bomb, tick)) return [];
  const affected = [{ x: bomb.x, y: bomb.y }];
  for (const direction of bomb.direction ? [bomb.direction] : directionList) {
    let point = bomb;
    for (let i = 0; i < bomb.range; i++) {
      point = nextPoint(point, direction);
      const tile = tileAt(state2, point);
      if (blocksBlast(tile, point, tick)) {
        if (tile === "root" && i < 3) struckGates?.add(index(point));
        break;
      }
      affected.push(point);
      if (tile === "crate") break;
    }
  }
  return affected;
}
function newBomb(state2, player) {
  const cell = playerCell(player, state2.tick);
  return {
    id: state2.serial + 1,
    owner: player.id,
    ...cell,
    range: player.range + (player.gadget === "directional" ? ROOT_LANCE_BONUS : 0),
    direction: player.gadget === "directional" ? player.facing : void 0,
    slide: tileAt(state2, cell) === "ice" ? player.facing : void 0,
    nextSlide: state2.tick + 4,
    plantedAt: state2.tick,
    end: state2.tick + bombFuseFor(player.gadget, state2.settings.fuse === "quick")
  };
}
function explode(state2) {
  const queue = state2.bombs.filter((bomb) => bomb.end <= state2.tick || state2.flames.some((flame) => same(bomb, flame)));
  if (!queue.length) return;
  let chained = false;
  const struckGates = /* @__PURE__ */ new Set();
  const hitTiles = /* @__PURE__ */ new Set();
  while (queue.length) {
    const bomb = queue.shift();
    const position = state2.bombs.indexOf(bomb);
    if (position < 0) continue;
    state2.bombs.splice(position, 1);
    const points = blastPoints(state2, bomb, state2.tick, struckGates);
    const footprint = new Set(points.map(index));
    emit(state2, "blast", bomb);
    for (const point of points) {
      const cell = index(point);
      hitTiles.add(cell);
      let links = 0;
      for (const direction of directionList) {
        if (footprint.has(index(nextPoint(point, direction)))) links |= FLAME_LINKS[direction];
      }
      state2.flames.push({ ...point, end: state2.tick + 12, links, origin: same(point, bomb) });
      for (const other of state2.bombs) if (same(other, point) && !queue.includes(other)) {
        queue.push(other);
        chained = true;
      }
      if (state2.settings.mode !== "arena" && missionFor(state2.settings.missionId).objective !== "rescue") {
        for (const target of state2.targets) if (same(target, point) && !target.done) {
          target.done = true;
          state2.score += 120;
          emit(state2, "relay", target);
        }
      }
    }
  }
  const revealed = [];
  let firstBrokenCrate;
  for (const cell of hitTiles) if (state2.tiles[cell] === "crate") {
    state2.tiles[cell] = "floor";
    const point = { x: cell % WIDTH, y: Math.floor(cell / WIDTH) };
    state2.cues.push({ ...point, kind: "crate", tick: state2.tick });
    firstBrokenCrate ??= point;
    const loot = state2.hidden[cell];
    if (loot) revealed.push(loot);
    delete state2.hidden[cell];
    state2.score += 10;
  }
  if (firstBrokenCrate) emit(state2, "crate-break", firstBrokenCrate);
  state2.items = state2.items.filter((item) => !hitTiles.has(index(item))).concat(revealed);
  if (chained) for (const cell of struckGates) {
    state2.tiles[cell] = "floor";
    state2.score += 60;
    const point = { x: cell % WIDTH, y: Math.floor(cell / WIDTH) };
    state2.cues.push({ ...point, kind: "gate", tick: state2.tick });
    emit(state2, "gate", point);
  }
}
function slideBombs(state2) {
  for (const bomb of state2.bombs) if (bomb.slide && bomb.nextSlide <= state2.tick) {
    const next = nextPoint(bomb, bomb.slide);
    if (canMove(state2, next) && !state2.players.some((player) => player.hp > 0 && same(next, playerCell(player, state2.tick)))) {
      Object.assign(bomb, next);
      bomb.nextSlide = state2.tick + 4;
      if (tileAt(state2, bomb) !== "ice") bomb.slide = void 0;
    } else bomb.slide = void 0;
  }
}
function hurt(state2, player, cell) {
  if (player.safeUntil > state2.tick || player.hp <= 0) return false;
  player.safeUntil = state2.tick + 42;
  if (player.shield) player.shield = false;
  else player.hp--;
  emit(state2, player.hp === 0 ? "knockout" : "hurt", cell);
  if (player.hp === 0) state2.cues.push({
    ...playerPosition(player, state2.tick),
    kind: "knockout",
    tick: state2.tick,
    critter: player.critter,
    facing: player.facing
  });
  return true;
}
function facingToward(from, to) {
  return Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? to.x >= from.x ? "right" : "left" : to.y >= from.y ? "down" : "up";
}
function enemyStep(state2, enemy) {
  if (enemy.hp <= 0) return;
  if (state2.flames.some((flame) => same(flame, enemy)) && enemy.safeUntil <= state2.tick && (enemy.kind !== "boss" || enemy.phase === "stunned")) {
    enemy.safeUntil = state2.tick + 21;
    enemy.hp--;
    emit(state2, "hurt", enemy);
    if (enemy.hp === 0) {
      state2.cues.push({ kind: "enemy-defeat", x: enemy.x, y: enemy.y, tick: state2.tick, enemy: enemy.kind });
      state2.score += enemy.kind === "boss" ? 800 : 90;
      return;
    }
  }
  const target = state2.players.filter((player) => player.hp > 0).sort((a, b) => distance(a, enemy) - distance(b, enemy))[0];
  if (!target || state2.tick < enemy.next) return;
  const biome = enemy.kind === "boss" ? regionFor(state2.settings.missionId).id : void 0;
  if (enemy.phase === "warn") {
    if (biome === "vents") {
      for (const direction of directionList) for (let point = nextPoint(enemy, direction), i = 0; i < 3; i++, point = nextPoint(point, direction)) {
        if (!passable(state2, point)) break;
        state2.flames.push({ ...point, end: state2.tick + 16 });
      }
      enemy.phase = "stunned";
      enemy.next = state2.tick + 138;
      emit(state2, "blast", enemy);
      return;
    }
    enemy.phase = "charge";
    enemy.next = state2.tick;
    enemy.until = state2.tick + (biome === "ice" ? 49 : enemy.kind === "boss" ? 35 : enemy.kind === "moth" ? 14 : 22);
    return;
  }
  if (enemy.phase === "charge") {
    const point = nextPoint(enemy, enemy.facing);
    const bomb = state2.bombs.find((item) => same(item, point));
    if (bomb && enemy.kind !== "moth") {
      const destination = nextPoint(point, enemy.facing);
      if (canMove(state2, destination)) {
        const farther = nextPoint(destination, enemy.facing);
        Object.assign(bomb, biome === "rails" && canMove(state2, farther) ? farther : destination);
      }
    }
    if (state2.tick >= enemy.until || !canMove(state2, point)) {
      if (biome === "shutters" && !enemy.followup) {
        enemy.followup = true;
        enemy.facing = facingToward(enemy, target);
        enemy.phase = "warn";
        enemy.next = state2.tick + 31;
        emit(state2, "warn", enemy);
        return;
      }
      enemy.followup = false;
      enemy.phase = "stunned";
      enemy.next = state2.tick + (enemy.kind === "boss" ? 150 : 31);
    } else {
      if (biome === "reeds" && tileAt(state2, point) === "reed") placeFloor(state2, point);
      if (biome === "ice" && tileAt(state2, point) === "floor" && !same(point, state2.exit)) state2.tiles[index(point)] = "ice";
      Object.assign(enemy, point);
      enemy.next = state2.tick + (enemy.kind === "boss" ? 5 : 7);
    }
    return;
  }
  if (enemy.phase === "stunned") enemy.phase = "roam";
  const gap = distance(enemy, target);
  const aligned = enemy.x === target.x || enemy.y === target.y;
  const directions2 = directionList.filter((dir) => canMove(state2, nextPoint(enemy, dir)));
  const aim = facingToward(enemy, target);
  const chargeRange = enemy.kind === "boss" ? 9 : enemy.kind === "moth" ? 3 : 4;
  const canAttack = biome === "vents" ? gap >= 1 && gap <= 5 : aligned && gap >= 1 && gap <= chargeRange && passable(state2, nextPoint(enemy, aim));
  if (canAttack) {
    enemy.phase = "warn";
    enemy.facing = aim;
    enemy.next = state2.tick + (enemy.kind === "boss" ? 35 : 24);
    emit(state2, "warn", enemy);
    return;
  }
  const goal = enemy.kind === "crab" && gap > 4 ? state2.targets.find((item) => !item.done) ?? state2.exit : enemy.kind !== "boss" && gap > 7 ? enemy.home : enemy.kind === "moth" ? nextPoint(target, target.facing) : target;
  const stride = enemy.kind === "moth" ? 13 : enemy.kind === "crab" ? 26 : 20;
  const risk = forecast(state2);
  const queue = [];
  const seen = /* @__PURE__ */ new Set([index(enemy)]);
  for (const direction of directions2) {
    const point = nextPoint(enemy, direction);
    if (risk.safe(point, state2.tick, state2.tick + stride)) {
      queue.push({ point, first: direction, steps: 1 });
      seen.add(index(point));
    }
  }
  let best;
  let rating = -distance(enemy, goal) * 3;
  for (let i = 0; i < queue.length; i++) {
    const { point, first, steps } = queue[i];
    const value2 = -distance(point, goal) * 3 - steps * 0.45;
    if (value2 > rating) {
      rating = value2;
      best = first;
    }
    if (steps === 8) continue;
    for (const direction of directionList) {
      const next = nextPoint(point, direction);
      if (!seen.has(index(next)) && canMove(state2, next)) {
        seen.add(index(next));
        queue.push({ point: next, first, steps: steps + 1 });
      }
    }
  }
  if (best) {
    enemy.facing = best;
    Object.assign(enemy, nextPoint(enemy, best));
  }
  enemy.next = state2.tick + (enemy.kind === "moth" ? 13 : enemy.kind === "crab" ? 26 : 20);
}
function forecast(state2) {
  const bombs = state2.bombs;
  const ranges = bombs.map((bomb) => {
    const origin = blastPoints(state2, bomb, bomb.end);
    if (!bomb.slide) return origin;
    let projected = bomb;
    for (let tick = bomb.nextSlide; tick <= bomb.end && tileAt(state2, projected) === "ice"; tick += 4) {
      const point = nextPoint(projected, bomb.slide);
      if (!passable(state2, point, tick) || bombs.some((other) => other !== bomb && same(other, point))) break;
      projected = point;
    }
    return same(projected, bomb) ? origin : [...origin, ...blastPoints(state2, { ...bomb, ...projected }, bomb.end)];
  });
  const times = bombs.map((bomb) => bomb.end);
  for (let pass = 0; pass < bombs.length; pass++) {
    let changed = false;
    for (const [i, points] of ranges.entries()) {
      for (const [j, bomb] of bombs.entries()) if (times[j] > times[i] && points.some((point) => same(point, bomb))) {
        times[j] = times[i];
        changed = true;
      }
    }
    if (!changed) break;
  }
  const risk = /* @__PURE__ */ new Map();
  const add = (point, value2) => {
    const cell = index(point);
    const existing = risk.get(cell) ?? [];
    existing.push(value2);
    risk.set(cell, existing);
  };
  for (const flame of state2.flames) add(flame, { start: state2.tick, end: flame.end });
  for (const [i, points] of ranges.entries()) for (const point of points) add(point, { start: times[i], end: times[i] + 12 });
  return {
    safe(point, from, to) {
      return !(risk.get(index(point)) ?? []).some((window2) => window2.start < to && window2.end > from) && hazardAt(state2, point, from) !== "hit" && hazardAt(state2, point, to) !== "hit";
    }
  };
}
function arenaForecast(state2, extra) {
  const risk = /* @__PURE__ */ new Map();
  const blocked = /* @__PURE__ */ new Map();
  const add = (map, point, start, end) => {
    const cell = index(point);
    const intervals = map.get(cell) ?? [];
    intervals.push({ start, end });
    map.set(cell, intervals);
  };
  for (const flame of state2.flames) add(risk, flame, state2.tick, flame.end);
  let until = state2.tick + 32;
  const placements = [...state2.bombs, ...extra ? [extra] : []];
  if (placements.length) {
    const sim = {
      ...state2,
      tiles: state2.tiles.slice(),
      bombs: placements.map((bomb) => ({ ...bomb })),
      flames: state2.flames.slice(),
      events: [],
      cues: [],
      items: [],
      targets: [],
      hidden: {}
    };
    const blast = () => {
      const before = sim.flames.length;
      explode(sim);
      for (const flame of sim.flames.slice(before)) {
        add(risk, flame, sim.tick, flame.end);
        until = Math.max(until, flame.end);
      }
    };
    for (const bomb of sim.bombs) add(blocked, bomb, sim.tick, sim.tick + 1);
    slideBombs(sim);
    blast();
    while (sim.bombs.length) {
      const next = Math.min(...sim.bombs.map((bomb) => Math.min(bomb.end, bomb.slide ? bomb.nextSlide : Infinity)));
      for (const bomb of sim.bombs) add(blocked, bomb, sim.tick, next + 1);
      sim.tick = next;
      sim.flames = sim.flames.filter((flame) => flame.end > next);
      slideBombs(sim);
      blast();
    }
  }
  const occupied = (map, point, from, to) => map.get(index(point))?.some((window2) => window2.start < to && window2.end > from) ?? false;
  const timedTerrain = state2.settings.arena === "rails" || state2.settings.arena === "vents";
  const terrain = /* @__PURE__ */ new Map();
  return {
    until,
    canEnter(point, tick) {
      return passable(state2, point, tick) && !occupied(blocked, point, tick, tick + 1);
    },
    safe(point, from, to) {
      if (to <= from) return true;
      if (occupied(risk, point, from, to)) return false;
      if (!timedTerrain) return hazardAt(state2, point, to - 1) !== "hit";
      for (let tick = from; tick < to; tick++) {
        const key = tick * WIDTH * HEIGHT + index(point);
        let clear = terrain.get(key);
        if (clear === void 0) {
          clear = hazardAt(state2, point, tick) !== "hit";
          terrain.set(key, clear);
        }
        if (!clear) return false;
      }
      return true;
    }
  };
}
function botRoute(state2, player, threat, depth, evaluate, stopAt = Infinity) {
  const queue = [{ point: player, depth: 0 }];
  const seen = /* @__PURE__ */ new Set();
  let best = { score: evaluate(player, state2.tick, 0) };
  if (best.score >= stopAt) return best;
  const stride = moveDelay(player);
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    if (node.depth >= depth) continue;
    const depart = state2.tick + node.depth * stride;
    const arrival = depart + stride;
    const count = node.depth + 1;
    for (const direction of directionList) {
      const point = nextPoint(node.point, direction);
      if (!threat.canEnter(point, depart)) continue;
      const enter = depart + (direction === "up" || direction === "left" ? Math.floor(stride / 2) + 1 : Math.ceil(stride / 2));
      if (!threat.safe(node.point, Math.max(depart, player.safeUntil), enter) || !threat.safe(point, Math.max(enter, player.safeUntil), arrival + 1)) continue;
      const key = count * WIDTH * HEIGHT + index(point);
      if (seen.has(key)) continue;
      seen.add(key);
      const first = node.first ?? direction;
      queue.push({ point, first, depth: count });
      const score = evaluate(point, arrival, count);
      if (score >= stopAt) return { direction: first, score };
      if (score > best.score) best = { direction: first, score };
    }
  }
  return best;
}
function botInput(state2, player, mayPlant = true) {
  const depth = state2.settings.difficulty === "easy" ? 4 : state2.settings.difficulty === "hard" ? 9 : 6;
  const escapeDepth = Math.max(5, depth);
  const threat = arenaForecast(state2);
  const clear = (point, at) => threat.safe(point, at, Math.max(at + 8, threat.until));
  if (!clear(player, state2.tick)) {
    const escape = botRoute(state2, player, threat, escapeDepth, (point, at, steps) => clear(point, at) ? 100 - steps : steps, 100 - escapeDepth);
    if (escape.direction) return { direction: escape.direction };
    return {};
  }
  const opponents = state2.players.filter((other) => other.hp > 0 && other.team !== player.team);
  const opponent = opponents.sort((a, b) => distance(a, player) - distance(b, player))[0];
  const gap = opponent ? distance(opponent, player) : Infinity;
  if (mayPlant && state2.bombs.filter((item2) => item2.owner === player.id).length < capacityFor(player)) {
    const aims = player.gadget === "directional" || tileAt(state2, player) === "ice" ? directionList : [player.facing];
    for (const facing of aims) {
      const bomb = newBomb(state2, { ...player, facing });
      if (!canMove(state2, bomb)) continue;
      const blast = blastPoints(state2, bomb);
      const opensRoute = opponent && blast.some((point) => tileAt(state2, point) === "crate" && (gap > 2 || distance(point, opponent) < gap));
      const pressuresOpponent = opponents.some((other) => blast.some((point) => same(point, other) || same(point, playerCell(other, state2.tick))));
      if (!opensRoute && !pressuresOpponent) continue;
      const projected = arenaForecast(state2, bomb);
      const escape = botRoute(state2, player, projected, escapeDepth, (point, at, steps) => projected.safe(point, at, Math.max(at + 8, projected.until)) ? 100 - steps : -Infinity, 100 - escapeDepth);
      if (escape.score > 0) return { bomb: true, direction: escape.direction, turn: facing };
    }
  }
  const item = state2.items.filter((value2) => value2.kind !== "relic" && value2.kind !== "heart" && player[value2.kind] < upgradeLimit[value2.kind] && clear(value2, state2.tick)).sort((a, b) => distance(a, player) - distance(b, player))[0];
  const aim = item && distance(item, player) <= depth && gap > 2 ? item : opponent;
  if (!aim) return {};
  const approach = botRoute(state2, player, threat, depth, (point, at, steps) => (clear(point, at) ? 0 : -30) - distance(point, aim) * 3 - steps * 0.35);
  return { direction: approach.direction };
}
function handlePlayer(state2, player, input) {
  if (player.hp <= 0) return;
  const facing = input.turn ?? input.direction;
  if (facing) player.facing = facing;
  const request = input.bomb ? { expires: state2.tick + bombBufferTicks, facing: player.facing } : player.bufferedBomb;
  player.bufferedBomb = void 0;
  if (request && request.expires >= state2.tick) {
    if (state2.bombs.filter((bomb) => bomb.owner === player.id).length < capacityFor(player)) {
      const bomb = newBomb(state2, { ...player, facing: request.facing });
      if (canMove(state2, bomb)) {
        emit(state2, "plant", bomb);
        state2.bombs.push(bomb);
      } else if (!player.bot && player.step && player.moveAt > state2.tick) {
        player.bufferedBomb = request;
      }
    }
  }
  if (player.bot) {
    const move = input.direction && planPlayerMove(state2, player, input.direction);
    if (move) Object.assign(player, move);
  } else {
    const steering = steerPlayer(state2, player, input);
    player.bufferedTurn = steering.bufferedTurn;
    if (steering.move) Object.assign(player, steering.move);
  }
}
function updateArena(state2) {
  const active2 = new Set(state2.players.filter((player) => player.hp > 0).map((player) => player.team));
  if (active2.size > 1 && state2.tick < state2.limit) return;
  state2.winner = active2.size === 1 ? [...active2][0] : null;
  if (state2.winner !== null) state2.wins[state2.winner]++;
  const maximum = Math.max(...state2.wins);
  if (maximum >= 2 || state2.round >= 5) {
    state2.status = "cleared";
    const leaders = state2.wins.flatMap((wins, team) => wins === maximum ? [team] : []);
    state2.winner = leaders.length === 1 ? leaders[0] : null;
    emit(state2, "win", spawns[0]);
    return;
  }
  state2.status = "between";
  state2.restartAt = state2.tick + 80;
}
function updateCampaign(state2) {
  if (state2.players.every((player) => player.hp <= 0) || state2.tick >= state2.limit) {
    state2.status = "failed";
    emit(state2, "lose", state2.exit);
    return;
  }
  if (!exitOpen(state2) || !state2.players.some((player) => player.hp > 0 && same(playerCell(player, state2.tick), state2.exit))) return;
  state2.score += 400 + Math.min(360, Math.floor((state2.limit - state2.tick) / 30));
  if (state2.stage + 1 >= state2.stages) {
    state2.status = "cleared";
    emit(state2, "win", state2.exit);
  } else {
    state2.stage++;
    loadChamber(state2);
  }
}
function exitOpen(state2) {
  const lesson2 = rootwarrenLesson(state2.settings.mode, state2.settings.missionId, state2.stage);
  if (lesson2?.kind === "lure") return state2.enemies.every((enemy) => enemy.hp === 0);
  if (lesson2?.gate) return tileAt(state2, lesson2.gate) !== "root";
  return state2.targets.every((target) => target.done) && !state2.enemies.some((enemy) => enemy.kind === "boss" && enemy.hp > 0);
}
function tickGame(state2, inputs = {}) {
  if (state2.status === "cleared" || state2.status === "failed") return;
  state2.tick++;
  if (state2.cues.length) state2.cues = state2.cues.filter((cue) => cue.tick + VISUAL_CUE_TICKS[cue.kind] > state2.tick);
  if (state2.status === "between") {
    if (state2.tick >= state2.restartAt) {
      state2.round++;
      state2.status = "playing";
      loadChamber(state2);
    }
    return;
  }
  state2.elapsed++;
  state2.flames = state2.flames.filter((flame) => flame.end > state2.tick);
  const previousPlayerCells = state2.enemies.length ? state2.players.map((player) => index(playerCell(player, state2.tick - 1))) : [];
  for (const player of state2.players) {
    if (player.hp <= 0) continue;
    if (player.bot) {
      if (player.moveAt > state2.tick) continue;
      const mayPlant = player.brainAt <= state2.tick;
      const input = botInput(state2, player, mayPlant);
      if (mayPlant) player.brainAt = state2.tick + (state2.settings.difficulty === "hard" ? 4 : state2.settings.difficulty === "easy" ? 13 : 7);
      handlePlayer(state2, player, input);
    } else {
      handlePlayer(state2, player, inputs[player.id] ?? {});
    }
  }
  slideBombs(state2);
  explode(state2);
  const previousEnemyCells = state2.enemies.map(index);
  for (const enemy of state2.enemies) enemyStep(state2, enemy);
  const rescue = state2.settings.mode !== "arena" && missionFor(state2.settings.missionId).objective === "rescue";
  for (const [i, player] of state2.players.entries()) {
    if (player.hp <= 0) continue;
    const cell = playerCell(player, state2.tick);
    const occupied = index(cell);
    const contact = state2.enemies.find((enemy, j) => enemy.hp > 0 && (index(enemy) === occupied || previousEnemyCells[j] === occupied && index(enemy) === previousPlayerCells[i]));
    if (contact || state2.flames.some((flame) => same(flame, cell)) || hazardAt(state2, cell) === "hit") {
      if (hurt(state2, player, cell) && contact) contact.contactAt = state2.tick;
    }
    if (player.hp <= 0) continue;
    const item = state2.items.find((value2) => same(cell, value2) && (value2.kind !== "heart" || player.hp === 1));
    if (item) {
      state2.items.splice(state2.items.indexOf(item), 1);
      if (item.kind === "range" || item.kind === "capacity" || item.kind === "speed") {
        player[item.kind] = Math.min(upgradeLimit[item.kind], player[item.kind] + 1);
      }
      if (item.kind === "heart") player.hp = 2;
      if (item.relic && !state2.discoveries.includes(item.relic)) state2.discoveries.push(item.relic);
      state2.score += item.kind === "relic" ? 350 : 40;
      emit(state2, "pickup", item);
    }
    if (rescue) {
      const target = state2.targets.find((value2) => !value2.done && same(value2, cell) && tileAt(state2, value2) === "floor");
      if (target) {
        target.done = true;
        state2.score += 120;
        emit(state2, "rescue", target);
      }
    }
  }
  if (state2.settings.mode === "arena") updateArena(state2);
  else {
    const supply = state2.chainSupply;
    if (supply && tileAt(state2, { x: supply.x + 2, y: supply.y }) === "root" && state2.players.reduce((total, player) => total + (player.hp > 0 ? capacityFor(player) : 0), 0) === 1 && ![...state2.items, ...Object.values(state2.hidden)].some((item) => item.kind === "capacity" && item.x < supply.x + 2) && !state2.flames.some((flame) => same(flame, supply)) && canMove(state2, supply)) {
      state2.items.push({ ...supply, kind: "capacity" });
    }
    updateCampaign(state2);
  }
}

// src/critters.ts
var outline = "#28262c";
var cream = "#ffedcb";
var CRITTER_SIZE = 24;
var cycles = {
  hare: { distance: 0.85, lift: 4, squash: 1 },
  fox: { distance: 0.84, lift: 2, squash: 0 },
  frog: { distance: 1, lift: 8, squash: 4 },
  mole: { distance: 0.76, lift: 1, squash: 2 },
  owl: { distance: 1.15, lift: 4, squash: 0 },
  cat: { distance: 1.05, lift: 1, squash: 2 }
};
var movingFrames = [1, 2, 3, 4];
function critterGait(critter, traveled, weight) {
  if (weight <= 0) return { frame: 0, lift: 0, squash: 0 };
  const cycle = cycles[critter];
  const phase = traveled % cycle.distance / cycle.distance;
  const arc = Math.sin(phase * Math.PI) ** 2;
  return {
    frame: movingFrames[Math.floor(phase * movingFrames.length)],
    lift: cycle.lift * arc * weight,
    squash: cycle.squash * Math.max(0, 1 - arc * 2) * weight
  };
}
function eye(p, x, y, pose, height = 3) {
  x += pose.gaze;
  if (pose.knockedOut) {
    p(outline, x - 1, y, 1, 3);
    p(outline, x + 1, y, 1, 3);
    p(outline, x, y + 1, 1, 1);
  } else {
    p(outline, x, y, 2, height);
    p("#fff5df", x, y, 1, 1);
  }
}
function hare(p, pose) {
  const fur = "#eec06c";
  const stretch = pose.frame === 2 || pose.frame === 3;
  for (const root of [5, 14]) {
    const x = root - (stretch ? pose.gaze || 1 : 0);
    p(outline, x + 1, 0, 4, 2);
    p(outline, x, 2, 6, 9);
    p(fur, x + 1, 1, 4, 9);
    p("#d68e89", x + 2, 2, 2, 7);
    p("#f3a8a0", x + 2, 2, 1, 5);
  }
  p(outline, 6, 15, 13, 8);
  p("#ca925a", 7, 16, 11, 6);
  p(cream, 9, 17, 7, 4);
  p(outline, 3, 17, 4, 4);
  p("#f7d995", 4, 18, 2, 2);
  const toes = stretch ? 20 : 22;
  p(outline, stretch ? 4 : 5, pose.frame ? toes : 21, 6, 2);
  p(outline, 14, toes, 6, 2);
  p(fur, stretch ? 5 : 6, pose.frame ? toes : 21, 4, 1);
  p(fur, 15, toes, 4, 1);
  p(outline, 6, 8, 13, 2);
  p(outline, 4, 10, 17, 7);
  p(outline, 6, 17, 13, 3);
  p(fur, 6, 9, 13, 9);
  p(fur, 5, 11, 15, 6);
  p("#ffda84", 7, 10, 9, 2);
  p(cream, 7, 15, 11, 3);
  p("#f0b083", 5, 14, 3, 2);
  p("#f0b083", 17, 14, 3, 2);
  eye(p, 8, 12, pose);
  eye(p, 15, 12, pose);
  p("#9c5558", 11, 15, 3, 1);
  p(outline, 12, 16, 1, 1);
  p("#fff8e5", 11, 17, 2, 2);
  p("#ae7653", 12, 18, 1, 1);
}
function fox(p, pose) {
  const fur = "#e08652";
  const swish = [0, -2, -1, 1, 0][pose.frame];
  p(outline, 20, 8 + swish, 3, 2);
  p(outline, 18, 10 + swish, 6, 9);
  p(outline, 16, 16, 7, 6);
  p(outline, 13, 19, 8, 4);
  p("#af593f", 16, 18, 5, 4);
  p(fur, 19, 11 + swish, 4, 8);
  p(fur, 18, 16, 4, 4);
  p(cream, 21, 9 + swish, 2, 2);
  p(cream, 19, 11 + swish, 4, 3);
  p("#edc6a0", 21, 14 + swish, 2, 1);
  p(outline, 4, 15, 13, 8);
  p("#ad5a49", 5, 16, 11, 6);
  p(cream, 6, 17, 7, 4);
  const reach = [0, -2, 0, 2, 0][pose.frame];
  if (pose.frame) {
    p(outline, 4 - reach, 20, 4, 3);
    p(outline, 14 - reach, 20, 4, 3);
    p("#9b5c4c", 5 - reach, 21, 2, 1);
    p("#9b5c4c", 15 - reach, 21, 2, 1);
  }
  p(outline, 4 + reach, 21, 5, 2);
  p(outline, 12 + reach, 22, 5, 2);
  p("#633c40", 5 + reach, 21, 3, 1);
  p("#633c40", 13 + reach, 22, 3, 1);
  for (const x of [3, 13]) {
    p(outline, x + 1, 3, 3, 2);
    p(outline, x, 5, 5, 3);
    p(outline, x, 8, 6, 3);
    p(fur, x + 1, 5, 3, 5);
    p("#9a5551", x + 2, 5, 1, 3);
  }
  p(outline, 4, 8, 14, 3);
  p(outline, 2, 11, 18, 4);
  p(outline, 5, 15, 12, 3);
  p(fur, 4, 9, 14, 6);
  p("#f4a568", 6, 9, 9, 2);
  p(cream, 3, 13, 6, 2);
  p(cream, 13, 13, 6, 2);
  p(cream, 6, 14, 10, 3);
  eye(p, 6, 11, pose, 2);
  eye(p, 13, 11, pose, 2);
  p(outline, 9, 15, 4, 1);
  p("#554047", 10, 16, 2, 1);
}
function frog(p, pose) {
  const skin = "#92bc64";
  p(outline, 4, 8, 16, 2);
  p(outline, 2, 10, 20, 10);
  p(outline, 4, 20, 16, 2);
  p("#5c8d5b", 3, 12, 18, 8);
  p(skin, 3, 9, 18, 7);
  p("#b3d67d", 6, 12, 12, 4);
  for (const x of [4, 14]) {
    p(outline, x + 1, 4, 5, 2);
    p(outline, x, 6, 7, 5);
    p(skin, x + 1, 5, 5, 6);
    p("#f5eeb4", x + 1, 6, 5, 4);
    eye(p, x + 3, 7, pose);
  }
  p("#60935d", 4, 12, 2, 2);
  p("#60935d", 18, 12, 2, 2);
  p("#507c56", 9, 13, 1, 1);
  p("#507c56", 14, 13, 1, 1);
  p("#eadba0", 5, 16, 14, 3);
  p("#c7c68a", 7, 19, 10, 2);
  p("#3d5843", 5, 15, 1, 2);
  p("#3d5843", 18, 15, 1, 2);
  p("#3d5843", 6, 17, 12, 1);
  const tuck = [0, 0, 2, 3, 1][pose.frame];
  const left = 1 + tuck;
  const right = 16 - tuck;
  p(outline, left, 20 - tuck, 7, 3);
  p(outline, right, 21 - tuck, 7, 3);
  p(skin, left + 1, 20 - tuck, 5, 2);
  p(skin, right + 1, 21 - tuck, 5, 2);
  p("#bfd886", left + 2, 21 - tuck, 1, 1);
  p("#bfd886", right + 4, 22 - tuck, 1, 1);
}
function mole(p, pose) {
  const fur = "#9388ac";
  p(outline, 8, 4, 8, 2);
  p(outline, 5, 6, 14, 3);
  p(outline, 3, 9, 18, 11);
  p(outline, 5, 20, 14, 3);
  p("#686181", 4, 10, 16, 10);
  p("#686181", 6, 19, 12, 3);
  p(fur, 6, 7, 12, 10);
  p(fur, 4, 10, 16, 5);
  p("#b7a6c6", 8, 5, 8, 2);
  p("#b7a6c6", 6, 7, 8, 2);
  p("#c7abc4", 8, 12, 8, 7);
  p("#dbadad", 7, 14, 10, 3);
  eye(p, 7, 11, pose, 2);
  eye(p, 15, 11, pose, 2);
  p("#a55d7a", 9, 13, 6, 4);
  p("#d6899e", 8, 14, 8, 2);
  p("#edabb6", 10, 13, 4, 2);
  p(outline, 11, 17, 2, 1);
  const reach = [0, -1, -3, 1, 2][pose.frame];
  for (const [x, y] of [[2, 17 + Math.min(1, reach)], [16, 18 + Math.min(0, -reach)]]) {
    p(outline, x, y, 6, 6);
    p("#bdaaa9", x + 1, y + 1, 4, 4);
    p(cream, x, y + 3, 2, 2);
    p(cream, x + 2, y + 4, 1, 2);
    p(cream, x + 4, y + 3, 1, 2);
  }
}
function owlWing(p, frame) {
  if (frame === 1) {
    p(outline, 1, 6, 3, 5);
    p(outline, 0, 8, 6, 7);
    p(outline, 2, 13, 5, 4);
    p("#66899e", 1, 9, 5, 5);
    p("#a6c2d2", 2, 7, 2, 5);
    p("#93b5cd", 2, 12, 3, 3);
  } else if (frame === 2 || frame === 4) {
    p(outline, 0, 10, 5, 5);
    p(outline, 1, 13, 6, 4);
    p("#66899e", 1, 11, 4, 3);
    p("#a6c2d2", 1, 11, 3, 2);
    p("#93b5cd", 2, 14, 4, 2);
  } else {
    const y = frame === 3 ? 14 : 12;
    p(outline, 1, y, 5, 8);
    p("#66899e", 2, y + 1, 3, 6);
    p("#a6c2d2", 2, y + 1, 2, 4);
  }
}
function owl(p, pose) {
  const feathers = "#93b5cd";
  p(outline, 8, 2, 8, 2);
  p(outline, 5, 4, 14, 3);
  p(outline, 3, 7, 18, 12);
  p(outline, 5, 19, 14, 3);
  p("#66899e", 4, 8, 16, 11);
  p(feathers, 6, 5, 12, 15);
  p("#b9d3dc", 8, 3, 8, 3);
  owlWing(p, pose.frame);
  owlWing((color, x, y, width, height) => p(color, CRITTER_SIZE - x - width, y, width, height), pose.frame);
  for (const x of [4, 12]) {
    p("#5f758e", x + 1, 6, 6, 10);
    p("#ddd5c4", x, 8, 8, 6);
    p(cream, x + 1, 7, 6, 8);
    p("#fff2db", x + 2, 8, 3, 2);
    eye(p, x + 3, 10, pose, 4);
  }
  p("#c2834d", 10, 13, 4, 2);
  p("#f3ba63", 11, 13, 2, 3);
  p("#f6ce7b", 11, 13, 2, 1);
  p("#c1d6d9", 8, 16, 8, 4);
  p("#688da3", 9, 17, 2, 1);
  p("#688da3", 13, 17, 2, 1);
  p("#688da3", 11, 19, 2, 1);
  const feet = pose.frame ? 20 : 22;
  p(outline, 6, feet - Number(!pose.frame), 5, 2);
  p(outline, 13, feet, 5, 2);
  p("#dda967", 7, feet - Number(!pose.frame), 3, 1);
  p("#dda967", 14, feet, 3, 1);
}
function cat(p, pose) {
  const fur = "#dca7be";
  const curl = [0, -2, -1, 1, 0][pose.frame];
  p(outline, 1, 8 + curl, 3, 2);
  p(outline, 0, 10 + curl, 3, 8 - curl);
  p(outline, 1, 17, 7, 4);
  p("#a06b96", 1, 10 + curl, 1, 8 - curl);
  p(fur, 2, 9 + curl, 1, 3);
  p(fur, 2, 18, 5, 2);
  p(outline, 7, 16, 13, 7);
  p("#bb85a3", 8, 16, 11, 6);
  p("#f8d8c3", 10, 17, 6, 4);
  const reach = [0, 3, 1, -2, -1][pose.frame];
  p(outline, 7 - reach, 21, 5, 2);
  p(outline, 15 + reach, 22, 5, 2);
  p(fur, 8 - reach, 21, 3, 1);
  p(fur, 16 + reach, 22, 3, 1);
  p(outline, 5, 3, 3, 3);
  p(outline, 5, 6, 6, 3);
  p(outline, 18, 3, 3, 3);
  p(outline, 15, 6, 6, 3);
  p(fur, 6, 4, 1, 4);
  p(fur, 7, 5, 1, 3);
  p(fur, 19, 4, 1, 4);
  p(fur, 18, 5, 1, 3);
  p("#ba758f", 7, 6, 2, 2);
  p("#ba758f", 17, 6, 2, 2);
  p(outline, 6, 8, 14, 2);
  p(outline, 4, 10, 18, 7);
  p(outline, 7, 17, 13, 3);
  p(fur, 6, 8, 14, 10);
  p(fur, 5, 11, 16, 5);
  p("#eebed0", 8, 9, 10, 2);
  p("#ad7698", 9, 8, 1, 2);
  p("#ad7698", 12, 8, 2, 3);
  p("#ad7698", 16, 8, 1, 2);
  p("#f9dbca", 9, 14, 9, 4);
  eye(p, 8, 12, pose);
  eye(p, 16, 12, pose);
  p("#945066", 12, 14, 3, 1);
  p(outline, 13, 16, 1, 1);
  p("#734d70", 3, 13, 5, 1);
  p("#734d70", 4, 16, 4, 1);
  p("#734d70", 19, 13, 5, 1);
  p("#734d70", 19, 16, 4, 1);
}
var artists = { hare, fox, frog, mole, owl, cat };
var sprites = /* @__PURE__ */ new Map();
function critterSprite(critter, frame = 0, side = 0, knockedOut = false) {
  const key = `${critter}:${frame}:${side}:${knockedOut}`;
  const cached = sprites.get(key);
  if (cached) return cached;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = CRITTER_SIZE;
  const ctx = sprite.getContext("2d");
  const mirror = critter === "fox" ? side > 0 : side < 0;
  if (mirror) {
    ctx.translate(CRITTER_SIZE, 0);
    ctx.scale(-1, 1);
  }
  artists[critter]((color, x, y, width, height) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }, { frame, gaze: mirror ? -side : side, knockedOut });
  sprites.set(key, sprite);
  return sprite;
}

// src/art.ts
var CELL = 48;
var PLAYER_SIZE = 36;
var seatColors = ["#f3cd7d", "#cbb1e2", "#b3d6a4", "#8ebfd9"];
var edge = "#29292e";
var cream2 = "#ffecd0";
var lookSide = (facing) => facing === "left" ? -1 : facing === "right" ? 1 : 0;
var mixed = (hex, delta) => {
  const raw = Number.parseInt(hex.slice(1), 16);
  return "#" + [raw >> 16, raw >> 8 & 255, raw & 255].map((value2) => Math.min(255, Math.max(0, value2 + delta)).toString(16).padStart(2, "0")).join("");
};
var seedCell = (i, n) => ((Math.imul(i + 17, 7325719) ^ Math.imul(n + 3, 851789)) >>> 0) % 997;
function paint(ctx, originX, originY, scale = 1) {
  return (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(originX + x * scale), Math.round(originY + y * scale), w * scale, h * scale);
  };
}
function teamBadge(p, team, own) {
  const border2 = own ? cream2 : "#18151b";
  p(border2, -11, -9, 22, 18);
  p(border2, -13, -7, 26, 14);
  p("#252029", -11, -7, 22, 14);
  if (team.shape === "diamond") {
    p(team.color, -2, -7, 4, 14);
    p(team.color, -4, -5, 8, 10);
    p(team.color, -6, -3, 12, 6);
    p(team.color, -8, -1, 16, 2);
  } else {
    p(team.color, -5, -6, 10, 12);
    p(team.color, -7, -4, 14, 8);
  }
}
var avatarCache = /* @__PURE__ */ new Map();
function avatarFor(critter) {
  const cached = avatarCache.get(critter);
  if (cached) return cached;
  const canvas2 = document.createElement("canvas");
  canvas2.width = canvas2.height = 32;
  const context = canvas2.getContext("2d");
  const p = paint(context, 5, 4);
  p("#4a3a30", 0, 10, 22, 16);
  p("#564435", -3, 15, 28, 12);
  context.drawImage(critterSprite(critter), 4, 4);
  const uri = canvas2.toDataURL();
  avatarCache.set(critter, uri);
  return uri;
}
function ground(p, x, y, palette, path, seed) {
  const floor = path ? mixed(palette[0], 9) : palette[(x + y) % 2];
  p(floor, 0, 0, CELL, CELL);
  p(mixed(floor, 6), 0, 0, 48, 2);
  p(mixed(floor, -7), 0, 46, 48, 2);
  if (path) {
    p(mixed(floor, -5), 0, 8, 48, 34);
    p(mixed(floor, 3), 4, 11, 40, 26);
    p(mixed(floor, -6), 12, 40, 27, 2);
    p(mixed(floor, 3), 3, 7, 26, 2);
  }
  for (let i = 0; i < 17; i++) {
    const a = seedCell(seed + x * 37 + y * 71, i * 3);
    const b = seedCell(seed + y * 17 + x * 61, i * 5 + 1);
    p(mixed(floor, i % 3 === 0 ? 12 : i % 2 === 0 ? -9 : 6), a % 44, b % 46, i % 4 === 0 ? 4 : 2, 2);
  }
  if (!path && (x * 3 + y * 5) % 6 < 3) {
    const a = 8 + seedCell(seed + x, y) % 28;
    const b = 9 + seedCell(seed + y, x) % 24;
    p(mixed(palette[2], -9), a, b, 2, 6);
    p(mixed(palette[2], -15), a - 2, b + 2, 2, 3);
    p(mixed(palette[2], 8), a + 2, b - 1, 2, 3);
    if ((x + y) % 4 === 0) p("#ccb884", a + 2, b - 3, 2, 2);
  }
}
function wall(p, palette, x, y) {
  const green = palette[2];
  const base = mixed(green, -33);
  const rocks = ["#4b473d", "#5e5645", "#6e6550"];
  p("#30362a", 2, 30, 44, 15);
  p(rocks[0], 3, 26, 42, 14);
  p(rocks[1], 5, 27, 38, 8);
  p(rocks[2], 8, 32, 8, 4);
  p(rocks[2], 27, 34, 9, 3);
  p("#403b34", 19, 31, 2, 8);
  p("#403b34", 37, 28, 2, 9);
  p(base, 1, 10, 46, 20);
  p(base, 5, 4, 38, 31);
  p(base, 11, 2, 28, 4);
  p(green, 4, 12, 40, 13);
  p(green, 8, 6, 34, 18);
  p(mixed(green, -14), 7, 23, 33, 6);
  p(mixed(green, -16), 3, 22, 12, 5);
  p(mixed(green, -9), 33, 25, 12, 4);
  for (let n = 0; n < 10; n++) {
    const v = seedCell(x * 47 + y * 67, n);
    const a = 7 + v % 32;
    const b = 8 + Math.floor(v / 13) % 16;
    p(mixed(green, [13, -5, 23, -14][n % 4]), a, b, 3 + n % 4, 2);
    if (n % 4 === 0) p(mixed(green, 12), a + 1, b - 2, 2, 2);
  }
  if ((x * 3 + y) % 7 === 0) {
    p("#e7bf75", 13, 15, 2, 3);
    p("#e7bf75", 12, 16, 4, 1);
    p("#cad3a0", 33, 22, 2, 2);
  }
}
function border(p, palette, x, y) {
  const top = y === 0;
  const solid = mixed(palette[1], -25);
  const mid = mixed(palette[2], -24);
  const hi = mixed(palette[2], -5);
  p(solid, 0, 0, 48, 48);
  if (top) p(mixed(solid, -9), 0, 0, 48, 16);
  const baseY = top ? 17 : 6;
  p(mid, 0, baseY + 11, 48, 13);
  p(mid, 4, baseY + 5, 40, 12);
  p(mid, 12, baseY, 28, 12);
  p(mixed(mid, -9), 0, baseY + 23, 48, 8);
  p(mixed(mid, -13), 4, baseY + 28, 12, 7);
  p(mixed(mid, -13), 28, baseY + 27, 18, 6);
  for (let i = 0; i < 17; i++) {
    const seed = seedCell(x * 19 + y * 97, i);
    const xx = seed % 43;
    const yy = baseY + 6 + (seed >> 2) % 20;
    p(i % 4 === 0 ? hi : mixed(mid, i % 2 === 0 ? 8 : -5), xx, yy, i % 3 + 3, 2);
  }
  if ((x + 2 * y) % 4 === 0) {
    p("#7c714e", 19, baseY + 13, 3, 4);
    p("#d1a66b", 17, baseY + 12, 5, 2);
    p("#aa735b", 25, baseY + 21, 3, 2);
  }
}
function crate(p, palette, x, y) {
  const wood = palette[3];
  p("#414132", 4, 35, 41, 7);
  p("#45342e", 4, 8, 40, 31);
  p("#45342e", 8, 5, 32, 38);
  p(mixed(wood, -35), 7, 10, 34, 27);
  p(wood, 7, 8, 34, 7);
  p(mixed(wood, 17), 8, 7, 31, 3);
  p(mixed(wood, 32), 10, 8, 24, 2);
  p(mixed(wood, -13), 8, 16, 31, 17);
  p(mixed(wood, -26), 7, 33, 34, 5);
  p("#634c35", 9, 39, 30, 2);
  p(mixed(wood, 2), 10, 15, 2, 19);
  p(mixed(wood, 1), 35, 15, 2, 19);
  p(mixed(wood, 13), 15, 17, 4, 2);
  p(mixed(wood, 0), 14, 25, 16, 2);
  p(mixed(wood, -29), 13, 21, 20, 1);
  p(mixed(wood, -30), 14, 29, 19, 1);
  p("#d9aa69", 11, 13, 2, 2);
  p("#d9aa69", 35, 13, 2, 2);
  p("#d9aa69", 11, 33, 2, 2);
  p("#d9aa69", 35, 33, 2, 2);
  if ((x + y) % 3 !== 1) {
    p("#72583d", 21, 17, 7, 11);
    p("#856d44", 19, 20, 10, 6);
    p("#deb27a", 22, 19, 4, 6);
    p("#dfbb82", 20, 21, 8, 2);
    p("#ad8557", 23, 23, 2, 3);
  } else {
    for (let i = 0; i < 5; i++) p(mixed(wood, 24), 15 + i * 3, 17 + i * 3, 4, 4);
  }
}
function special(p, kind, closed) {
  if (kind === "root") {
    p("#3e3d2c", 5, 16, 38, 22);
    p("#796443", 9, 14, 30, 21);
    for (let i = 0; i < 5; i++) {
      p(i % 2 ? "#56482e" : "#a08b58", 9 + 6 * i, 9 + 3 * (i % 3), 4, 27);
      p("#887748", 8 + 6 * i, 18 + i % 3 * 4, 9, 4);
    }
    p("#879364", 10, 10, 12, 3);
    p("#b0ae70", 20, 28, 12, 3);
    p("#bba477", 23, 8, 3, 3);
  } else if (kind === "reed") {
    for (let i = 0; i < 8; i++) {
      p(i % 2 ? "#94a572" : "#527557", 6 + i * 5, 15 - i * 3 % 11, 3, 22 + i * 3 % 11);
      p("#c7b178", 6 + i * 5, 12 - i * 3 % 11, 3, 5);
    }
  } else if (kind === "ice") {
    p("#81aabb", 0, 0, 48, 48);
    p("#719eaf", 0, 42, 48, 6);
    p("#b9d5da", 7, 13, 13, 2);
    p("#c5e4e4", 30, 29, 9, 2);
    p("#a7cbd3", 29, 6, 2, 8);
  } else if (kind === "rail") {
    for (let i = 0; i < 4; i++) p("#705744", i * 13 + 2, 14, 7, 23);
    p("#b39580", 0, 17, 48, 3);
    p("#b39580", 0, 29, 48, 3);
    p("#604d43", 0, 20, 48, 2);
    p("#604d43", 0, 32, 48, 2);
  } else if (kind === "vent") {
    p("#4c3355", 9, 14, 30, 23);
    p("#624067", 12, 13, 24, 22);
    p("#a879aa", 14, 16, 20, 12);
    p("#db9fc6", 19, 18, 10, 7);
    p("#5d4569", 13, 31, 22, 4);
  } else if (kind === "shutter") {
    p("#574044", 2, 7, 44, 32);
    p("#b38c71", 6, 9, 5, 27);
    p("#b38c71", 37, 9, 5, 27);
    p("#46383e", 11, 13, 26, 20);
    if (closed) for (let i = 0; i < 4; i++) p("#a37564", 13 + i * 6, 12, 3, 23);
    else p("#cf9b75", 12, 34, 25, 3);
  }
}
function marker(p, open, time2) {
  p("#303630", 7, 23, 34, 18);
  p("#776d5a", 8, 20, 32, 17);
  p("#655e4b", 13, 13, 22, 22);
  p("#9e947a", 13, 12, 22, 5);
  p("#a5a78a", 17, 8, 14, 5);
  p("#3b4337", 17, 17, 14, 17);
  p(open ? "#8eb36d" : "#5e584a", 19, 19, 10, 12);
  p(open ? "#d1df9d" : "#827263", 22, 21, 4, 6);
  if (open) {
    p("#ecdd96", 10, 18 - time2 % 9, 2, 3);
    p("#ddcd85", 34, 10 + time2 % 7, 2, 3);
  } else p("#c4a679", 22, 25, 4, 4);
}
var pickupColors = {
  capacity: ["#7588af", "#d8e4ed"],
  range: ["#c67a48", "#ffdfa5"],
  speed: ["#729566", "#dcebb4"],
  heart: ["#c48485", "#ffdbcf"],
  relic: ["#9a7baf", "#e6d8ec"]
};
var pickupKinds = Object.keys(pickupColors);
function itemArt(p, kind) {
  const [rim, face] = pickupColors[kind];
  p("#22251b80", 8, 39, 32, 6);
  p(edge, 5, 8, 38, 31);
  p(edge, 9, 4, 30, 39);
  p(rim, 7, 9, 34, 29);
  p(rim, 10, 6, 28, 35);
  p(face, 9, 10, 30, 27);
  p("#fff7e2", 11, 8, 26, 2);
  p("#fff7e2", 9, 10, 2, 11);
  if (kind === "range") {
    p("#733840", 21, 10, 6, 11);
    p("#733840", 26, 15, 5, 17);
    p("#733840", 16, 17, 4, 13);
    p("#733840", 13, 21, 22, 11);
    p("#733840", 17, 32, 14, 4);
    p("#dc6142", 23, 13, 3, 13);
    p("#dc6142", 19, 22, 12, 11);
    p("#dc6142", 16, 24, 16, 7);
    p("#dc6142", 18, 20, 2, 6);
    p("#dc6142", 20, 31, 9, 3);
    p("#ffa74d", 22, 22, 5, 11);
    p("#ffa74d", 19, 26, 11, 6);
    p("#fff2af", 23, 27, 4, 6);
    p("#fff2af", 22, 29, 6, 3);
  } else if (kind === "capacity") {
    p("#313047", 11, 21, 21, 11);
    p("#313047", 14, 17, 15, 19);
    p("#52678f", 14, 22, 15, 9);
    p("#52678f", 16, 19, 11, 14);
    p("#9fbedb", 15, 21, 6, 3);
    p("#9fbedb", 14, 24, 3, 3);
    p("#674c48", 22, 14, 3, 5);
    p("#674c48", 24, 12, 4, 3);
    p("#f4a95c", 27, 10, 3, 3);
    p("#f9d579", 28, 11, 2, 2);
    p("#31535c", 31, 12, 4, 12);
    p("#31535c", 27, 16, 12, 4);
    p("#c1edc8", 32, 13, 2, 10);
    p("#c1edc8", 28, 17, 10, 2);
  } else if (kind === "speed") {
    p("#345749", 11, 17, 8, 2);
    p("#345749", 12, 22, 6, 2);
    p("#294238", 18, 12, 11, 20);
    p("#294238", 16, 25, 19, 10);
    p("#294238", 34, 28, 3, 5);
    p("#538a65", 20, 14, 7, 14);
    p("#538a65", 18, 26, 15, 5);
    p("#538a65", 32, 28, 3, 3);
    p("#99bd7e", 21, 14, 5, 3);
    p("#f4e1a4", 22, 18, 6, 2);
    p("#f4e1a4", 22, 22, 6, 2);
    p("#f4e1a4", 18, 31, 16, 2);
  } else if (kind === "heart") {
    p("#703a50", 14, 13, 9, 5);
    p("#703a50", 26, 13, 8, 5);
    p("#703a50", 11, 17, 26, 9);
    p("#703a50", 13, 24, 22, 5);
    p("#703a50", 16, 28, 16, 4);
    p("#703a50", 19, 31, 10, 4);
    p("#703a50", 22, 34, 4, 2);
    p("#dc6568", 15, 15, 6, 9);
    p("#dc6568", 27, 15, 6, 9);
    p("#dc6568", 13, 18, 22, 7);
    p("#dc6568", 15, 24, 18, 4);
    p("#dc6568", 18, 27, 12, 4);
    p("#dc6568", 21, 30, 6, 3);
    p("#ffb5a0", 15, 17, 5, 2);
    p("#ffb5a0", 15, 19, 2, 3);
  } else {
    p("#63455b", 17, 12, 14, 4);
    p("#63455b", 14, 15, 20, 4);
    p("#63455b", 11, 18, 26, 5);
    p("#63455b", 14, 22, 20, 4);
    p("#63455b", 17, 25, 14, 4);
    p("#63455b", 20, 28, 8, 4);
    p("#63455b", 22, 31, 4, 4);
    p("#e9ac58", 18, 14, 12, 3);
    p("#e9ac58", 15, 17, 18, 4);
    p("#e9ac58", 14, 20, 20, 3);
    p("#d7834a", 18, 23, 12, 4);
    p("#d7834a", 21, 27, 6, 4);
    p("#d7834a", 23, 30, 2, 2);
    p("#fff0ad", 18, 17, 7, 3);
    p("#fff0ad", 17, 19, 4, 2);
    p("#f6c86d", 22, 20, 5, 8);
    p("#f6c86d", 23, 27, 2, 3);
  }
}
function enemyArt(p, kind, regional, step) {
  const color = kind === "beetle" ? "#d98a73" : kind === "moth" ? "#c4add9" : kind === "crab" ? "#dbab6b" : regional;
  const dark = mixed(color, -44);
  const pale = mixed(color, 24);
  if (kind === "moth") {
    p(edge, 1, 5 + step, 7, 9);
    p(edge, 15, 5 + step, 7, 9);
    p(dark, 2, 6 + step, 6, 6);
    p(dark, 15, 6 + step, 6, 6);
    p(color, 3, 6 + step, 3, 3);
    p(color, 17, 6 + step, 3, 3);
  } else {
    p(edge, 1, 11, 21, 6);
    p(dark, 2, 11, 19, 4);
    p(edge, 4, 16 + step, 4, 3);
    p(edge, 15, 16 + (1 - step), 4, 3);
  }
  p(edge, 6, 4, 11, 2);
  p(edge, 4, 6, 15, 10);
  p(color, 6, 6, 11, 9);
  p(pale, 7, 6, 8, 2);
  p(dark, 6, 13, 11, 3);
  p(cream2, 7, 10, 3, 3);
  p(cream2, 13, 10, 3, 3);
  p(edge, 8, 10, 2, 3);
  p(edge, 14, 10, 2, 3);
  p(edge, 11, 13, 2, 1);
  if (kind === "boss") {
    p("#744b42", 5, 3, 2, 4);
    p("#b78b5b", 4, 1, 2, 4);
    p("#744b42", 16, 3, 2, 4);
    p("#b78b5b", 17, 1, 2, 4);
  }
}
var splinterPaths = [[-21, -10], [18, -15], [-16, 5], [21, 0], [-9, -20], [5, -24], [-12, 15], [12, 13]];
function blockBreakArt(ctx, cue, wood) {
  const p = paint(ctx, cue.x * CELL, cue.y * CELL);
  const { age } = cue;
  const spread = 1 - (1 - age) ** 2;
  const fade = Math.min(1, 3 * (1 - age));
  ctx.globalAlpha = fade * 0.74;
  for (const offset of [-16, -8, 8, 16]) {
    const x = 20 + offset * spread;
    p("#dfc18b", x, 32 + spread * 6 - Math.abs(offset) * 0.2, 8, 5);
    p("#eee0b0", x + 2, 31 + spread * 6 - Math.abs(offset) * 0.2, 4, 2);
  }
  ctx.globalAlpha = fade;
  const shade = mixed(wood, -46);
  const highlight = mixed(wood, 39);
  for (const [i, [dx, dy]] of splinterPaths.entries()) {
    const x = 24 + dx * (0.33 + spread * 0.67);
    const y = 25 + dy * spread - 10 * Math.sin(age * Math.PI) + 7 * age;
    const w = (i % 3 === 0 ? 9 : 6) - Math.floor(age * 3);
    p(shade, x - 1, y - 1, w + 2, 6);
    p(wood, x, y, w, 4);
    p(highlight, x, y, w - 2, 2);
  }
  ctx.globalAlpha = 1;
}
function defeatArt(ctx, cue, regional) {
  if (cue.kind !== "knockout" && cue.kind !== "enemy-defeat") return;
  const { age } = cue;
  const player = cue.kind === "knockout";
  const x = cue.x * CELL + 24;
  const y = cue.y * CELL + 26;
  const lift = Math.sin(Math.min(1, age / 0.58) * Math.PI) * (player ? 12 : 9);
  const fall = Math.max(0, (age - 0.38) / 0.62);
  const side = player && cue.facing === "left" ? -1 : 1;
  const fade = Math.min(1, 3.5 * (1 - age));
  const star = player ? "#ffe9a6" : "#eed9f4";
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(Math.round(x), Math.round(y - lift + fall * 9));
  ctx.rotate(side * 0.62 * Math.sin(age * Math.PI));
  ctx.scale(1 - (player ? 0.08 : 0.46) * fall, 1 - 0.53 * fall);
  if (cue.kind === "knockout") {
    const sprite = critterSprite(cue.critter, 0, lookSide(cue.facing), true);
    ctx.drawImage(sprite, -PLAYER_SIZE / 2, -PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
  } else {
    const scale = cue.enemy === "boss" ? 2 : 1.5;
    enemyArt(paint(ctx, -11 * scale, -9 * scale, scale), cue.enemy, regional, 0);
  }
  ctx.restore();
  ctx.globalAlpha = fade;
  const sparks = paint(ctx, x, y - 14);
  for (const [i, [dx, dy]] of [[-19, -4], [0, -14], [19, -4]].entries()) {
    const sx = dx * (0.65 + age * 0.65);
    const sy = dy * (0.65 + age * 0.7) - lift * 0.3;
    const glow = i % 2 === 0 ? star : "#ffce8b";
    sparks("#4d3541", sx - 2, sy - 5, 5, 11);
    sparks("#4d3541", sx - 5, sy - 2, 11, 5);
    sparks(glow, sx - 1, sy - 4, 3, 9);
    sparks(glow, sx - 4, sy - 1, 9, 3);
  }
  ctx.globalAlpha = 1;
}
function bombArt(p, bomb, tick, quick) {
  const start = bomb.plantedAt ?? bomb.end - bombFuseFor("standard", quick);
  const duration = Math.max(1, bomb.end - start);
  const remaining = Math.max(0, Math.min(duration, bomb.end - tick));
  const age = duration - remaining;
  const fraction = remaining / duration;
  const pulse = age * (0.042 + 0.05 * (1 - fraction)) % 1 < 0.42;
  const imminent = remaining <= 18;
  const slow = duration === bombFuseFor("long", quick);
  p("#30372d", 10, 32, 28, 7);
  p(edge, 13, 17, 22, 18);
  p(edge, 16, 13, 17, 26);
  p(imminent ? pulse ? "#c56b51" : "#83464a" : pulse ? "#655060" : "#514450", 16, 16, 16, 19);
  p("#9d8289", 17, 17, 8, 3);
  p("#675665", 17, 20, 5, 6);
  p("#303044", 20, 31, 12, 4);
  p("#9c784f", 25, 10, 4, 7);
  p("#ae8b5e", 28, 8, 6, 3);
  if (pulse) p(imminent ? "#fb965967" : "#f4bf6455", 29, 1, 12, 12);
  p(pulse ? "#ffcb71" : "#dc8752", 32, 5, 6, 5);
  p(pulse ? "#fff4ba" : "#f3bd6f", 34, 4, 2, 7);
  p("#29272a", 9, 41, 30, 4);
  const charge = Math.ceil(28 * fraction);
  if (charge) p(imminent ? "#ff895e" : slow ? "#d8b9eb" : "#f7ce77", 10, 42, charge, 2);
  if (slow) {
    p("#2c253a", 3, 18, 9, 13);
    p("#dabded", 4, 19, 7, 2);
    p("#dabded", 4, 28, 7, 2);
    p("#b694d4", 5, 21, 5, 2);
    p("#d3afe8", 7, 23, 1, 3);
    p("#b694d4", 5, 26, 5, 2);
  }
  if (bomb.direction) {
    const { x, y } = DIRECTIONS[bomb.direction];
    const marks = [[-2, -2], [0, -1], [2, 0], [0, 1], [-2, 2]];
    const drawTip = (color, size) => {
      for (const [ahead, side] of marks) {
        p(
          color,
          24 + (16 + ahead) * x + side * y * 2 - size / 2,
          24 + (14 + ahead) * y + side * x * 2 - size / 2,
          size,
          size
        );
      }
    };
    drawTip("#24292b", 5);
    drawTip("#f5dd9e", 2);
  }
}
var flameDirections = Object.keys(FLAME_LINKS);
var opposite = { up: "down", down: "up", left: "right", right: "left" };
function blastRay(p, direction, length, width, color) {
  const { x, y } = DIRECTIONS[direction];
  const center = CELL / 2;
  const across = center - width / 2;
  if (x) p(color, x < 0 ? center - length : center, across, length, width);
  else p(color, across, y < 0 ? center - length : center, width, length);
}
function blastArt(p, flame, tick) {
  const bright = flame.end - tick > 5;
  const links = flame.links;
  if (links === void 0) {
    p("#b576bb60", 0, 0, CELL, CELL);
    p("#d093c2", 12, 15, 24, 18);
    p("#eac0d8", 16, 12, 16, 24);
    p("#f5d2df", 19, 19, 10, 10);
    return;
  }
  const rim = bright ? "#e87445" : "#c96246";
  const glow = bright ? "#ffaf55" : "#e99654";
  const core = bright ? "#fff0a4" : "#ffe09a";
  p(bright ? "#ee814655" : "#dc754342", 0, 0, CELL, CELL);
  const connected = flameDirections.filter((direction) => links & FLAME_LINKS[direction]);
  for (const direction of connected) {
    blastRay(p, direction, 24, 18, rim);
    blastRay(p, direction, 24, 12, glow);
    blastRay(p, direction, 24, 6, core);
  }
  if (flame.origin) {
    p(rim, 10, 15, 28, 18);
    p(rim, 15, 10, 18, 28);
    p(glow, 13, 17, 22, 14);
    p(glow, 17, 13, 14, 22);
    p(core, 17, 17, 14, 14);
    p("#fff5c8", 21, 21, 6, 6);
  } else if (connected.length === 1) {
    const tip = opposite[connected[0]];
    blastRay(p, tip, 8, 18, rim);
    blastRay(p, tip, 13, 12, rim);
    blastRay(p, tip, 10, 12, glow);
    blastRay(p, tip, 15, 6, glow);
    blastRay(p, tip, 11, 6, core);
  }
}
var gadgetColors = {
  standard: ["#775439", "#b48853"],
  long: ["#5a466a", "#9c79af"],
  directional: ["#74513b", "#b18b62"],
  shield: ["#445a43", "#7e9b64"]
};
function gadgetSymbol(p, gadget) {
  if (gadget === "standard") {
    p(edge, 3, 8, 16, 13);
    p(edge, 6, 6, 10, 17);
    p("#6d5467", 5, 9, 12, 11);
    p("#453b50", 7, 16, 10, 5);
    p("#b295a0", 6, 9, 6, 3);
    p("#bf9360", 13, 4, 3, 4);
    p("#ab824e", 16, 3, 3, 2);
    p("#fbaf61", 18, 1, 4, 6);
    p("#ffe9ad", 17, 3, 6, 2);
  } else if (gadget === "long") {
    p(edge, 3, 1, 18, 4);
    p(edge, 3, 19, 18, 4);
    p(edge, 5, 5, 14, 14);
    p("#d6b7ea", 4, 2, 16, 2);
    p("#d6b7ea", 4, 20, 16, 2);
    p("#5f4874", 7, 5, 10, 14);
    p("#ae8dcc", 7, 5, 2, 5);
    p("#ae8dcc", 15, 14, 2, 5);
    p("#f5cf87", 9, 7, 6, 3);
    p("#f5cf87", 11, 10, 2, 5);
    p("#ffc888", 9, 16, 6, 3);
  } else if (gadget === "directional") {
    p(edge, 2, 9, 17, 7);
    p(edge, 12, 3, 5, 19);
    p(edge, 16, 6, 4, 13);
    p(edge, 19, 9, 4, 7);
    p("#c47f4f", 3, 10, 13, 5);
    p("#e9b573", 13, 5, 3, 15);
    p("#e9b573", 16, 7, 3, 11);
    p("#e9b573", 19, 10, 3, 5);
    p("#ffe9a8", 7, 11, 14, 2);
  } else {
    p(edge, 3, 3, 18, 12);
    p(edge, 5, 15, 14, 4);
    p(edge, 8, 19, 8, 3);
    p("#85a464", 5, 5, 14, 9);
    p("#728e57", 6, 14, 12, 4);
    p("#58734a", 9, 18, 6, 3);
    p("#d4df97", 5, 5, 14, 2);
    p("#cee18b", 11, 7, 2, 11);
    p("#a1bd73", 8, 8, 2, 7);
    p("#526f49", 15, 8, 2, 7);
  }
}
var gadgetAtlases = /* @__PURE__ */ new Map();
function gadgetArtFor(gadget) {
  const cached = gadgetAtlases.get(gadget);
  if (cached) return cached;
  const icon2 = document.createElement("canvas");
  icon2.width = icon2.height = 24;
  gadgetSymbol(paint(icon2.getContext("2d"), 0, 0), gadget);
  const diagram = document.createElement("canvas");
  diagram.width = 160;
  diagram.height = 54;
  const ctx = diagram.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const p = paint(ctx, 0, 0);
  const [dark, accent] = gadgetColors[gadget];
  p("#243027", 0, 0, 160, 54);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) {
    p((x + y) % 2 ? "#354339" : "#3d4939", 54 + x * 15, 5 + y * 15, 14, 14);
  }
  p("#1d2121", 6, 7, 40, 40);
  p(dark, 7, 8, 38, 37);
  p(accent, 8, 9, 36, 2);
  p(mixed(dark, -20), 8, 43, 36, 2);
  ctx.drawImage(icon2, 10, 10, 32, 32);
  if (gadget === "shield") {
    p("#da8259", 69, 24, 17, 6);
    p("#f5c57f", 69, 26, 19, 2);
    ctx.drawImage(icon2, 87, 15);
    gadgetSymbol(paint(ctx, 124, 17, 0.8), "standard");
    for (let i = 0; i < 15; i++) p("#f1a68b", 126 + i, 36 - i, 2, 2);
  } else {
    const directional = gadget === "directional";
    const origin = { x: directional ? 2 : 3, y: 1 };
    const length = BASE_BOMB_RANGE + (directional ? ROOT_LANCE_BONUS : 0);
    const points = [origin];
    for (const direction of directional ? ["right"] : flameDirections) {
      let point = origin;
      for (let i = 0; i < length; i++) {
        point = nextPoint(point, direction);
        points.push(point);
      }
    }
    for (const point of points) {
      let links = 0;
      for (const direction of flameDirections) {
        const neighbor = nextPoint(point, direction);
        if (points.some((p2) => p2.x === neighbor.x && p2.y === neighbor.y)) links |= FLAME_LINKS[direction];
      }
      blastArt(paint(ctx, 54 + point.x * 15, 5 + point.y * 15, 15 / CELL), { ...point, end: 12, links, origin: point === origin }, 0);
    }
    gadgetSymbol(paint(ctx, 54 + origin.x * 15 + 2, 5 + origin.y * 15 + 2, 0.46), "standard");
  }
  const art = { icon: icon2.toDataURL(), diagram: diagram.toDataURL() };
  gadgetAtlases.set(gadget, art);
  return art;
}
function lessonMark(p, kind) {
  const cover = kind === "cover";
  const color = cover ? "#b2df91" : "#ffdd8f";
  p(cover ? "#314b3bd9" : "#574430df", 11, 11, 26, 26);
  for (const [x, y] of [[9, 9], [32, 9], [9, 32], [32, 32]]) {
    p(color, x, y, 7, 2);
    p(color, x < 20 ? x : x + 5, y < 20 ? y : y - 5, 2, 7);
  }
  if (cover) {
    p(color, 17, 22, 13, 8);
    p(color, 22, 18, 11, 8);
    p("#4f795b", 19, 27, 9, 2);
    p("#4f795b", 26, 24, 4, 2);
  } else if (kind === "bomb") {
    p(color, 18, 20, 11, 10);
    p(color, 20, 18, 7, 14);
    p("#fff0c5", 26, 16, 3, 4);
    p("#fff0c5", 28, 15, 3, 2);
  } else if (kind === "first") {
    p(color, 22, 16, 4, 15);
    p(color, 19, 19, 4, 3);
    p(color, 18, 29, 12, 3);
  } else {
    p(color, 18, 16, 12, 3);
    p(color, 27, 19, 3, 6);
    p(color, 18, 23, 12, 3);
    p(color, 18, 26, 3, 4);
    p(color, 18, 29, 12, 3);
  }
}
function makeRenderer(canvas2) {
  const ctx = canvas2.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = false;
  const pickups = document.createElement("canvas");
  pickups.width = CELL * pickupKinds.length;
  pickups.height = CELL;
  const pickupLayer = pickups.getContext("2d");
  for (const [i, kind] of pickupKinds.entries()) itemArt(paint(pickupLayer, i * CELL, 0), kind);
  const terrain = document.createElement("canvas");
  terrain.width = canvas2.width;
  terrain.height = canvas2.height;
  const layer = terrain.getContext("2d", { alpha: false });
  const shading = document.createElement("canvas");
  shading.width = canvas2.width;
  shading.height = canvas2.height;
  const shade = shading.getContext("2d");
  const vignette = shade.createRadialGradient(360, 258, 155, 360, 258, 420);
  vignette.addColorStop(0, "#24211600");
  vignette.addColorStop(1, "#22221945");
  shade.fillStyle = vignette;
  shade.fillRect(0, 0, shading.width, shading.height);
  let previousKey = "";
  let enemyPositions = /* @__PURE__ */ new Map();
  const playerTravel = /* @__PURE__ */ new Map();
  let previousMotionKey = "";
  let previousTick = 0;
  let previousTime = 0;
  return function render2(state2, time2, preview, yours, playerPositions, visualTick, effectsAt, cues) {
    const teamArena = state2.settings.mode === "arena" && state2.settings.teams;
    const motionKey = `${state2.settings.mode}:${state2.settings.seed}:${state2.stage}:${state2.round}:${preview}`;
    if (motionKey !== previousMotionKey || state2.tick < previousTick) playerTravel.clear();
    previousMotionKey = motionKey;
    previousTick = state2.tick;
    const region = state2.settings.mode === "arena" ? REGIONS.find((value2) => value2.id === state2.settings.arena) ?? REGIONS[0] : regionFor(state2.settings.missionId);
    const palette = region.palette;
    const lesson2 = rootwarrenLesson(state2.settings.mode, state2.settings.missionId, state2.stage);
    const key = (lesson2?.kind ?? region.id) + ":" + state2.settings.seed + ":" + state2.stage + ":" + state2.round + ":" + state2.tiles.join("");
    if (key !== previousKey) {
      for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
        const point = { x, y };
        const p = paint(layer, x * CELL, y * CELL);
        const tile = state2.tiles[index(point)];
        ground(p, x, y, palette, y === 1 || y === 5 || x === 1 || x === 13, state2.settings.seed);
        if (tile === "wall") {
          if (x === 0 || y === 0 || x === WIDTH - 1 || y === HEIGHT - 1) border(p, palette, x, y);
          else if (lesson2 && flameDirections.every((direction) => tileAt(state2, nextPoint(point, direction)) === "wall")) {
            p(mixed(palette[1], -24), 0, 0, CELL, CELL);
            const shade2 = seedCell(x * 5 + y * 13, 2);
            p(mixed(palette[1], -15), shade2 % 40, shade2 % 32 + 4, 5, 2);
          } else wall(p, palette, x, y);
        } else if (tile === "crate") crate(p, palette, x, y);
        else if (tile !== "floor" && tile !== "shutter") special(p, tile, false);
      }
      for (const [x, y] of [[1, 0], [13, 0], [1, 10], [13, 10]]) {
        const p = paint(layer, x * CELL, y * CELL);
        p("#362f28", 18, 24, 12, 14);
        p("#8c7550", 19, 23, 10, 8);
        p("#e1ab66", 21, 24, 6, 5);
        p("#f4cf77", 23, 23, 3, 5);
        p("#b0884d", 18, 30, 12, 3);
      }
      previousKey = key;
    }
    ctx.drawImage(terrain, 0, 0);
    const step = Math.floor(time2 / 185);
    const smooth = Math.min(1, Math.max(0.12, (time2 - previousTime) / 60));
    previousTime = time2;
    for (let y = 1; y < HEIGHT - 1; y++) for (let x = 1; x < WIDTH - 1; x++) {
      const point = { x, y };
      const tile = tileAt(state2, point);
      if (tile === "wall") continue;
      const p = paint(ctx, x * CELL, y * CELL);
      if (tile === "shutter") special(p, tile, shutterClosed(point, state2.tick));
      const danger = hazardAt(state2, point);
      if (danger) {
        p(danger === "hit" ? "#e56d5c57" : "#f1bd7446", 0, 0, 48, 48);
        p(danger === "hit" ? "#ef9475" : "#dcab6a", 1, 1, 46, 2);
        p(danger === "hit" ? "#ef9475" : "#dcab6a", 1, 45, 46, 2);
        if (tile === "rail" && danger === "hit") {
          p("#55414b", 4, 7, 40, 32);
          p("#b57e61", 6, 9, 36, 22);
          p("#e0a773", 10, 11, 27, 4);
          p("#2f2833", 8, 31, 9, 7);
          p("#2f2833", 31, 31, 9, 7);
        }
      }
    }
    for (const mark of lesson2?.marks ?? []) lessonMark(paint(ctx, mark.point.x * CELL, mark.point.y * CELL), mark.kind);
    if (state2.carving) {
      const carving = paint(ctx, state2.carving.x * CELL, state2.carving.y * CELL);
      const tone = step % 6 === 0 ? "#f6d18b" : "#d0bb7a";
      carving("#51463a", 32, 27, 11, 10);
      carving(tone, 36, 28, 3, 7);
      carving(tone, 34, 30, 7, 3);
    }
    if (state2.settings.mode !== "arena") {
      marker(paint(ctx, state2.exit.x * CELL, state2.exit.y * CELL), exitOpen(state2), step);
      const rescue = missionFor(state2.settings.missionId).objective === "rescue";
      for (const target of state2.targets) {
        const p = paint(ctx, target.x * CELL, target.y * CELL);
        if (rescue && !target.done) {
          if (tileAt(state2, target) === "crate") {
            p("#352f2b", 27, 24, 9, 8);
            p("#edc886", 28, 27, 2, 2);
            p("#edc886", 32, 27, 2, 2);
            p("#ead499", 21, 2 - step % 3, 6, 2);
            p("#f8e3a8", 23, -1 - step % 3, 2, 7);
          } else ctx.drawImage(critterSprite("hare", step % 2 ? 4 : 0), target.x * CELL + (CELL - CRITTER_SIZE) / 2, target.y * CELL + 13);
        } else if (!rescue) {
          p("#4d4b3c", 11, 25, 26, 12);
          p("#95846d", 14, 20, 20, 13);
          p(target.done ? "#b8d380" : "#e2a66a", 18, 16, 12, 13);
          p(target.done ? "#e4f5ac" : "#f1d692", 21, 18, 6, 7);
        }
      }
    }
    for (const item of state2.items) {
      const sprite = pickupKinds.indexOf(item.kind) * CELL;
      ctx.drawImage(pickups, sprite, 0, CELL, CELL, item.x * CELL, item.y * CELL - step % 3, CELL, CELL);
    }
    for (const bomb of state2.bombs) bombArt(paint(ctx, bomb.x * CELL, bomb.y * CELL), bomb, visualTick, state2.settings.fuse === "quick");
    const blasts = /* @__PURE__ */ new Map();
    const blastTick = state2.status === "playing" ? visualTick : effectsAt;
    for (const flame of state2.flames) {
      if (state2.status !== "playing" && flame.end <= blastTick) continue;
      const cell = index(flame);
      const other = blasts.get(cell);
      if (!other) blasts.set(cell, { ...flame });
      else {
        other.end = Math.max(other.end, flame.end);
        if (flame.links !== void 0) other.links = (other.links ?? 0) | flame.links;
        other.origin ||= flame.origin;
      }
    }
    for (const flame of blasts.values()) blastArt(paint(ctx, flame.x * CELL, flame.y * CELL), flame, blastTick);
    for (const cue of cues) if (cue.kind === "crate" || cue.kind === "gate") {
      blockBreakArt(ctx, cue, cue.kind === "crate" ? palette[3] : "#a08b58");
    }
    const regionalEnemyColor = ["#c48a67", "#849c6a", "#95b3c7", "#c69566", "#c698c6", "#d38969"][REGIONS.indexOf(region)];
    for (const cue of cues) if (cue.kind === "enemy-defeat") defeatArt(ctx, cue, regionalEnemyColor);
    const nextEnemyPositions = /* @__PURE__ */ new Map();
    for (const enemy of state2.enemies) if (enemy.hp > 0) {
      const p = paint(ctx, enemy.x * CELL, enemy.y * CELL);
      if (enemy.phase === "warn" || enemy.phase === "charge") {
        const cross = enemy.kind === "boss" && region.id === "vents";
        for (const direction of cross ? Object.keys(DIRECTIONS) : [enemy.facing]) {
          let target = enemy;
          for (let i = 0; i < (cross ? 3 : 5); i++) {
            target = nextPoint(target, direction);
            const tile = tileAt(state2, target);
            if (["wall", "root", "crate"].includes(tile) || tile === "shutter" && shutterClosed(target, state2.tick)) break;
            const signal = paint(ctx, target.x * CELL, target.y * CELL);
            signal(cross ? "#cf9bd35d" : "#e58c6769", 0, 0, CELL, CELL);
            signal(cross ? "#e5bdd9" : "#ffb57b", 18, 22, 12, 3);
          }
        }
        p("#ffd182", 23, 1, 3, 9);
        p("#ffd182", 23, 12, 3, 3);
      }
      const old = enemyPositions.get(enemy.id);
      const hit = enemy.contactAt !== void 0 && state2.tick - enemy.contactAt <= 2;
      const pt = !hit && old && Math.abs(enemy.x - old.x) + Math.abs(enemy.y - old.y) < 2.3 ? { x: old.x + (enemy.x - old.x) * smooth, y: old.y + (enemy.y - old.y) * smooth } : enemy;
      nextEnemyPositions.set(enemy.id, pt);
      const scale = enemy.kind === "boss" ? 2 : 1.5;
      enemyArt(paint(ctx, pt.x * CELL + 24 - 11 * scale, pt.y * CELL + 15 - scale * 3, scale), enemy.kind, regionalEnemyColor, step % 2);
      if (enemy.phase === "stunned") p("#f3dc8e", 20 + step % 5, 5, 4, 4);
      if (enemy.kind === "boss") {
        p("#45373b", 5, 41, 38, 5);
        p("#efab75", 6, 42, Math.floor(36 * enemy.hp / enemy.maxHp), 3);
      }
    }
    for (const [i, player] of state2.players.entries()) {
      if (!player.hp) continue;
      const pt = playerPositions.get(player.id) ?? player;
      const p = paint(ctx, pt.x * CELL, pt.y * CELL);
      const previous = playerTravel.get(player.id);
      const moved = previous ? Math.hypot(pt.x - previous.position.x, pt.y - previous.position.y) : 0;
      const stride = moved <= 2 ? previous : void 0;
      const idleMs = stride ? time2 - stride.movedAt : Infinity;
      const moving = moved > 1e-4 && moved <= 2 && !preview;
      const movingWeight = moving ? 1 : Math.max(0, 1 - idleMs / 65);
      const distance2 = (stride && idleMs < 65 ? stride.distance : 0) + (moving ? moved : 0);
      playerTravel.set(player.id, { position: pt, distance: distance2, movedAt: moving ? time2 : stride?.movedAt ?? -Infinity });
      const gait = critterGait(player.critter, distance2, movingWeight);
      p("#363a2b", 9, 35, 31, 7);
      if (!teamArena && (yours.includes(player.id) || !player.bot && !preview)) {
        const ownerColor = seatColors[i];
        p(mixed(ownerColor, -50), 8, 36, 32, 2);
        p(mixed(ownerColor, -50), 12, 39, 24, 2);
        p(ownerColor, 20, 2, 8, 3);
        p(ownerColor, 22, 5, 4, 3);
      }
      const alpha = state2.tick > 20 && state2.tick < player.safeUntil && step % 2 ? 0.62 : 1;
      ctx.globalAlpha = alpha;
      const sprite = critterSprite(player.critter, gait.frame, lookSide(player.facing));
      const spriteX = Math.round(pt.x * CELL + (CELL - PLAYER_SIZE) / 2);
      const spriteHeight = Math.round(PLAYER_SIZE - gait.squash);
      const spriteY = Math.round(pt.y * CELL + 44 - spriteHeight - gait.lift - Number(preview && step % 4 === 3));
      ctx.drawImage(sprite, spriteX, spriteY, PLAYER_SIZE, spriteHeight);
      ctx.globalAlpha = 1;
      if (player.shield) {
        p("#d6d999", 5, 21, 2, 13);
        p("#d6d999", 42, 21, 2, 13);
        p("#d6d999", 9, 40, 30, 2);
      }
    }
    for (const cue of cues) if (cue.kind === "knockout") defeatArt(ctx, cue, regionalEnemyColor);
    enemyPositions = nextEnemyPositions;
    for (const [i, x, y] of [[1, 2, 2], [2, 11, 2], [3, 3, 8], [4, 10, 7], [5, 6, 2], [6, 12, 8]]) {
      const glow = Math.floor(time2 / 88 + i * 3) % 27;
      if (glow > 18) continue;
      const p = paint(ctx, x * CELL, y * CELL);
      const a = 9 + (step + i * 2) % 17;
      const b = 10 + (step * 2 + i * 17) % 23;
      p("#e1d07b51", a - 2, b - 2, 6, 6);
      p("#e6d98b", a, b, 2, 2);
    }
    ctx.drawImage(shading, 0, 0);
    if (teamArena) {
      for (const player of state2.players) {
        if (!player.hp) continue;
        const pt = playerPositions.get(player.id) ?? player;
        const team = ARENA_TEAMS[player.team];
        const x = pt.x * CELL + (team.shape === "diamond" ? 13 : 35);
        teamBadge(paint(ctx, x, pt.y * CELL + 3), team, !preview && yours.includes(player.id));
      }
    }
  };
}

// src/audio.ts
var melody = [57, 64, 67, 64, 60, 67, 71, 67, 55, 62, 67, 62, 53, 60, 64, 60];
function createAudio() {
  let ctx;
  let volume;
  let woodNoise;
  let music;
  let muted = true;
  let note = 0;
  function tone(hz, length, strength, kind, tail = hz, offset = 0) {
    if (!ctx || !volume || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const now = ctx.currentTime + offset;
    osc.type = kind;
    osc.frequency.setValueAtTime(hz, now);
    osc.frequency.exponentialRampToValueAtTime(tail, now + length);
    amp.gain.setValueAtTime(1e-4, now);
    amp.gain.linearRampToValueAtTime(strength, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(1e-4, now + length);
    osc.connect(amp);
    amp.connect(volume);
    osc.start(now);
    osc.stop(now + length);
  }
  function woodCrack(frequency, length) {
    if (!ctx || !volume || muted) return;
    if (!woodNoise) {
      woodNoise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.17), ctx.sampleRate);
      const samples = woodNoise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = woodNoise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    const amp = ctx.createGain();
    const start = ctx.currentTime + 0.05;
    amp.gain.setValueAtTime(1e-4, start);
    amp.gain.linearRampToValueAtTime(0.48, start + 8e-3);
    amp.gain.exponentialRampToValueAtTime(1e-4, start + length);
    source.connect(filter).connect(amp).connect(volume);
    source.start(start, 0, length);
  }
  function play(kind, resultDelay = 0) {
    switch (kind) {
      case "plant":
        tone(380, 0.1, 0.11, "square", 185);
        break;
      case "blast":
        tone(152, 0.26, 0.23, "sawtooth", 30);
        tone(620, 0.12, 0.045, "triangle", 150);
        break;
      case "crate-break":
        woodCrack(1700, 0.1);
        tone(260, 0.085, 0.18, "triangle", 95, 0.054);
        tone(700, 0.052, 0.09, "square", 300, 0.104);
        break;
      case "gate":
        woodCrack(950, 0.16);
        tone(185, 0.18, 0.18, "triangle", 60, 0.054);
        tone(480, 0.078, 0.08, "square", 180, 0.112);
        break;
      case "hurt":
        tone(295, 0.22, 0.15, "square", 147);
        break;
      case "knockout":
        tone(587, 0.15, 0.17, "square", 493, 0.118);
        tone(392, 0.19, 0.2, "triangle", 310, 0.21);
        tone(196, 0.28, 0.22, "triangle", 110, 0.32);
        break;
      case "warn":
        tone(560, 0.12, 0.09, "triangle", 410);
        break;
      case "lose":
        tone(261, 0.25, 0.1, "triangle", 261, resultDelay);
        tone(174, 0.55, 0.12, "triangle", 165, resultDelay + 0.25);
        break;
      case "win":
        [392, 494, 587, 784].forEach((value2, i) => tone(value2, 0.29, 0.1, "triangle", value2, resultDelay + i * 0.11));
        break;
      case "pickup":
      case "relay":
      case "rescue":
        tone(520, 0.12, 0.1, "square");
        tone(785, 0.18, 0.08, "triangle", 820, 0.075);
        break;
      case "chamber":
        tone(390, 0.24, 0.07, "triangle", 640);
        break;
    }
  }
  function toggle() {
    muted = !muted;
    if (!muted) {
      if (!ctx || !volume) {
        ctx = new AudioContext();
        volume = ctx.createGain();
        volume.connect(ctx.destination);
      }
      volume.gain.value = 0.32;
      void ctx.resume();
      play("pickup");
      music = window.setInterval(() => {
        if (document.hidden) return;
        const midi = melody[note % melody.length];
        const hz = 440 * 2 ** ((midi - 69) / 12);
        tone(hz, 0.43, 0.027, "triangle");
        if (note % 4 === 0) tone(hz / 2, 0.52, 0.012, "sine");
        note++;
      }, 315);
    } else {
      clearInterval(music);
      if (volume) volume.gain.value = 0;
    }
    return !muted;
  }
  return { play, toggle };
}

// src/touch.ts
function touchInput(pad, bomb, enabled, turn, plant, changed) {
  const keys2 = Array.from(pad.querySelectorAll("[data-direction]"));
  const pointers = /* @__PURE__ */ new Map();
  let pressedTimer = 0;
  function paint2() {
    const held = new Set(pointers.values());
    for (const key of keys2) key.classList.toggle("held", held.has(key.dataset.direction));
  }
  function aim(event) {
    const box = pad.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const reach = Math.max(Math.abs(x), Math.abs(y));
    const previous = pointers.get(event.pointerId);
    let direction;
    if (reach > (previous ? 8 : 12) && reach <= box.width / 2 + (previous ? 28 : 16)) {
      direction = Math.abs(x) > Math.abs(y) ? x < 0 ? "left" : "right" : y < 0 ? "up" : "down";
      if (previous && previous !== direction) {
        const along = previous === "left" ? -x : previous === "right" ? x : previous === "up" ? -y : y;
        if (along > 0 && reach - along < Math.min(10, reach * 0.22)) direction = previous;
      }
    }
    if (pointers.has(event.pointerId) && pointers.get(event.pointerId) === direction) return;
    pointers.delete(event.pointerId);
    pointers.set(event.pointerId, direction);
    if (direction) turn(direction);
    changed();
    paint2();
  }
  pad.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !enabled()) return;
    event.preventDefault();
    pad.setPointerCapture(event.pointerId);
    aim(event);
  });
  pad.addEventListener("pointermove", (event) => {
    if (pointers.has(event.pointerId)) aim(event);
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(name, (event) => {
      if (pointers.delete(event.pointerId)) {
        changed();
        paint2();
      }
    });
  }
  for (const key of keys2) key.addEventListener("click", (event) => {
    if (event.detail === 0 && enabled()) {
      turn(key.dataset.direction);
      changed();
    }
  });
  function pressBomb() {
    bomb.classList.add("pressed");
    window.clearTimeout(pressedTimer);
    pressedTimer = window.setTimeout(() => bomb.classList.remove("pressed"), 100);
    plant();
    changed();
  }
  bomb.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !enabled()) return;
    event.preventDefault();
    pressBomb();
  });
  bomb.addEventListener("click", (event) => {
    if (event.detail === 0 && enabled()) pressBomb();
  });
  return {
    held: () => Array.from(pointers.values()).reverse().filter((direction) => direction !== void 0),
    clear() {
      const captured = Array.from(pointers.keys());
      pointers.clear();
      window.clearTimeout(pressedTimer);
      bomb.classList.remove("pressed");
      for (const id of captured) if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
      paint2();
    }
  };
}

// src/profile.ts
var blankProfile = () => ({ xp: 0, cleared: [], discoveries: [], scores: {} });
function applyReward(profile, reward) {
  const cleared = profile.cleared.includes(reward.missionId);
  const discoveries = reward.discoveries.filter((id) => !profile.discoveries.includes(id));
  const boss = CAMPAIGN.some((mission) => mission.id === reward.missionId && mission.objective === "boss");
  const xp = (reward.mode === "adventure" ? cleared ? 35 : boss ? 160 : 100 : reward.mode === "expedition" ? 90 : 55) + 45 * discoveries.length;
  const key = reward.mode === "expedition" ? "expedition:" + reward.seed : reward.mode + ":" + reward.missionId;
  return {
    xp: Math.min(999999, profile.xp + xp),
    cleared: reward.mode === "adventure" && !cleared ? [...profile.cleared, reward.missionId] : [...profile.cleared],
    discoveries: [...profile.discoveries, ...discoveries],
    scores: { ...profile.scores, [key]: Math.max(reward.score, profile.scores[key] ?? 0) }
  };
}

// src/storage.ts
var memory = /* @__PURE__ */ new Map();
var database = new Promise((resolve) => {
  if (!("indexedDB" in window)) return resolve(null);
  const request = indexedDB.open("burrow-brigade", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("save");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => resolve(null);
  request.onblocked = () => resolve(null);
});
async function get(key) {
  const db = await database;
  if (!db) return memory.get(key);
  return new Promise((resolve) => {
    const request = db.transaction("save", "readonly").objectStore("save").get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(void 0);
  });
}
async function set(key, value2) {
  const db = await database;
  memory.set(key, structuredClone(value2));
  if (!db) return;
  await new Promise((resolve, reject) => {
    const transaction = db.transaction("save", "readwrite");
    transaction.objectStore("save").put(value2, key);
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}
function randomKey(length = 16) {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (value2) => value2.toString(16).padStart(2, "0")).join("");
}
async function getSlot(id) {
  const key = "slot:" + id;
  const saved2 = await get(key);
  if (saved2) return saved2;
  const slot = {
    id,
    token: randomKey(36),
    critter: id === 0 ? "hare" : "fox",
    gadget: "standard",
    name: id === 0 ? "Player 1" : "Player 2",
    base: blankProfile(),
    pending: []
  };
  await set(key, slot);
  return slot;
}
var saveSlot = (slot) => set("slot:" + slot.id, slot);
async function commitClear(slots2, reward) {
  const db = await database;
  const updated = slots2.map((slot) => {
    const completed = slot.completed ?? [];
    if (completed.includes(reward.id)) return slot;
    return { ...slot, completed: [...completed, reward.id], pending: [...slot.pending, reward] };
  });
  if (db) {
    await new Promise((resolve, reject) => {
      const transaction = db.transaction("save", "readwrite");
      const store = transaction.objectStore("save");
      for (const slot of updated) store.put(slot, "slot:" + slot.id);
      store.put(null, "checkpoint");
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
  }
  slots2.forEach((slot, i) => {
    Object.assign(slot, updated[i]);
    memory.set("slot:" + slot.id, structuredClone(slot));
  });
  memory.set("checkpoint", null);
}
var profileOf = (slot) => slot.pending.reduce(applyReward, slot.base);
var getCheckpoint = () => get("checkpoint");
var saveCheckpoint = (save) => set("checkpoint", save);
var getControls = () => get("controls");
var saveControls = (controls) => set("controls", controls);
var getOptions = () => get("options");
var saveOptions = (options2) => set("options", options2);
var syncing = /* @__PURE__ */ new Map();
function syncProfile(slot) {
  const existing = syncing.get(slot.id);
  if (existing) return existing;
  const operation = (async () => {
    try {
      let repeat;
      do {
        const outgoing = slot.pending.slice(0, 125);
        const response = await fetch("/api/profile", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token: slot.token, rewards: outgoing }),
          signal: AbortSignal.timeout(5e3)
        });
        if (!response.ok) return false;
        const { profile } = await response.json();
        if (profile.xp >= slot.base.xp) slot.base = profile;
        const confirmed = new Set(outgoing.map((reward) => reward.id));
        slot.pending = slot.pending.filter((reward) => !confirmed.has(reward.id));
        await saveSlot(slot);
        repeat = outgoing.length === 125 && slot.pending.length > 0;
      } while (repeat);
      return true;
    } catch {
      return false;
    }
  })().finally(() => syncing.delete(slot.id));
  syncing.set(slot.id, operation);
  return operation;
}

// src/client.ts
var el = (id) => document.getElementById(id);
var icon = (name) => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
var esc = (text) => text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
var field = (label, input) => '<label class="field">' + label + input + "</label>";
var button = (id, label, style = "secondary", disabled = false) => '<button class="' + style + '" id="' + id + '"' + (disabled ? " disabled" : "") + ">" + label + "</button>";
var listen = (id, fn) => el(id)?.addEventListener("click", fn);
var entries = Object.entries;
var value = (id) => el(id).value;
var options = (id, items, active2) => '<select id="' + id + '">' + items.map(([key, title]) => '<option value="' + key + '"' + (active2 === key ? " selected" : "") + ">" + esc(title) + "</option>").join("") + "</select>";
var quantum = 1e3 / TICK_RATE;
var inputEdgeInterval = 1e3 / (TICK_RATE * 2);
var remoteBufferTicks = 1;
var correctionMs = 80;
var sameTile = (a, b) => a.x === b.x && a.y === b.y;
var formatClock = (ticks) => {
  const seconds = Math.max(0, Math.ceil(ticks / TICK_RATE));
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
};
var canvas = el("board");
var startButton = el("start-btn");
var pauseButton = el("pause-button");
var dialog = el("dialog");
var touchControls = el("touch-controls");
var coarsePointer = matchMedia("(any-pointer: coarse)");
var render = makeRenderer(canvas);
var audio = createAudio();
var predictionTick = (prediction, now) => prediction.move.step.started + (now - prediction.started) / quantum;
var defaultControls = [
  { up: "KeyW", left: "KeyA", down: "KeyS", right: "KeyD", bomb: "Space" },
  { up: "ArrowUp", left: "ArrowLeft", down: "ArrowDown", right: "ArrowRight", bomb: "Enter" }
];
var actionLabels = { up: "Up", down: "Down", left: "Left", right: "Right", bomb: "Bomb" };
var keyLabel = (key) => ({
  ArrowUp: "\u2191",
  ArrowDown: "\u2193",
  ArrowLeft: "\u2190",
  ArrowRight: "\u2192",
  Space: "Space",
  ShiftLeft: "L Shift",
  ShiftRight: "R Shift",
  Enter: "Enter"
})[key] ?? key.replace(/^Key|^Digit/, "");
var [firstSlot, secondSlot, storedControls, storedOptions, storedSave] = await Promise.all([
  getSlot(0),
  getSlot(1),
  getControls(),
  getOptions(),
  getCheckpoint()
]);
var slots = [firstSlot, secondSlot];
var bindings = storedControls ?? structuredClone(defaultControls);
var arenaOptions2 = { ...DEFAULT_SETTINGS, ...storedOptions?.arena, mode: "arena" };
var arenaTotal = storedOptions?.total ?? 4;
var saved = storedSave ?? null;
var nextMission = CAMPAIGN.findIndex((mission) => !profileOf(firstSlot).cleared.includes(mission.id));
var settings = saved?.settings ?? {
  ...DEFAULT_SETTINGS,
  missionId: CAMPAIGN[nextMission]?.id ?? DEFAULT_SETTINGS.missionId,
  seed: nextMission >= 0 ? 117 + nextMission * 109 : DEFAULT_SETTINGS.seed
};
var party = saved?.party ?? 1;
var runId = "";
var local = false;
var paused = false;
var state = createGame(settings, localSeats());
var dialogKind = null;
var loadoutSlot = 0;
var rebind = null;
var keys = /* @__PURE__ */ new Set();
var directions = ["up", "left", "down", "right"];
var tapped = [];
var fired = [false, false];
var toastTimeout = 0;
var soundEvent = 0;
var refreshed = "";
var lastHud = "";
var lastOnlineId = "";
var pendingResult = false;
var accumulator = 0;
var finishedAt;
var playerVisuals = /* @__PURE__ */ new Map();
var network = { code: "", name: "", seq: 0, expires: 0, retryAt: 0, lastInput: 0, lastEdge: 0, intent: false, note: "", ping: 0, received: 0, renderTick: 0, frames: [] };
function notice(message) {
  const box = el("toast");
  box.textContent = message;
  box.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    box.hidden = true;
  }, 3600);
}
function localSeats() {
  const seats = slots.slice(0, party).map((slot, i) => {
    const arena = settings.mode === "arena";
    const level = levelFor(profileOf(slot).xp);
    return {
      id: "p" + (i + 1),
      critter: arena || CRITTERS[slot.critter].unlock <= level ? slot.critter : "hare",
      gadget: arena || GADGETS[slot.gadget].unlock <= level ? slot.gadget : "standard"
    };
  });
  return settings.mode === "arena" ? addArenaBots(seats, settings.teams ? 4 : arenaTotal) : seats;
}
var playingOnline = () => network.lobby?.phase === "match";
var lobbyHost = () => network.lobby?.host === network.id;
var controlled = () => network.id && network.lobby?.phase !== "lobby" ? [network.id] : party === 2 ? ["p1", "p2"] : ["p1"];
var active = () => local || Boolean(network.lobby && network.lobby.phase !== "lobby");
var inProgress = () => state.status === "playing" || state.status === "between";
var acceptGameInput = () => active() && !paused && !dialog.open && !document.hidden && state.status === "playing";
var onlineInputChanged = () => {
  if (playingOnline()) stepNetwork(performance.now(), true);
};
var touch = touchInput(
  el("touch-pad"),
  el("touch-bomb"),
  acceptGameInput,
  (direction) => {
    tapped[0] = direction;
  },
  () => {
    fired[0] = true;
  },
  onlineInputChanged
);
var clearInputs = () => {
  keys.clear();
  touch.clear();
  tapped = [];
  fired = [false, false];
  if (local) for (const player of state.players) {
    player.bufferedTurn = void 0;
    player.bufferedBomb = void 0;
  }
};
function resetPreview() {
  local = false;
  paused = false;
  accumulator = 0;
  finishedAt = void 0;
  soundEvent = 0;
  clearInputs();
  state = createGame(settings, localSeats());
  refresh(true);
}
function updateMode(mode) {
  if (network.lobby) return showMenu("online");
  if (local && inProgress()) {
    notice("Use Save & leave in the pause menu to switch modes.");
    return;
  }
  if (mode === "arena") settings = { ...arenaOptions2 };
  else if (mode === "expedition") settings = { ...DEFAULT_SETTINGS, mode, ...expeditionFor(Date.now()) };
  else {
    const current = settings.mode === "adventure" || settings.mode === "challenge" ? settings.missionId : DEFAULT_SETTINGS.missionId;
    settings = { ...DEFAULT_SETTINGS, mode, missionId: current };
  }
  resetPreview();
}
function selectMission(id, mode = "adventure") {
  if (active() && inProgress()) return notice("Pause and leave the current mission first.");
  const entry = campaignEntry(id);
  if (network.lobby || !entry || mode === "challenge" && !profileOf(firstSlot).cleared.includes(id)) return;
  settings = { ...DEFAULT_SETTINGS, mode, ...entry };
  resetPreview();
  if (dialog.open) dialog.close();
}
function recordCheckpoint() {
  if (state.settings.mode === "arena") return;
  saved = { settings: state.settings, checkpoint: state.checkpoint, runId, party, slots: slots.slice(0, party).map((slot) => slot.id) };
  void saveCheckpoint(saved).catch(() => notice("Could not save the checkpoint."));
}
function beginLocal(resume) {
  if (network.lobby) return showMenu("online");
  const mission = resume?.settings ?? settings;
  if (mission.mode === "challenge" && !profileOf(firstSlot).cleared.includes(mission.missionId)) return notice("Clear this mission to unlock its score challenge.");
  if (resume) {
    settings = resume.settings;
    party = resume.party;
  }
  runId = resume?.runId ?? randomKey();
  local = true;
  paused = false;
  accumulator = 0;
  finishedAt = void 0;
  soundEvent = 0;
  clearInputs();
  state = createGame(settings, localSeats(), resume?.checkpoint);
  recordCheckpoint();
  el("board-frame").focus({ preventScroll: true });
  refresh(true);
}
async function recordResult() {
  const mode = state.settings.mode;
  if (mode === "arena" || state.status !== "cleared") return;
  const reward = {
    id: "local-" + runId,
    mode,
    missionId: state.settings.missionId,
    discoveries: state.discoveries,
    score: state.score,
    seed: state.settings.seed
  };
  pendingResult = true;
  try {
    if (profileSync) await profileSync;
    await commitClear(slots.slice(0, party), reward);
    saved = null;
    if (navigator.onLine) void syncAll();
  } catch {
    notice("Progress is in memory. The browser could not write the save.");
  } finally {
    pendingResult = false;
    refresh(true);
  }
}
var profileSync;
function syncAll() {
  if (profileSync) return profileSync;
  profileSync = Promise.all(slots.map(syncProfile)).then(() => refresh(true)).finally(() => {
    profileSync = void 0;
  });
  return profileSync;
}
function nextMissionMessage(next) {
  const name = missionFor(next.missionId).name;
  return next.waitingForParty ? "Waiting for the party to reconnect before starting " + name + "." : "Starting " + name + " shortly.";
}
function arenaTeamHud(players, yours) {
  return ARENA_TEAMS.map((team, index2) => {
    const members = players.filter((player) => player.team === index2);
    const seat = yours.findIndex((id) => members.some((player) => player.id === id));
    const label = !yours.length ? team.name : seat < 0 ? "Rivals" : yours.length === 1 ? "You" : "P" + (seat + 1);
    const alive = members.filter((player) => player.hp > 0).length;
    const side = seat < 0 ? "" : yours.length === 1 ? "your team, " : "player " + (seat + 1) + ", ";
    const description = team.name + " team, " + side + alive + " of " + members.length + " still in the round";
    return '<span class="team-stat" role="img" aria-label="' + description + '" title="' + description + '"><span class="team-pips" aria-hidden="true" style="color:' + team.color + '">' + members.map((player) => '<span class="team-pip ' + team.shape + (player.hp > 0 ? "" : " out") + '"></span>').join("") + '</span><span aria-hidden="true">' + label + "</span></span>";
  }).join("");
}
function overlay(showingDefeat) {
  const target = el("board-overlay");
  if (!active() || showingDefeat || !paused && state.status === "playing" && !(network.lobby && network.note)) {
    target.hidden = true;
    return;
  }
  let heading = "";
  let description = "";
  let actions = "";
  if (network.lobby && network.note && state.status === "playing") {
    heading = "Reconnecting";
    description = network.note;
    actions = button("overlay-leave", "Leave room");
  } else if (paused) {
    heading = "Mission paused";
    description = state.settings.mode === "arena" ? "Ready for another round?" : "You can resume from the start of this chamber.";
    actions = button("overlay-resume", "Resume", "primary") + button("overlay-leave", state.settings.mode === "arena" ? "Leave arena" : "Save &amp; leave");
  } else if (state.status === "between") {
    const winner = state.players.find((player) => player.team === state.winner);
    heading = state.winner === null ? "Round drawn" : state.settings.teams ? ARENA_TEAMS[state.winner].name + " team wins the round" : CRITTERS[winner?.critter ?? "hare"].name + " wins the round";
    description = "The next round starts in a moment.";
  } else if (state.settings.mode === "arena") {
    const winner = state.players.find((player) => player.team === state.winner);
    heading = state.winner === null ? "Match drawn" : state.settings.teams ? ARENA_TEAMS[state.winner].name + " team wins" : CRITTERS[winner?.critter ?? "hare"].name + " wins";
    description = "Rounds played \xB7 " + state.round;
    actions = network.lobby ? button("overlay-room", "Room", "primary") : button("overlay-retry", "Rematch", "primary") + button("overlay-leave", "Leave arena");
  } else if (state.status === "failed") {
    heading = state.tick >= state.limit ? "Time ran out" : "Party wiped";
    description = "Retry from the start of chamber " + (state.stage + 1) + ".";
    actions = button("overlay-retry", "Retry checkpoint", "primary", Boolean(network.lobby && !lobbyHost())) + button(network.lobby ? "overlay-room" : "overlay-leave", network.lobby ? "Room" : "Save &amp; leave");
  } else {
    const finale = state.settings.mode === "adventure" && state.settings.missionId === CAMPAIGN.at(-1)?.id;
    heading = finale ? "The burrows are safe!" : "Mission cleared!";
    const relics = state.discoveries.length;
    description = (finale ? "The Kilnkeeper has fallen. " : "") + state.score.toLocaleString() + " points" + (relics ? " \xB7 " + relics + (relics === 1 ? " discovery" : " discoveries") : "");
    const next = campaignEntry(state.settings.missionId, 1);
    if (network.lobby?.nextMission) description += ". " + nextMissionMessage(network.lobby.nextMission);
    actions = network.lobby ? button("overlay-room", "Room", "primary") : (next && settings.mode === "adventure" ? button("overlay-next", "Next mission", "primary", pendingResult) : "") + button("overlay-leave", "Back to trail");
  }
  target.hidden = false;
  target.innerHTML = '<div class="overlay-inner"><h2>' + esc(heading) + "</h2><p>" + esc(description) + '</p><div class="overlay-actions">' + actions + "</div></div>";
  listen("overlay-resume", togglePause);
  listen("overlay-leave", () => network.lobby ? leaveRoom() : resetPreview());
  listen("overlay-room", () => showMenu("online"));
  listen("overlay-retry", () => network.lobby ? send({ type: "retry" }) : beginLocal(state.status === "failed" ? saved ?? void 0 : void 0));
  listen("overlay-next", () => {
    const next = campaignEntry(settings.missionId, 1);
    if (next) selectMission(next.missionId);
  });
}
var challengeMode = () => state.settings.mode === "challenge" || state.settings.mode === "expedition";
function refresh(force = false) {
  const displayed = state.settings;
  const mission = missionFor(displayed.missionId);
  const region = displayed.mode === "arena" ? REGIONS.find((item) => item.id === displayed.arena) ?? REGIONS[0] : regionFor(mission.id);
  const profile = profileOf(firstSlot);
  const yours = controlled();
  const currentPlayer = state.players.find((player) => player.id === yours[0]);
  const otherPlayer = party === 2 && !network.lobby ? state.players.find((player) => player.id === "p2") : void 0;
  const match = displayed.mode === "arena";
  const teamArena = match && displayed.teams;
  const online = network.lobby;
  const captured = state.targets.filter((target) => target.done).length;
  const boss = state.enemies.find((enemy) => enemy.kind === "boss");
  const hearts = (name, hp, color = "") => '<span class="hearts"' + (color ? ' style="color:' + color + '"' : "") + ' aria-label="' + name + ", " + hp + (hp === 1 ? " heart" : " hearts") + '">' + (hp === 0 ? "\u2661" : "\u2665".repeat(hp)) + "</span>";
  const hud = teamArena ? arenaTeamHud(state.players, active() ? yours : []) : match ? state.players.map((player) => '<span style="color:' + CRITTERS[player.critter].color + '">' + (player.hp ? "\u25C6" : "\u25C7") + "</span>").join("") : hearts("Player one", currentPlayer?.hp ?? 0) + (otherPlayer ? hearts("Player two", otherPlayer.hp, "#cbb1e2") : "");
  const hudMarkup = hud + '<span class="hud-divider"></span><span id="hud-clock">' + formatClock(state.limit - state.tick) + "</span>";
  if (hudMarkup !== lastHud) {
    el("board-stats").innerHTML = hudMarkup;
    lastHud = hudMarkup;
  }
  const open = exitOpen(state);
  const lesson2 = rootwarrenLesson(displayed.mode, displayed.missionId, state.stage);
  const showingDefeat = active() && state.status !== "playing" && visibleCues().some((cue) => cue.kind === "knockout" || cue.kind === "enemy-defeat");
  const signature = JSON.stringify([
    displayed,
    state.stage,
    state.round,
    captured,
    open,
    state.status,
    boss?.hp,
    currentPlayer?.hp,
    currentPlayer?.capacity,
    currentPlayer?.range,
    currentPlayer?.speed,
    currentPlayer?.gadget,
    party,
    paused,
    local,
    profile,
    firstSlot.critter,
    firstSlot.gadget,
    online?.phase,
    online?.code,
    online?.members.length,
    network.note,
    state.winner,
    state.wins,
    challengeMode() ? state.score : 0,
    bindings,
    saved?.runId,
    pendingResult,
    showingDefeat
  ]);
  if (!force && signature === refreshed) return;
  refreshed = signature;
  const inGame = active() && inProgress();
  const playLayout = inGame || showingDefeat;
  document.body.classList.toggle("touch-playing", playLayout);
  touchControls.style.visibility = playLayout && !inGame ? "hidden" : "";
  if (touchControls.hidden === playLayout) {
    touchControls.hidden = !playLayout;
    if (inGame && coarsePointer.matches && (window.scrollX || window.scrollY)) window.scrollTo(0, 0);
  }
  if (!inGame) touch.clear();
  const expedition = displayed.mode === "expedition";
  const challenge = displayed.mode === "challenge";
  el("mission-title").textContent = match ? region.name + " Arena" : expedition ? "The Weekly Expedition" : mission.name;
  el("eyebrow").textContent = match ? "Battle arena" : expedition ? "Expeditions" : challenge ? "Score challenge" : region.name;
  el("area").textContent = match ? region.name : expedition ? mission.name : region.area;
  el("mission-subtitle").textContent = match ? displayed.teams ? "Two teams. Survive the blast and win two rounds." : "Outlast the other critters and win two rounds." : lesson2?.briefing ?? mission.briefing;
  el("hero-emblem").setAttribute("href", "#i-" + (match ? "cross" : expedition ? "compass" : "sprout"));
  for (const tab of document.querySelectorAll("[data-mode]")) {
    const selected = tab.dataset.mode === (challenge ? "adventure" : displayed.mode);
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-pressed", String(selected));
  }
  for (const tab of document.querySelectorAll("[data-count]")) {
    tab.classList.toggle("selected", Number(tab.dataset.count) === party && !playingOnline());
    tab.setAttribute("aria-pressed", String(tab.classList.contains("selected")));
    tab.disabled = Boolean(active() && inProgress() || online);
  }
  el("local-party").hidden = Boolean(online);
  el("online-party").hidden = !online;
  if (online) el("online-party").innerHTML = icon("users") + " " + online.members.length + (online.members.length === 1 ? " player" : " players") + " \xB7 Online";
  const onlineLabel = online ? "Room " + online.code : "Play Online";
  el("online-button").setAttribute("aria-label", onlineLabel);
  el("online-button").innerHTML = '<span class="presence"></span>' + icon("users") + "<span>" + esc(onlineLabel) + "</span>";
  el("chamber-label").textContent = match ? "Round " + state.round : "Chamber " + (state.stage + 1) + " of " + state.stages;
  pauseButton.disabled = !local || state.status !== "playing";
  const finishing = showingDefeat && !inGame;
  startButton.disabled = finishing || !online && local && state.status === "between";
  const footerLabel = online ? "Room lobby" : local && state.status === "between" ? "Next round" : local && (state.status === "playing" || finishing) ? paused ? "Resume" : "Pause" : local && state.status === "failed" ? "Retry checkpoint" : local && state.status === "cleared" ? match ? "Rematch" : "Back to trail" : match ? "Start match" : expedition ? "Start expedition" : "Start mission";
  startButton.innerHTML = icon(footerLabel === "Pause" ? "pause" : "play") + "<span>" + footerLabel + "</span>";
  const controls = bindings[0];
  el("game-controls").innerHTML = icon("keys") + [controls.up, controls.left, controls.down, controls.right].map((key) => "<kbd>" + esc(keyLabel(key)) + "</kbd>").join("") + '<span class="key-label">Move</span><kbd>' + esc(keyLabel(controls.bomb)) + '</kbd><span class="key-label">Bomb</span><button class="text-btn" id="controls-button">' + (party === 2 ? "P2 &amp; controls" : "Controls") + "</button>";
  listen("controls-button", () => showMenu("controls"));
  el("objective-kicker").textContent = match ? displayed.teams ? "Team battle" : "Free-for-all" : lesson2?.title ?? (mission.objective === "boss" ? "Boss mission" : mission.objective[0].toUpperCase() + mission.objective.slice(1) + " mission");
  const row = (label, data, muted = false) => '<div class="objective-row"><span>' + label + "</span><b" + (muted ? ' class="muted"' : "") + ">" + data + "</b></div>";
  const kitObjective = mission.objective === "rescue";
  const main = boss ? row("Boss health", boss.hp + " / " + boss.maxHp) : lesson2?.kind === "lure" ? row("Blast the moth", open ? "Cleared" : "Active") : lesson2?.kind === "chain" ? row("Open the root gate", open ? "Open" : "Sealed", !open) : state.targets.length ? row(kitObjective ? state.targets.length === 1 ? "Rescue the kit" : "Rescue the kits" : "Activate the relays", captured + " / " + state.targets.length) : "";
  const bots = state.players.filter((player) => player.bot).length;
  el("objective-content").innerHTML = match ? row("Rounds to win", "2") + (teamArena ? row("Bots", String(bots)) : row("Opponents", bots + " bots")) : main + row("Reach the burrow exit", open ? "Open" : "Locked", !open);
  if (challengeMode()) el("objective-content").insertAdjacentHTML("beforeend", row("Score", state.score.toLocaleString()));
  if (state.carving && !state.discoveries.some((id) => id.startsWith(region.id + ":"))) {
    el("objective-content").insertAdjacentHTML("beforeend", row("A relic carving is nearby", "\u2726"));
  }
  if (active() && currentPlayer && currentPlayer.hp === 0 && inProgress() && currentPlayer.team !== state.winner) {
    el("objective-content").insertAdjacentHTML("beforeend", row("You\u2019re down", match ? "Next round" : "Next chamber", true));
  }
  if (active() && currentPlayer) el("objective-content").insertAdjacentHTML(
    "beforeend",
    row("Bombs \xB7 range \xB7 speed", capacityFor(currentPlayer) + " \xB7 " + currentPlayer.range + " \xB7 " + (1 + currentPlayer.speed))
  );
  el("route-heading").textContent = match ? "Arena rules" : expedition ? "Expedition route" : "Burrow trail";
  el("route-kicker").textContent = match ? region.name : expedition ? region.name + " \xB7 weekly seed" : region.name;
  el("map-button").innerHTML = (match ? "Customize" : "World map") + " " + icon("chevron");
  if (match) {
    const standings = active() ? state.players.filter((player, i) => state.players.findIndex((other) => other.team === player.team) === i).map((player) => row(teamArena ? ARENA_TEAMS[player.team].name + " team" : CRITTERS[player.critter].name, state.wins[player.team] + " rounds")).join("") : "";
    el("route-content").innerHTML = standings + row("Bot difficulty", displayed.difficulty) + row("Crates", displayed.crates) + row("Fuse speed", displayed.fuse);
  } else if (expedition) {
    el("route-content").innerHTML = '<p class="objective-detail">' + esc(region.mechanic) + "</p>" + row("Seed", String(displayed.seed)) + row("Personal best", String(profile.scores["expedition:" + displayed.seed] ?? "\u2014"));
  } else {
    el("route-content").innerHTML = '<div class="trail">' + region.missions.map((item, i) => {
      const cleared = profile.cleared.includes(item.id);
      return '<button class="trail-step' + (item.id === mission.id ? " current" : "") + '" data-mission="' + item.id + '"' + (active() && inProgress() || online ? " disabled" : "") + '><span class="trail-index">0' + (i + 1) + '</span><span class="trail-name">' + esc(item.name) + "</span>" + icon(cleared ? "check" : "chevron") + "</button>";
    }).join("") + "</div>";
    for (const item of document.querySelectorAll(".trail-step")) item.onclick = () => selectMission(item.dataset.mission);
    if (saved && !active() && !online && saved.settings.missionId === mission.id) {
      el("route-content").insertAdjacentHTML("beforeend", button("resume-save", "Resume chamber " + (saved.checkpoint.stage + 1), "text-btn"));
      listen("resume-save", () => {
        if (saved) beginLocal(saved);
      });
    }
  }
  const level = levelFor(profile.xp);
  const xp = level === 20 ? 100 : profile.xp % 100;
  const equippedGadget = currentPlayer?.gadget ?? firstSlot.gadget;
  el("profile-content").innerHTML = '<img class="avatar" alt="" src="' + avatarFor(firstSlot.critter) + '"><div><div class="profile-name">' + CRITTERS[firstSlot.critter].name + '</div><div class="profile-meta">Level ' + level + ' \xB7 <span class="equipped-gadget"><img alt="" src="' + gadgetArtFor(equippedGadget).icon + '">' + GADGETS[equippedGadget].name + '</span></div></div><button class="icon-button" id="loadout" title="Loadout" aria-label="Loadout">' + icon("settings") + "</button>";
  listen("loadout", () => {
    loadoutSlot = 0;
    showMenu("loadout");
  });
  el("xp-fill").style.width = xp + "%";
  el("xp-track").setAttribute("aria-valuenow", String(xp));
  el("xp-label").textContent = level === 20 ? "Max level \xB7 " + profile.xp + " XP" : xp + " / 100 XP";
  el("tip-line").lastElementChild.textContent = lesson2?.hint ?? region.mechanic;
  overlay(showingDefeat);
}
function togglePause() {
  if (!local || state.status !== "playing") return;
  paused = !paused;
  clearInputs();
  if (!paused) el("board-frame").focus({ preventScroll: true });
  refresh(true);
}
function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else if (document.fullscreenEnabled) void el("board-frame").requestFullscreen().catch(() => notice("Fullscreen is unavailable."));
}
function showMenu(which) {
  dialogKind = which;
  clearInputs();
  paintMenu();
  if (!dialog.open) dialog.showModal();
}
function menu(title, html) {
  el("dialog-title").textContent = title;
  el("dialog-content").innerHTML = html;
}
function gadgetCard(id, pick, level, arena, quick) {
  const gadget = GADGETS[id];
  const locked = !arena && gadget.unlock > level;
  const selected = pick === id && !locked;
  const fuse = (bombFuseFor(id, quick) / TICK_RATE).toFixed(1) + " s fuse";
  const facts = id === "shield" ? ["\u22121 bomb slot", "At least 1 slot"] : id === "directional" ? [fuse, "+" + ROOT_LANCE_BONUS + " tiles of reach"] : [fuse];
  const status = locked ? "Level " + gadget.unlock : selected ? "Selected" : "";
  return '<button class="option-card gadget-card' + (selected ? " active" : "") + '" data-gadget="' + id + '" aria-pressed="' + selected + '"' + (locked ? " disabled" : "") + '><img class="gadget-diagram" src="' + gadgetArtFor(id).diagram + '" alt="" width="160" height="54"><span class="gadget-title"><strong>' + gadget.name + "</strong>" + (status ? '<span class="gadget-status">' + status + "</span>" : "") + '</span><span class="gadget-effect">' + gadget.detail + '</span><span class="gadget-facts">' + facts.map((fact) => "<span>" + fact + "</span>").join("") + "</span></button>";
}
function paintMenu() {
  const profile = profileOf(firstSlot);
  if (dialogKind === "online") return paintOnline();
  if (dialogKind === "map") {
    menu("World map", '<div class="dialog-grid">' + REGIONS.map((region) => {
      const open = region.missions.find((mission) => !profile.cleared.includes(mission.id)) ?? region.missions[0];
      return '<button class="option-card' + (region.id === regionFor(settings.missionId).id ? " active" : "") + '" data-region-mission="' + open.id + '"><strong>' + esc(region.name) + "</strong><small>" + esc(region.mechanic) + "</small><small>" + region.missions.filter((mission) => profile.cleared.includes(mission.id)).length + " / 4 missions</small></button>";
    }).join("") + "</div>");
    for (const item of dialog.querySelectorAll("[data-region-mission]")) item.onclick = () => selectMission(item.dataset.regionMission);
    return;
  }
  if (dialogKind === "controls") {
    menu("Keyboard controls", '<p class="dialog-copy">Choose an action, then press a new key. Each action needs its own key.</p><div class="dialog-grid">' + bindings.map((set2, p) => '<section><h3 class="dialog-section">Player ' + (p + 1) + "</h3>" + entries(set2).map(([action, key]) => '<div class="objective-row"><span>' + actionLabels[action] + '</span><button class="secondary" data-key="' + p + ":" + action + '">' + (rebind?.player === p && rebind.action === action ? "Press a key\u2026" : esc(keyLabel(key))) + "</button></div>").join("") + "</section>").join("") + '</div><hr class="divider">' + button("reset-keys", "Reset defaults"));
    for (const item of dialog.querySelectorAll("[data-key]")) item.onclick = () => {
      const [player, action] = item.dataset.key.split(":");
      rebind = { player: Number(player), action };
      paintMenu();
    };
    listen("reset-keys", () => {
      bindings = structuredClone(defaultControls);
      rebind = null;
      void saveControls(bindings);
      paintMenu();
      refresh(true);
    });
    return;
  }
  if (dialogKind === "loadout") {
    const slot = slots[loadoutSlot];
    const rules = network.lobby?.settings ?? (active() ? state.settings : settings);
    const inArena = rules.mode === "arena";
    const level = levelFor(profileOf(slot).xp);
    const gadget = inArena || GADGETS[slot.gadget].unlock <= level ? slot.gadget : "standard";
    menu("Loadout", '<p class="dialog-copy">Level ' + level + " \xB7 " + profileOf(slot).xp + " XP</p>" + (party === 2 && !network.lobby ? '<div class="dialog-row">' + button("load-one", "Player 1", loadoutSlot === 0 ? "primary" : "secondary") + button("load-two", "Player 2", loadoutSlot === 1 ? "primary" : "secondary") + "</div>" : "") + '<h3 class="dialog-section gadget-heading">Gadgets</h3>' + (active() && inProgress() ? '<p class="gadget-next">Loadout changes apply to the next match or mission.</p>' : "") + '<div class="dialog-grid gadget-grid">' + Object.keys(GADGETS).map((id) => gadgetCard(id, gadget, level, inArena, rules.fuse === "quick")).join("") + '</div><h3 class="dialog-section">Animals</h3><div class="dialog-grid">' + entries(CRITTERS).map(([id, critter]) => '<button class="option-card critter' + (slot.critter === id ? " active" : "") + '" data-critter="' + id + '"' + (!inArena && level < critter.unlock ? " disabled" : "") + '><img class="avatar" src="' + avatarFor(id) + '" alt=""><span><strong>' + critter.name + "</strong><small>" + critter.species + (!inArena && level < critter.unlock ? " \xB7 Level " + critter.unlock : "") + "</small></span></button>").join("") + "</div>");
    const choose = () => {
      void saveSlot(slot);
      if (network.lobby?.phase === "lobby") send({ type: "loadout", critter: slot.critter, gadget: slot.gadget });
      if (!active()) resetPreview();
      else refresh(true);
      paintMenu();
    };
    listen("load-one", () => {
      loadoutSlot = 0;
      paintMenu();
    });
    listen("load-two", () => {
      loadoutSlot = 1;
      paintMenu();
    });
    for (const item of dialog.querySelectorAll("[data-critter]")) item.onclick = () => {
      slot.critter = item.dataset.critter;
      choose();
    };
    for (const item of dialog.querySelectorAll("[data-gadget]")) item.onclick = () => {
      slot.gadget = item.dataset.gadget;
      choose();
    };
    return;
  }
  if (dialogKind === "journal") {
    menu("Field journal", '<p class="dialog-copy">' + profile.cleared.length + " / " + CAMPAIGN.length + " missions cleared \xB7 " + profile.discoveries.length + ' / 12 discoveries</p><div class="dialog-grid">' + REGIONS.map((region) => '<div class="option-card"><strong>' + region.name + "</strong>" + region.discoveries.map((name, i) => "<small>" + (profile.discoveries.includes(region.id + ":" + i) ? "\u2726 " + esc(name) : "\u25C7 Undiscovered") + "</small>").join("") + "</div>").join("") + '</div><h3 class="dialog-section">Score challenges</h3><div class="trail">' + CAMPAIGN.filter((mission) => profile.cleared.includes(mission.id)).map((mission) => '<button class="trail-step" data-challenge="' + mission.id + '"><span class="trail-name">' + esc(mission.name) + "</span><span>" + (profile.scores["challenge:" + mission.id] ?? "Play") + "</span></button>").join("") + (profile.cleared.length ? "" : '<p class="dialog-copy">Clear a mission to unlock its score challenge.</p>') + "</div>");
    for (const item of dialog.querySelectorAll("[data-challenge]")) item.onclick = () => selectMission(item.dataset.challenge, "challenge");
    return;
  }
  if (dialogKind === "arena") {
    menu("Arena setup", '<div class="dialog-grid">' + arenaFields(settings, arenaTotal) + '</div><hr class="divider">' + button("save-arena", "Apply rules", "primary"));
    listen("save-arena", () => {
      if (active() && inProgress()) return notice("Set rules between matches.");
      arenaOptions2 = { ...readArena(settings), mode: "arena" };
      arenaTotal = Number(value("set-total"));
      void saveOptions({ arena: arenaOptions2, total: arenaTotal });
      settings = { ...arenaOptions2 };
      resetPreview();
      dialog.close();
    });
  }
}
function arenaFields(current, count) {
  return field("Arena", options("set-arena", REGIONS.map((region) => [region.id, region.name]), current.arena)) + field("Contestants", options("set-total", [["2", "2"], ["3", "3"], ["4", "4"]], String(count))) + field("Teams", options("set-teams", [["free", "Free-for-all"], ["teams", "2v2"]], current.teams ? "teams" : "free")) + field("Bots", options("set-difficulty", [["easy", "Easy"], ["normal", "Normal"], ["hard", "Hard"]], current.difficulty)) + field("Crate density", options("set-crates", [["light", "Light"], ["normal", "Normal"], ["dense", "Dense"]], current.crates)) + field("Fuse", options("set-fuse", [["classic", "Classic"], ["quick", "Quick"]], current.fuse));
}
function readArena(current) {
  return {
    ...current,
    mode: "arena",
    arena: value("set-arena"),
    teams: value("set-teams") === "teams",
    difficulty: value("set-difficulty"),
    crates: value("set-crates"),
    fuse: value("set-fuse")
  };
}
function send(message) {
  if (network.ws?.readyState === WebSocket.OPEN) network.ws.send(JSON.stringify(message));
}
async function alternateRoomEndpoint() {
  if (location.protocol !== "https:") return;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 1200);
  try {
    const response = await fetch("/room-connection.json", { cache: "no-store", signal: controller.signal });
    if (!response.ok) return;
    const { url } = await response.json();
    const endpoint = new URL(url);
    if (endpoint.protocol === "wss:" && endpoint.href === endpoint.origin + "/rooms") return endpoint.href;
  } catch {
  } finally {
    window.clearTimeout(timeout);
  }
}
async function connect(code, name, reconnect = false) {
  if (!navigator.onLine) {
    notice("Reconnect to the internet to join a room.");
    return;
  }
  if (network.resolvingRoute || network.ws && network.ws.readyState < WebSocket.CLOSING) return;
  network.code = code;
  network.name = name;
  network.intent = true;
  network.note = reconnect ? "Waiting for the room. Your seat is held for 60 seconds." : "Connecting\u2026";
  const attempt = network;
  attempt.resolvingRoute = true;
  if (dialogKind === "online") paintOnline();
  const fallback = (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/rooms";
  const endpoint = await alternateRoomEndpoint();
  if (network !== attempt) return;
  attempt.resolvingRoute = false;
  if (!network.intent) return;
  openRoomSocket(endpoint ?? fallback, fallback, code, name);
}
function openRoomSocket(endpoint, fallback, code, name) {
  const ws = new WebSocket(endpoint);
  network.ws = ws;
  let responded = false;
  let firstFrame = true;
  const timeout = endpoint === fallback ? void 0 : window.setTimeout(() => ws.close(), 2e3);
  ws.onopen = () => {
    if (network.ws !== ws) return;
    network.seq = 0;
    network.predicted = void 0;
    network.correction = void 0;
    network.steering = void 0;
    send({ type: "enter", code, name, token: firstSlot.token, settings });
  };
  ws.onmessage = (event) => {
    if (network.ws !== ws) return;
    const message = JSON.parse(String(event.data));
    if (!responded) {
      responded = true;
      window.clearTimeout(timeout);
    }
    if (message.type === "entered") network.id = message.id;
    else if (message.type === "lobby") {
      const was = network.lobby;
      network.lobby = message.lobby;
      network.code = message.lobby.code;
      network.expires = 0;
      network.note = "";
      const url = new URL(location.href);
      url.searchParams.set("room", network.code);
      if (url.href !== location.href) history.replaceState(null, "", url);
      sessionStorage.setItem("burrow-room", network.code);
      if (!was && message.lobby.phase === "lobby" && !message.lobby.resume && !message.lobby.nextMission) {
        send({ type: "loadout", critter: firstSlot.critter, gadget: firstSlot.gadget });
      }
      if (message.lobby.phase === "lobby") {
        settings = message.lobby.settings;
        if (active() || !was || was.phase !== "lobby" || JSON.stringify(settings) !== JSON.stringify(state.settings)) resetPreview();
        if (!dialog.open || dialogKind === "online") showMenu("online");
      } else if (message.lobby.phase === "match" && was?.phase !== "match" && dialogKind === "online" && dialog.open) dialog.close();
      else if (dialogKind === "online") paintOnline();
      refresh(true);
    } else if (message.type === "frame") {
      const newRun = lastOnlineId !== message.matchId || state.tick > message.state.tick;
      if (newRun || state.stage !== message.state.stage || state.round !== message.state.round) {
        lastOnlineId = message.matchId;
        if (newRun) {
          soundEvent = 0;
          clearInputs();
        }
        network.predicted = void 0;
        network.correction = void 0;
        network.steering = void 0;
        network.frames = [];
        network.renderTick = message.state.tick;
      }
      local = false;
      state = message.state;
      network.received = performance.now();
      network.frames.push({ tick: state.tick, players: state.players });
      if (network.frames.length > 8) network.frames.shift();
      const yours = state.players.find((player) => player.id === network.id);
      const prediction = network.predicted;
      if (network.steering && message.ack >= network.steering.seq) network.steering = void 0;
      if (prediction && yours) {
        const acknowledged = message.ack >= prediction.seq;
        if (sameTile(prediction.move, yours)) {
          if (acknowledged) prediction.confirmed = true;
        } else if (prediction.confirmed || acknowledged && state.tick > prediction.expectedTick) {
          network.predicted = void 0;
          const drawn = playerVisuals.get(yours.id);
          if (drawn) {
            const authoritative = playerPosition(yours, state.tick);
            const offset = { x: drawn.x - authoritative.x, y: drawn.y - authoritative.y };
            const gap = Math.hypot(offset.x, offset.y);
            network.correction = gap > 0.02 && gap <= 1.25 ? { offset, started: network.received } : void 0;
          }
        }
      }
      if (firstFrame && state.tick > 0) soundEvent = Math.max(soundEvent, state.events.at(-1)?.id ?? 0);
      else playEvents();
      firstFrame = false;
    } else if (message.type === "profile") {
      if (message.profile.xp >= firstSlot.base.xp) firstSlot.base = message.profile;
      void saveSlot(firstSlot);
      refresh(true);
    } else if (message.type === "pong") network.ping = Math.round(performance.now() - message.time);
    else if (message.type === "error") {
      notice(message.message);
      if (message.fatal) {
        network.intent = false;
        network.note = message.message;
        ws.close();
        if (dialogKind === "online") paintOnline();
      }
    }
  };
  ws.onclose = (event) => {
    window.clearTimeout(timeout);
    if (network.ws !== ws) return;
    network.ws = void 0;
    if (!responded && endpoint !== fallback && network.intent) {
      openRoomSocket(fallback, fallback, code, name);
      return;
    }
    if (event.code === 4001) {
      network.intent = false;
      network.note = "This profile joined from another tab.";
    }
    if (network.intent && network.code && network.lobby) {
      network.expires ||= Date.now() + 6e4;
      network.retryAt = Date.now() + 1e3;
      network.note = "Waiting for the room. Your seat is held for 60 seconds.";
    } else if (network.intent) {
      network.intent = false;
      network.note = "Could not connect to the room server.";
    }
    refresh(true);
    if (dialogKind === "online" && dialog.open) paintOnline();
  };
}
function leaveRoom() {
  send({ type: "leave" });
  network.intent = false;
  const socket = network.ws;
  network = { code: "", name: "", seq: 0, expires: 0, retryAt: 0, lastInput: 0, lastEdge: 0, intent: false, note: "", ping: 0, received: 0, renderTick: 0, frames: [] };
  socket?.close();
  sessionStorage.removeItem("burrow-room");
  const url = new URL(location.href);
  url.searchParams.delete("room");
  history.replaceState(null, "", url);
  if (dialog.open) dialog.close();
  resetPreview();
}
function paintOnline() {
  const lobby = network.lobby;
  if (!lobby) {
    const code = new URL(location.href).searchParams.get("room") ?? "";
    const pending = Boolean(network.ws || network.resolvingRoute);
    menu("Play online", '<p class="dialog-copy">Create a private room for up to four players, or join a friend\u2019s room.</p><div class="dialog-row">' + field("Your name", '<input id="online-name" maxlength="20" value="' + esc(network.name || firstSlot.name) + '">') + '</div><div class="dialog-row">' + field("Room code", '<input id="join-code" maxlength="8" placeholder="Eight characters" value="' + esc(code.slice(0, 8)) + '" autocomplete="off">') + button("join-room", "Join room", "secondary", pending) + button("create-room", "Create room", "primary", pending) + "</div>" + (network.note ? '<p class="dialog-copy">' + esc(network.note) + "</p>" : ""));
    const go = async (join) => {
      if (local && state.status === "playing") return notice("Save and leave the local mission first.");
      const target = join ? value("join-code").trim().toUpperCase() : "";
      if (join && !/^[A-HJ-NP-Z2-9]{8}$/.test(target)) return notice("Enter the eight-character room code.");
      const name = value("online-name").trim() || "Burrower";
      firstSlot.name = name;
      await saveSlot(firstSlot).catch(() => {
      });
      await syncProfile(firstSlot);
      void connect(target, name);
    };
    listen("join-room", () => void go(true));
    listen("create-room", () => void go(false));
    return;
  }
  const mine = lobby.members.find((member) => member.id === network.id);
  const host = lobbyHost();
  const inLobby = lobby.phase === "lobby" && !lobby.nextMission;
  const current = lobby.settings;
  const profile = profileOf(firstSlot);
  const roomMode = el("room-mode");
  const proposedMode = roomMode?.value ?? current.mode;
  const roster = lobby.members.map((member) => '<div class="room-member"><span>' + esc(member.name) + (member.id === lobby.host ? " \xB7 Host" : "") + (member.id === network.id ? " \xB7 You" : "") + "</span><b>" + (member.connected ? member.ready ? "Ready" : lobby.phase === "match" ? "Playing" : "In lobby" : "Reconnecting") + "</b></div>").join("");
  menu("Private room", '<div class="dialog-row"><span class="room-code">' + esc(lobby.code) + "</span>" + button("copy-link", icon("copy") + " Copy invite") + "</div>" + (network.note ? '<p class="dialog-copy">' + esc(network.note) + "</p>" : "") + (lobby.nextMission ? '<p class="dialog-copy">' + esc(nextMissionMessage(lobby.nextMission)) + "</p>" : "") + '<div class="room-members">' + roster + '</div><p class="dialog-copy">' + esc(current.mode === "arena" ? "Arena \xB7 " + (REGIONS.find((region) => region.id === current.arena)?.name ?? current.arena) : current.mode === "expedition" ? "Weekly expedition" : missionFor(current.missionId).name) + (lobby.resume ? " \xB7 Saved checkpoint" : "") + (network.ping ? " \xB7 " + network.ping + " ms" : "") + "</p>" + (inLobby && host && !lobby.resume ? '<div class="dialog-row">' + field("Mode", options("room-mode", [
    ["adventure", "Adventure"],
    ["arena", "Arena"],
    ["expedition", "Weekly expedition"],
    ["challenge", "Score challenge"]
  ], proposedMode)) + (proposedMode !== "arena" && proposedMode !== "expedition" ? field("Mission", options(
    "room-mission",
    CAMPAIGN.filter((mission) => proposedMode !== "challenge" || profile.cleared.includes(mission.id)).map((mission) => [mission.id, mission.name]),
    current.missionId
  )) : "") + button("apply-room", "Apply", "secondary", proposedMode === "challenge" && profile.cleared.length === 0) + "</div>" + (proposedMode === "arena" ? '<div class="dialog-grid">' + arenaFields(current, lobby.seats) + "</div>" : "") + '<hr class="divider">' : "") + '<div class="dialog-row">' + (inLobby ? button("room-loadout", "Loadout") + button("room-ready", mine?.ready ? "Unready" : "Ready", "secondary") + (host ? button("room-start", lobby.resume ? "Resume checkpoint" : "Start match", "primary", !lobby.members.filter((member) => member.connected).every((member) => member.ready)) : "") : host && (lobby.phase === "result" || lobby.nextMission) ? button("room-return", "Return to lobby", "primary") : "") + button("room-leave", "Leave room") + "</div>");
  listen("copy-link", () => {
    if (navigator.clipboard) void navigator.clipboard.writeText(location.href).then(() => notice("Invite link copied.")).catch(() => notice("Copy the link from your address bar."));
    else notice("Copy the link from your address bar.");
  });
  el("room-mode")?.addEventListener("change", paintOnline);
  listen("apply-room", () => {
    const mode = value("room-mode");
    const missionId = el("room-mission") ? value("room-mission") : current.missionId;
    const next = mode === "arena" && el("set-arena") ? readArena(current) : { ...current, mode, missionId };
    if (mode === "expedition") Object.assign(next, expeditionFor(Date.now()));
    else if (mode !== "arena") Object.assign(next, campaignEntry(next.missionId));
    send({ type: "setup", settings: next, seats: el("set-total") ? Number(value("set-total")) : arenaTotal });
  });
  listen("room-loadout", () => {
    loadoutSlot = 0;
    showMenu("loadout");
  });
  listen("room-ready", () => send({ type: "ready", ready: !mine?.ready }));
  listen("room-start", () => send({ type: "start" }));
  listen("room-return", () => send({ type: "lobby" }));
  listen("room-leave", leaveRoom);
}
for (const tab of document.querySelectorAll("[data-mode]")) tab.onclick = () => updateMode(tab.dataset.mode);
for (const tab of document.querySelectorAll("[data-count]")) tab.onclick = () => {
  party = Number(tab.dataset.count);
  resetPreview();
};
listen("brand", () => updateMode("adventure"));
listen("online-button", () => showMenu("online"));
listen("online-party", () => showMenu("online"));
listen("map-button", () => showMenu(network.lobby && settings.mode === "arena" ? "online" : settings.mode === "arena" ? "arena" : "map"));
listen("journal-button", () => showMenu("journal"));
listen("dialog-close", () => dialog.close());
listen("pause-button", togglePause);
el("fullscreen").hidden = !document.fullscreenEnabled;
listen("fullscreen", toggleFullscreen);
listen("sound-button", () => {
  const on = audio.toggle();
  el("sound-button").setAttribute("aria-pressed", String(on));
  el("sound-button").innerHTML = icon(on ? "sound" : "mute");
});
startButton.onclick = () => {
  if (network.lobby) return showMenu("online");
  if (pendingResult || local && state.status === "between") return;
  if (local && state.status === "playing") return togglePause();
  if (local && state.status === "failed") return beginLocal(saved ?? void 0);
  if (local && state.status === "cleared" && settings.mode !== "arena") return resetPreview();
  beginLocal();
};
dialog.addEventListener("close", () => {
  dialogKind = null;
  rebind = null;
  clearInputs();
  if (active() && !coarsePointer.matches) el("board-frame").focus({ preventScroll: true });
});
window.addEventListener("blur", clearInputs);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearInputs();
});
window.addEventListener("online", () => {
  if (!pendingResult) void syncAll();
});
window.addEventListener("keydown", (event) => {
  if (rebind) {
    event.preventDefault();
    if (event.code === "Escape") {
      rebind = null;
      paintMenu();
      return;
    }
    if (/^(F\d+|Meta|Control|Alt|Tab|Escape)/.test(event.code)) return notice("Choose a letter, arrow, or another ordinary key.");
    if (bindings.some((set2, p) => entries(set2).some(([name, key]) => key === event.code && (p !== rebind.player || name !== rebind.action)))) return notice("That key is already assigned.");
    bindings[rebind.player][rebind.action] = event.code;
    rebind = null;
    void saveControls(bindings);
    paintMenu();
    refresh(true);
    return;
  }
  if (dialog.open || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
  if (event.code === "KeyF" && !bindings.some((set2) => Object.values(set2).includes("KeyF"))) {
    event.preventDefault();
    toggleFullscreen();
    return;
  }
  if (event.code === "Escape" && !document.fullscreenElement) {
    togglePause();
    return;
  }
  if (!acceptGameInput()) return;
  const matching = bindings.findIndex((set2) => Object.values(set2).includes(event.code));
  if (matching === -1 || matching === 1 && (party === 1 || playingOnline())) return;
  event.preventDefault();
  if (!keys.has(event.code)) {
    const set2 = bindings[matching];
    if (event.code === set2.bomb) fired[matching] = true;
    else tapped[matching] = directions.find((direction) => set2[direction] === event.code);
    keys.add(event.code);
    onlineInputChanged();
  }
});
window.addEventListener("keyup", (event) => {
  if (keys.delete(event.code)) onlineInputChanged();
});
function inputFor(index2, any = true) {
  if (document.hidden || dialog.open || !any) return {};
  const set2 = bindings[index2];
  const pressed = Array.from(keys).reverse();
  const held = pressed.map((key) => directions.find((test) => set2[test] === key));
  const touchHeld = index2 === 0 ? touch.held() : [];
  const [direction, alternate] = /* @__PURE__ */ new Set([...touchHeld, ...held.filter((key) => key !== void 0)]);
  const turn = tapped[index2];
  const bomb = fired[index2];
  tapped[index2] = void 0;
  fired[index2] = false;
  return { direction, alternate, turn, bomb };
}
function playEvents() {
  let knockoutTick;
  for (const event of state.events) if (event.id > soundEvent) {
    soundEvent = event.id;
    if (event.kind === "knockout") {
      if (knockoutTick === event.tick) continue;
      knockoutTick = event.tick;
    }
    audio.play(event.kind, knockoutTick !== void 0 && knockoutTick === event.tick ? 0.58 : 0);
  }
}
function stepLocal() {
  if (!local || paused || dialog.open) return;
  const stage = state.stage;
  const status = state.status;
  const inputs = { p1: inputFor(0), p2: inputFor(1, party === 2) };
  tickGame(state, inputs);
  if (state.stage !== stage) recordCheckpoint();
  if (state.status === "cleared" && status !== "cleared") void recordResult();
  playEvents();
}
function stepNetwork(now, edge2 = false) {
  if (!edge2 && network.intent && !network.ws && network.expires) {
    if (Date.now() > network.expires) {
      network.intent = false;
      network.note = "The room could not be reached. Rejoin with the invite link.";
      refresh(true);
    } else if (Date.now() >= network.retryAt && navigator.onLine) void connect(network.code, network.name, true);
  }
  if (!playingOnline() || !inProgress() || !network.frames.length || network.ws?.readyState !== WebSocket.OPEN) return;
  if (edge2) {
    if (now - network.lastEdge < inputEdgeInterval) return;
    network.lastEdge = now;
    network.lastInput = now;
  } else {
    const sinceInput = now - network.lastInput;
    if (sinceInput < quantum) return;
    network.lastInput = now - sinceInput % quantum;
  }
  const input = inputFor(0);
  send({ type: "input", seq: ++network.seq, ...input });
  const player = state.players.find((value2) => value2.id === network.id);
  const prediction = network.predicted;
  if (!player?.hp || now - network.received >= 700) return;
  const estimate = state.tick + Math.min(4, (now - network.received) / quantum);
  const tick = prediction ? predictionTick(prediction, now) : estimate;
  if (prediction && !prediction.confirmed && tick >= prediction.move.moveAt) return;
  const base = {
    ...player,
    ...prediction?.move,
    bufferedTurn: network.steering ? network.steering.bufferedTurn : player.bufferedTurn
  };
  const { move, bufferedTurn } = steerPlayer(state, base, input, tick);
  if (bufferedTurn !== base.bufferedTurn) network.steering = { seq: network.seq, bufferedTurn };
  if (move) {
    network.predicted = {
      move,
      started: now,
      seq: network.seq,
      expectedTick: state.tick + 2,
      confirmed: false
    };
  }
}
window.setInterval(() => {
  if (network.lobby) send({ type: "ping", time: performance.now() });
}, 3e3);
var debug = window;
var manual = Boolean(debug.__vt_pending);
var time = performance.now();
var lastDrawnState;
function cueTick(now = performance.now()) {
  let tick = state.tick;
  if (local) {
    const elapsed = finishedAt === void 0 ? accumulator : (manual ? time : now) - finishedAt;
    tick += Math.max(0, elapsed) / quantum;
  } else if (network.frames.length) {
    const elapsed = Math.max(0, now - network.received) / quantum;
    tick += inProgress() ? Math.min(4, elapsed) : elapsed;
  }
  return tick;
}
function visibleCues(tick = cueTick()) {
  return (state.cues ?? []).flatMap((cue) => {
    const age = (tick - cue.tick) / VISUAL_CUE_TICKS[cue.kind];
    return age >= 0 && age < 1 ? [{ ...cue, age }] : [];
  });
}
function advanceLocal(ms, now) {
  if (!local || paused || dialog.open || !inProgress()) return;
  accumulator += ms;
  while (accumulator + 1e-3 >= quantum && inProgress()) {
    accumulator -= quantum;
    stepLocal();
  }
  if (!inProgress()) {
    finishedAt = now - Math.max(0, accumulator);
    accumulator = 0;
  }
  accumulator = Math.max(0, accumulator);
}
function draw(now) {
  lastDrawnState = state;
  playerVisuals = /* @__PURE__ */ new Map();
  let visualTick = state.tick;
  const onlineFrames = network.frames;
  if (network.lobby?.phase === "match" && onlineFrames.length) {
    const estimate = state.tick + Math.min(4, Math.max(0, (now - network.received) / quantum));
    visualTick = estimate;
    network.renderTick = Math.max(network.renderTick, estimate - remoteBufferTicks);
    const sampleTick = network.renderTick;
    const upper = onlineFrames.findIndex((frame) => frame.tick > sampleTick);
    const after = onlineFrames[upper];
    const before = onlineFrames[upper === -1 ? onlineFrames.length - 1 : Math.max(0, upper - 1)];
    for (const player of state.players) {
      const newer = after?.players.find((value2) => value2.id === player.id);
      const sample = newer?.step && newer.step.started <= sampleTick ? newer : before.players.find((value2) => value2.id === player.id) ?? player;
      let position = playerPosition(sample, sampleTick);
      if (player.id === network.id) {
        const prediction = network.predicted;
        position = prediction ? playerPosition(prediction.move, predictionTick(prediction, now)) : playerPosition(player, estimate);
        if (network.correction) {
          const amount = Math.max(0, 1 - (now - network.correction.started) / correctionMs);
          const adjusted = { x: position.x + network.correction.offset.x * amount, y: position.y + network.correction.offset.y * amount };
          const cell = { x: Math.round(adjusted.x), y: Math.round(adjusted.y) };
          if (amount === 0 || !passable(state, cell)) {
            network.correction = void 0;
          } else position = adjusted;
        }
      }
      playerVisuals.set(player.id, position);
    }
  } else {
    visualTick = state.tick + (inProgress() ? accumulator / quantum : 1);
    for (const player of state.players) playerVisuals.set(player.id, playerPosition(player, visualTick));
  }
  const effectsAt = cueTick(now);
  render(state, manual ? time : now, !active(), controlled(), playerVisuals, visualTick, effectsAt, visibleCues(effectsAt));
}
debug.advanceTime = (ms) => {
  manual = true;
  const elapsed = Math.max(0, Math.min(12e4, ms));
  time += elapsed;
  advanceLocal(elapsed, time);
  refresh();
  draw(performance.now());
};
debug.render_game_to_text = () => JSON.stringify({
  coordinates: "Tile grid, top-left origin; x right, y down",
  mode: state.settings.mode,
  mission: state.settings.missionId,
  seed: state.settings.seed,
  active: active(),
  online: Boolean(network.lobby),
  phase: network.lobby?.phase,
  room: network.lobby?.code,
  you: controlled(),
  paused,
  status: state.status,
  tick: state.tick,
  chamber: state.stage + 1,
  chambers: state.stages,
  round: state.round,
  wins: state.wins,
  winner: state.winner,
  score: state.score,
  timeLeft: state.limit - state.tick,
  tiles: state.tiles,
  players: state.players,
  playerVisuals: Object.fromEntries(playerVisuals),
  bombs: state.bombs,
  flames: state.flames,
  items: state.items,
  enemies: state.enemies.filter((item) => item.hp),
  targets: state.targets,
  exit: { ...state.exit, open: exitOpen(state) },
  discoveries: state.discoveries,
  visualCues: visibleCues(),
  profiles: slots.map((slot) => ({ ...profileOf(slot), pending: slot.pending.length }))
});
function display(now) {
  if (!manual) {
    advanceLocal(Math.max(0, Math.min(115, now - time)), now);
    time = now;
  }
  const frameTime = performance.now();
  stepNetwork(frameTime);
  refresh();
  if (!dialog.open || active() || state !== lastDrawnState) draw(performance.now());
  requestAnimationFrame(display);
}
refresh(true);
requestAnimationFrame(display);
if (navigator.onLine) void syncAll();
if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => {
});
var invite = new URL(location.href).searchParams.get("room");
if (invite) {
  showMenu("online");
  if (invite === sessionStorage.getItem("burrow-room")) void syncProfile(firstSlot).then(() => connect(invite, firstSlot.name));
}
