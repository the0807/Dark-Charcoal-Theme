// VS Code 테마에서 Orca 플러그인 파일을 생성
// 사용법: node scripts/build-orca-theme.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

// 문자열은 그대로 두고 주석만 제거
const stripComments = (s) =>
	s.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m) => (m[0] === '"' ? m : ""));

// Orca 색 항목 -> VS Code 색상 키
const APP_TOKENS = {
	"--background": "editor.background",
	"--foreground": "editor.foreground",
	"--editor-surface": "editor.background",
	"--card": "editor.background",
	"--popover": "quickInput.background",
	"--popover-foreground": "foreground",
	"--primary": "button.background",
	"--primary-foreground": "button.foreground",
	"--secondary": "button.secondaryBackground",
	"--secondary-foreground": "button.secondaryForeground",
	"--muted": "editorWidget.background",
	"--muted-foreground": "descriptionForeground",
	"--accent": "list.inactiveSelectionBackground",
	"--accent-foreground": "list.inactiveSelectionForeground",
	"--border": "sideBar.border",
	"--floating-border": "input.border",
	"--input": "input.border",
	"--ring": "focusBorder",
	"--sidebar": "sideBar.background",
	"--sidebar-foreground": "sideBar.foreground",
	"--worktree-sidebar-active": "list.inactiveSelectionBackground",
	"--worktree-sidebar-active-border": "list.inactiveSelectionBackground",
	"--worktree-sidebar-section-divider": "sideBar.border",
	"--split-divider": "editorGroup.border",
	"--split-divider-hover": "focusBorder",
	"--chart-1": "charts.blue",
	"--chart-2": "charts.green",
	"--chart-3": "charts.yellow",
	"--chart-4": "charts.purple",
	"--chart-5": "charts.orange",
	"--git-decoration-copied": "gitDecoration.renamedResourceForeground",
	"--text-link": "textLink.foreground",
	"--diff-added": "gitDecoration.addedResourceForeground",
	"--diff-added-background": "diffEditor.insertedLineBackground",
	"--diff-added-emphasis": "diffEditor.insertedTextBackground",
	"--diff-added-gutter": "diffEditor.insertedTextBackground",
	"--diff-removed": "gitDecoration.deletedResourceForeground",
	"--diff-removed-background": "diffEditor.removedLineBackground",
	"--diff-removed-emphasis": "diffEditor.removedTextBackground",
	"--diff-removed-gutter": "diffEditor.removedTextBackground",
	"--git-decoration-added": "gitDecoration.addedResourceForeground",
	"--git-decoration-modified": "gitDecoration.modifiedResourceForeground",
	"--git-decoration-deleted": "gitDecoration.deletedResourceForeground",
	"--git-decoration-renamed": "gitDecoration.renamedResourceForeground",
	"--git-decoration-untracked": "gitDecoration.untrackedResourceForeground",
	"--git-decoration-ignored": "gitDecoration.ignoredResourceForeground",
};

// Orca 에디터가 파이썬, YAML 등에 쓰는 자체 토큰 이름 -> 색을 가져올 스코프
const EDITOR_TOKENS = {
	constant: "constant.language",
	"variable.predefined.python": "variable.language", // self
	"type.yaml": "entity.name.tag.yaml", // 키
	"keyword.yaml": "constant.language", // true, null
};

const ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// other를 ratio만큼 섞었을 때 result가 되는 색
const unmix = (result, other, ratio) => {
	const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
	const rgb = [1, 3, 5].map((i) => {
		const c = Math.round((channel(result, i) - channel(other, i) * ratio) / (1 - ratio));
		return Math.min(255, Math.max(0, c)).toString(16).padStart(2, "0");
	});
	return `#${rgb.join("")}`.toUpperCase();
};

// Orca가 다크 모드 채팅 배경에 섞는 글자색 비율 (Orca main.css의 --chat-canvas-mix)
const CHAT_CANVAS_MIX = 0.05;

// Orca는 공백이 있는 스코프를 읽지 않으므로 "source.css variable"은 "variable.css"로 바꾸고 나머지는 제외
const convertScope = (scope) => {
	if (!scope.includes(" ")) return scope;
	const match = scope.match(/^source\.(?:\w+\.)*(\w+) ([\w.-]+)$/);
	return match && `${match[2]}.${match[1]}`;
};

function generate() {
	const pkg = readJson("package.json");
	const source = fs.readFileSync(path.join(root, pkg.contributes.themes[0].path), "utf8");
	const { colors, tokenColors } = JSON.parse(stripComments(source));
	const color = (key) => {
		if (!colors[key]) throw new Error(`테마에 없는 색상 키: ${key}`);
		return colors[key];
	};

	const scopeColor = (scope) => {
		const rule = tokenColors.find((t) => [].concat(t.scope).includes(scope));
		if (!rule) throw new Error(`테마에 없는 스코프: ${scope}`);
		return rule.settings.foreground;
	};

	const tokens = Object.fromEntries(Object.entries(APP_TOKENS).map(([k, v]) => [k, color(v)]));
	// 채팅 배경이 에디터 배경과 같아지도록 기본 배경을 낮춤
	tokens["--background"] = unmix(color("editor.background"), color("editor.foreground"), CHAT_CANVAS_MIX);
	// 불투명한 선택 색은 검색 결과를 가리므로 같은 색으로 보이는 60% 반투명 색을 사용
	tokens["--editor-selection"] = `${unmix(color("editor.selectionBackground"), color("editor.background"), 0.4)}99`;

	const terminal = {
		foreground: color("terminal.foreground"),
		background: color("terminal.background"),
		cursor: color("terminalCursor.foreground"),
		cursorAccent: color("terminalCursor.background"),
		selectionBackground: color("terminal.selectionBackground"),
	};
	for (const name of ANSI) terminal[name] = color(`terminal.ansi${cap(name)}`);
	for (const name of ANSI) terminal[`bright${cap(name)}`] = color(`terminal.ansiBright${cap(name)}`);

	const files = {
		"orca-plugin.json": {
			manifestVersion: 2,
			id: pkg.name,
			name: pkg.displayName,
			version: pkg.version,
			execution: "data",
			description: pkg.description,
			author: { name: pkg.publisher, url: pkg.author.url },
			license: pkg.license,
			icon: pkg.icon,
			repository: pkg.repository.url,
			engines: { orca: ">=1.4.246" },
			contributes: {
				themes: [{ id: "dark-charcoal", title: "Dark Charcoal", path: "orca/theme.json" }],
				terminalThemes: [{ id: "dark-charcoal", title: "Dark Charcoal", path: "orca/terminal.json" }],
			},
			capabilities: [],
			cover: { path: "orca/images/cover.png", alt: "Dark Charcoal Theme logo and name above a chat in Orca" },
			screenshots: [
				{ path: "orca/images/chat.png", alt: "A chat in Orca with the Dark Charcoal theme", caption: "Chat" },
				{ path: "orca/images/editor.png", alt: "TypeScript code in Orca with the Dark Charcoal theme", caption: "Editor" },
				{ path: "orca/images/diff.png", alt: "A diff in Orca with the Dark Charcoal theme", caption: "Diff" },
				{ path: "orca/images/terminal.png", alt: "The Orca terminal with the Dark Charcoal theme", caption: "Terminal" },
				{ path: "orca/images/python.png", alt: "Python code in Orca with the Dark Charcoal theme", caption: "Python" },
			],
		},
		"orca/theme.json": {
			schemaVersion: 1,
			base: "dark",
			tokens,
			tokenColors: [
				...tokenColors.map(({ scope, settings }) => ({
					scope: [].concat(scope).map(convertScope).filter(Boolean),
					settings,
				})),
				...Object.entries(EDITOR_TOKENS).map(([scope, from]) => ({
					scope,
					settings: { foreground: scopeColor(from) },
				})),
			],
		},
		"orca/terminal.json": { schemaVersion: 1, mode: "dark", terminal },
	};
	return Object.fromEntries(
		Object.entries(files).map(([file, data]) => [file, `${JSON.stringify(data, null, 2)}\n`]),
	);
}

module.exports = { generate, stripComments };

if (require.main === module) {
	fs.mkdirSync(path.join(root, "orca"), { recursive: true });
	for (const [file, text] of Object.entries(generate())) {
		fs.writeFileSync(path.join(root, file), text);
		console.log(`${file} (${Buffer.byteLength(text)}바이트)`);
	}
}
