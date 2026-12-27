import { sanitizeRichHtml, stripHtmlToText } from "./htmlUtils";
import {
	getLanguageDisplayLabel,
	highlightCodeToHtml,
} from "../components/Editor/TipTapEditor/codeLanguages";

describe("htmlUtils", () => {
	test("preserves notice HTML with <br> and safe <a> links", () => {
		const noticeHtml =
			'안녕하세요, 코딩스튜디오 TA입니다.<br>링크 : <a target="_blank" rel="noopener noreferrer nofollow" href="https://github.com/example/repo">https://github.com/example/repo</a>';
		const sanitized = sanitizeRichHtml(noticeHtml);

		expect(sanitized).toContain("<br>");
		expect(sanitized).toContain('href="https://github.com/example/repo"');
		expect(sanitized).toContain('target="_blank"');
		expect(sanitized).toContain('rel="noopener noreferrer"');
	});

	test("removes dangerous scripts and inline event handlers", () => {
		const malicious =
			'<p>Hello</p><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">click</a>';
		const sanitized = sanitizeRichHtml(malicious);

		expect(sanitized).toContain("<p>Hello</p>");
		expect(sanitized).not.toContain("<script");
		expect(sanitized).not.toContain("onerror");
		expect(sanitized).not.toContain("javascript:");
	});

	test("converts legacy plain text newlines and URLs into HTML", () => {
		const plain = "첫째 줄\n둘째 줄 https://example.com";
		const html = sanitizeRichHtml(plain);

		expect(html).toContain("첫째 줄<br>둘째 줄");
		expect(html).toContain('href="https://example.com"');
	});

	test("stripHtmlToText extracts clean preview text without raw tags", () => {
		const noticeHtml =
			'안녕하세요.<br>금일 수업 안내입니다.<br><a href="https://example.com">링크</a>';
		expect(stripHtmlToText(noticeHtml)).toBe(
			"안녕하세요. 금일 수업 안내입니다. 링크",
		);
	});
});

describe("codeLanguages syntax highlighting", () => {
	test("highlights explicit Python code with hljs token classes", () => {
		const { html, language } = highlightCodeToHtml(
			'def solve(x):\n    return x + 1',
			"python",
		);
		expect(language).toBe("python");
		expect(html).toContain("hljs-keyword");
		expect(html).toContain("hljs-title");
	});

	test("auto-detects and highlights C++ code when no language is specified", () => {
		const { html, language } = highlightCodeToHtml(
			'#include <iostream>\nint main() { std::cout << "Hi"; return 0; }',
			null,
		);
		expect(language).toBeTruthy();
		expect(html).toContain("hljs-");
		expect(getLanguageDisplayLabel("cpp")).toBe("C++");
	});
});
