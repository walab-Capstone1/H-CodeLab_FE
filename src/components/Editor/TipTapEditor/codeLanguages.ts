import hljs from "highlight.js";
import "highlight.js/styles/vs2015.css";

export interface CodeLanguageOption {
	value: string;
	label: string;
}

export const CODE_LANGUAGES: CodeLanguageOption[] = [
	{ value: "", label: "자동 감지" },
	{ value: "c", label: "C" },
	{ value: "cpp", label: "C++" },
	{ value: "python", label: "Python" },
	{ value: "java", label: "Java" },
	{ value: "javascript", label: "JavaScript" },
	{ value: "typescript", label: "TypeScript" },
	{ value: "html", label: "HTML / XML" },
	{ value: "css", label: "CSS" },
	{ value: "sql", label: "SQL" },
	{ value: "bash", label: "Bash / Shell" },
	{ value: "json", label: "JSON" },
	{ value: "plaintext", label: "일반 텍스트" },
];

export const AUTO_DETECT_LANGUAGES = [
	"c",
	"cpp",
	"python",
	"java",
	"javascript",
	"typescript",
	"xml",
	"css",
	"sql",
	"bash",
	"json",
];

const LANGUAGE_ALIASES: Record<string, string> = {
	"c++": "cpp",
	cxx: "cpp",
	cc: "cpp",
	py: "python",
	js: "javascript",
	jsx: "javascript",
	ts: "typescript",
	tsx: "typescript",
	sh: "bash",
	shell: "bash",
	zsh: "bash",
	html: "xml",
	htm: "xml",
	text: "plaintext",
	txt: "plaintext",
	plain: "plaintext",
};

const DISPLAY_LABELS: Record<string, string> = {
	c: "C",
	cpp: "C++",
	python: "Python",
	java: "Java",
	javascript: "JavaScript",
	typescript: "TypeScript",
	xml: "HTML",
	html: "HTML",
	css: "CSS",
	sql: "SQL",
	bash: "Bash",
	json: "JSON",
	plaintext: "Text",
};

export function normalizeCodeLanguage(lang?: string | null): string {
	if (!lang) return "";
	const cleaned = lang
		.trim()
		.toLowerCase()
		.replace(/^language-/, "");
	if (!cleaned || cleaned === "auto") return "";
	return LANGUAGE_ALIASES[cleaned] ?? cleaned;
}

export function getLanguageDisplayLabel(lang?: string | null): string {
	if (!lang) return "CODE";
	const normalized = normalizeCodeLanguage(lang);
	if (!normalized) return "CODE";
	return DISPLAY_LABELS[normalized] ?? normalized.toUpperCase();
}

export interface HighlightResult {
	html: string;
	language: string;
}

export function highlightCodeToHtml(
	code: string,
	rawLanguage?: string | null,
): HighlightResult {
	const normalized = normalizeCodeLanguage(rawLanguage);

	if (normalized === "plaintext") {
		return {
			html: escapeHtmlText(code),
			language: "plaintext",
		};
	}

	if (normalized && hljs.getLanguage(normalized)) {
		try {
			const res = hljs.highlight(code, {
				language: normalized,
				ignoreIllegals: true,
			});
			return {
				html: res.value,
				language: normalized,
			};
		} catch {
			// fall through to auto-detect
		}
	}

	if (!code.trim()) {
		return { html: escapeHtmlText(code), language: normalized };
	}

	try {
		const res = hljs.highlightAuto(code, AUTO_DETECT_LANGUAGES);
		return {
			html: res.value,
			language: res.language ?? "",
		};
	} catch {
		return {
			html: escapeHtmlText(code),
			language: normalized,
		};
	}
}

function escapeHtmlText(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}
