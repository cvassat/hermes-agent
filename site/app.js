const platforms = [
  { name: "Telegram", voice: true, images: true, files: true, threads: true, reactions: false, typing: true, streaming: true },
  { name: "Discord", voice: true, images: true, files: true, threads: true, reactions: true, typing: true, streaming: true },
  { name: "Slack", voice: true, images: true, files: true, threads: true, reactions: true, typing: true, streaming: true },
  { name: "Google Chat", voice: false, images: true, files: true, threads: true, reactions: false, typing: true, streaming: false },
  { name: "WhatsApp", voice: false, images: true, files: true, threads: false, reactions: false, typing: true, streaming: true },
  { name: "WhatsApp Cloud API", voice: true, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
  { name: "Signal", voice: false, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
  { name: "SMS", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false },
  { name: "Email", voice: false, images: true, files: true, threads: true, reactions: false, typing: false, streaming: false },
  { name: "Home Assistant", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false, note: "plugin" },
  { name: "Mattermost", voice: true, images: true, files: true, threads: true, reactions: false, typing: true, streaming: true },
  { name: "Matrix", voice: true, images: true, files: true, threads: true, reactions: true, typing: true, streaming: true },
  { name: "DingTalk", voice: false, images: true, files: true, threads: false, reactions: true, typing: false, streaming: true, labs: true },
  { name: "Feishu / Lark", voice: true, images: true, files: true, threads: true, reactions: true, typing: true, streaming: true },
  { name: "WeCom", voice: true, images: true, files: true, threads: false, reactions: false, typing: false, streaming: false, labs: true },
  { name: "WeCom Callback", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false, labs: true },
  { name: "Weixin", voice: true, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
  { name: "BlueBubbles", voice: false, images: true, files: true, threads: false, reactions: true, typing: true, streaming: false },
  { name: "Photon", voice: true, images: true, files: true, threads: false, reactions: true, typing: true, streaming: true, note: "iMessage" },
  { name: "QQ", voice: true, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
  { name: "Yuanbao", voice: true, images: true, files: true, threads: false, reactions: false, typing: true, streaming: true, labs: true },
  { name: "Microsoft Teams", voice: false, images: true, files: false, threads: true, reactions: false, typing: true, streaming: false },
  { name: "LINE", voice: false, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
  { name: "ntfy", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false },
  { name: "Raft", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false },
  { name: "IRC", voice: false, images: false, files: false, threads: false, reactions: false, typing: false, streaming: false },
  { name: "Buzz", voice: false, images: true, files: false, threads: true, reactions: false, typing: false, streaming: false },
  { name: "SimpleX", voice: true, images: true, files: true, threads: false, reactions: false, typing: true, streaming: false },
];

const columns = ["voice", "images", "files", "threads", "reactions", "typing", "streaming"];

const commands = [
  { action: "Start chatting", cli: "hermes", msg: "hermes gateway setup, then hermes gateway start" },
  { action: "Start a fresh conversation", cli: "/new or /reset", msg: "/new or /reset" },
  { action: "Change model", cli: "/model [provider:model]", msg: "/model [provider:model]" },
  { action: "Set a personality", cli: "/personality [name]", msg: "/personality [name]" },
  { action: "Retry or undo the last turn", cli: "/retry, /undo", msg: "/retry, /undo" },
  { action: "Compress context or check usage", cli: "/compress, /usage, /insights [--days N]", msg: "/compress, /usage, /insights [days]" },
  { action: "Browse skills", cli: "/skills or /<skill-name>", msg: "/<skill-name>" },
  { action: "Interrupt the current work", cli: "Ctrl+C, or send a new message", msg: "/stop, or send a new message" },
  { action: "Platform status", cli: "/platforms", msg: "/status, /sethome" },
];

const capButtons = Array.from(document.querySelectorAll(".chip"));
const platformQuery = document.getElementById("platform-query");
const platformBody = document.getElementById("platform-body");
const platformCount = document.getElementById("platform-count");
const platformEmpty = document.getElementById("platform-empty");
const commandQuery = document.getElementById("command-query");
const commandBody = document.getElementById("command-body");
const commandEmpty = document.getElementById("command-empty");
const copyStatus = document.getElementById("copy-status");

let activeCap = "all";

function mark(on) {
  const span = document.createElement("span");
  span.className = on ? "yes" : "no";
  span.textContent = on ? "Yes" : "No";
  return span;
}

function renderPlatforms() {
  const query = platformQuery.value.trim().toLowerCase();
  const shown = platforms.filter((platform) => {
    const name = platform.name.toLowerCase();
    if (query && !name.includes(query)) return false;
    if (activeCap === "all") return true;
    if (activeCap === "labs") return Boolean(platform.labs);
    return Boolean(platform[activeCap]);
  });

  platformBody.replaceChildren();
  shown.forEach((platform) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("th");
    nameCell.scope = "row";
    nameCell.className = "name";
    nameCell.textContent = platform.name;
    if (platform.note) {
      const note = document.createElement("span");
      note.className = "labs";
      note.textContent = platform.note;
      nameCell.appendChild(note);
    }
    if (platform.labs) {
      const labs = document.createElement("span");
      labs.className = "labs";
      labs.textContent = "Labs";
      nameCell.appendChild(labs);
    }
    row.appendChild(nameCell);
    columns.forEach((column) => {
      const cell = document.createElement("td");
      cell.appendChild(mark(platform[column]));
      row.appendChild(cell);
    });
    platformBody.appendChild(row);
  });

  platformCount.textContent = shown.length + " of " + platforms.length + " platforms";
  platformEmpty.hidden = shown.length > 0;
}

function renderCommands() {
  const query = commandQuery.value.trim().toLowerCase();
  const shown = commands.filter((command) => {
    if (!query) return true;
    return (command.action + " " + command.cli + " " + command.msg).toLowerCase().includes(query);
  });
  commandBody.replaceChildren();
  shown.forEach((command) => {
    const row = document.createElement("tr");
    ["action", "cli", "msg"].forEach((key, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) cell.scope = "row";
      cell.textContent = command[key];
      row.appendChild(cell);
    });
    commandBody.appendChild(row);
  });
  commandEmpty.hidden = shown.length > 0;
}

capButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCap = button.dataset.cap;
    capButtons.forEach((other) => {
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    });
    renderPlatforms();
  });
});

platformQuery.addEventListener("input", renderPlatforms);
commandQuery.addEventListener("input", renderCommands);

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(tab);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectTab(tabs[(index + 1) % tabs.length]);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectTab(tabs[(index - 1 + tabs.length) % tabs.length]);
    }
  });
});

function selectTab(tab) {
  tabs.forEach((other) => {
    const selected = other === tab;
    other.setAttribute("aria-selected", selected ? "true" : "false");
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
  });
  tab.focus();
}

document.querySelectorAll(".copy").forEach((button) => {
  button.addEventListener("click", async () => {
    const text = button.dataset.copy.replaceAll("&#10;", "\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    button.dataset.state = "copied";
    button.textContent = "Copied";
    copyStatus.textContent = "Copied install command";
    copyStatus.classList.add("show");
    window.setTimeout(() => {
      button.dataset.state = "";
      button.textContent = "Copy";
      copyStatus.classList.remove("show");
    }, 1600);
  });
});

renderPlatforms();
renderCommands();
