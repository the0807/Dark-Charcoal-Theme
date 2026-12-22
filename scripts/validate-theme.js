// 테마 검증: JSON 유효성, 중복 정의, 색상 형식, 글자 대비(WCAG), 태그와 버전 일치, Orca 파일 최신 여부
// 사용법: node scripts/validate-theme.js [vX.Y.Z]
const fs = require("fs");
const path = require("path");
const { generate, stripComments } = require("./build-orca-theme");

const root = path.join(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const errors = [];

const tag = process.argv[2];
if (tag && tag !== `v${pkg.version}`) {
	errors.push(`태그 ${tag}와 package.json 버전 ${pkg.version}이 다릅니다`);
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const alpha = (hex) => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1);
const blend = (top, bottom) =>
	channels(top).map((c, i) => c * alpha(top) + channels(bottom)[i] * (1 - alpha(top)));
const luminance = (rgb) => {
	const [r, g, b] = rgb.map((c) => {
		c /= 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (fg, bg) => {
	const a = luminance(blend(fg, bg));
	const b = luminance(channels(bg));
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

for (const { path: themePath } of pkg.contributes.themes) {
	const text = stripComments(fs.readFileSync(path.join(root, themePath), "utf8"));
	const theme = JSON.parse(text);
	const { colors, tokenColors } = theme;

	// JSON.parse는 중복 키를 조용히 덮어쓰므로 원문에서 확인
	const keys = [...text.matchAll(/"([A-Za-z]+(?:\.[A-Za-z0-9]+)*)"\s*:\s*"#/g)]
		.map((m) => m[1]).filter((k) => k.includes("."));
	keys.filter((k, i) => keys.indexOf(k) !== i).forEach((k) => errors.push(`중복 색상 키: ${k}`));

	const scopes = tokenColors.flatMap((t) => t.scope);
	scopes.filter((s, i) => scopes.indexOf(s) !== i).forEach((s) => errors.push(`중복 스코프: ${s}`));

	const all = [
		...Object.entries(colors),
		...tokenColors.filter((t) => t.settings.foreground).map((t) => [[].concat(t.scope)[0], t.settings.foreground]),
		...Object.entries(theme.semanticTokenColors),
	];
	const bad = all.filter(([, v]) => !/^#([0-9A-F]{6}|[0-9A-F]{8})$/i.test(v));
	bad.forEach(([k, v]) => errors.push(`잘못된 색상 형식: ${k} = ${v}`));
	if (bad.length) continue;

	const check = (name, fg, bg, min = 4.5) => {
		if (!fg || !bg) return errors.push(`대비 검사에 필요한 색이 없습니다: ${name}`);
		const ratio = contrast(fg, bg);
		if (ratio < min) errors.push(`대비 부족: ${name} ${ratio.toFixed(2)} < ${min}`);
	};
	const bg = colors["editor.background"];

	all.slice(Object.keys(colors).length).forEach(([k, v]) => check(k, v, bg));
	// ansiBlack은 배경용으로 쓰이는 색이라 제외
	Object.keys(colors)
		.filter((k) => k.startsWith("terminal.ansi") && k !== "terminal.ansiBlack")
		.forEach((k) => check(k, colors[k], colors["terminal.background"]));

	for (const [fg, back] of [
		["editor.foreground", "editor.selectionBackground"],
		["editor.foreground", "editor.findMatchBackground"],
		["editorLineNumber.foreground", "editor.background"],
		["terminal.foreground", "terminal.selectionBackground"],
		["tab.inactiveForeground", "tab.inactiveBackground"],
		["activityBar.inactiveForeground", "activityBar.background"],
		["menu.foreground", "menu.background"],
		["menu.selectionForeground", "menu.selectionBackground"],
		["button.foreground", "button.background"],
		["input.placeholderForeground", "input.background"],
		["list.activeSelectionForeground", "list.activeSelectionBackground"],
		["statusBarItem.errorForeground", "statusBarItem.errorBackground"],
		["statusBarItem.warningForeground", "statusBarItem.warningBackground"],
		["chat.slashCommandForeground", "chat.slashCommandBackground"],
	]) {
		check(`${fg} / ${back}`, colors[fg], colors[back]);
	}
	console.log(`${theme.name}: UI 색상 ${Object.keys(colors).length}개, 구문 규칙 ${tokenColors.length}개`);
}

for (const [file, text] of Object.entries(generate())) {
	const target = path.join(root, file);
	if (!fs.existsSync(target) || fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n") !== text) {
		errors.push(`${file}이 최신이 아닙니다. npm run build:orca를 실행하세요`);
	}
}

if (errors.length) {
	errors.forEach((e) => console.error(`✗ ${e}`));
	process.exit(1);
}
console.log("✓ 검증 통과");
