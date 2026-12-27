const BLOCKED_TAGS = new Set([
	"script",
	"style",
	"iframe",
	"object",
	"embed",
	"form",
	"input",
	"button",
	"textarea",
	"select",
	"option",
	"meta",
	"link",
	"base",
	"applet",
]);

function isSafeUrl(rawUrl: string, allowDataImage: boolean): boolean {
	const trimmed = rawUrl.trim();
	if (!trimmed) return false;
	const lower = trimmed.toLowerCase();

	if (
		lower.startsWith("http://") ||
		lower.startsWith("https://") ||
		lower.startsWith("mailto:") ||
		lower.startsWith("tel:") ||
		lower.startsWith("/") ||
		lower.startsWith("#")
	) {
		return true;
	}

	if (allowDataImage && lower.startsWith("data:image/")) {
		return !lower.startsWith("data:image/svg");
	}

	return false;
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function convertPlainTextToHtml(text: string): string {
	const escaped = escapeHtml(text);
	const withLinks = escaped.replace(
		/(https?:\/\/[^\s<]+)/g,
		'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>',
	);
	return withLinks.replace(/\r?\n/g, "<br>");
}

/**
 * 공지사항/커뮤니티 본문 HTML을 안전하게 정제합니다.
 * - HTML 태그가 없는 구형 순수 텍스트 공지는 줄바꿈(<br>)과 링크를 유지하여 변환합니다.
 * - 위험한 태그(<script>, <iframe> 등)와 이벤트 핸들러(on*) 속성을 제거합니다.
 * - 모든 <a> 링크에 target="_blank" rel="noopener noreferrer"를 적용합니다.
 */
export function sanitizeRichHtml(rawContent: string): string {
	if (!rawContent) return "";

	const hasHtmlTag = /<\/?[a-z][\w:-]*(\s[^>]*)?>/i.test(rawContent);
	if (!hasHtmlTag) {
		return convertPlainTextToHtml(rawContent);
	}

	if (typeof DOMParser === "undefined") {
		return rawContent;
	}

	const doc = new DOMParser().parseFromString(rawContent, "text/html");
	const body = doc.body;

	const sanitizeNode = (root: Element) => {
		const children = Array.from(root.children);
		for (const el of children) {
			const tagName = el.tagName.toLowerCase();
			if (BLOCKED_TAGS.has(tagName)) {
				el.remove();
				continue;
			}

			for (const attr of Array.from(el.attributes)) {
				const attrName = attr.name.toLowerCase();
				if (attrName.startsWith("on")) {
					el.removeAttribute(attr.name);
					continue;
				}
				if (attrName === "href") {
					if (!isSafeUrl(attr.value, false)) {
						el.removeAttribute(attr.name);
					}
				} else if (attrName === "src") {
					if (!isSafeUrl(attr.value, tagName === "img")) {
						el.removeAttribute(attr.name);
					}
				} else if (attrName === "style") {
					const val = attr.value.toLowerCase();
					if (val.includes("expression(") || val.includes("javascript:")) {
						el.removeAttribute(attr.name);
					}
				}
			}

			if (tagName === "a" && el.getAttribute("href")) {
				el.setAttribute("target", "_blank");
				el.setAttribute("rel", "noopener noreferrer");
			}

			sanitizeNode(el);
		}
	};

	sanitizeNode(body);
	return body.innerHTML;
}

/**
 * HTML 문자열에서 태그를 제거하고 목록 미리보기용 순수 텍스트를 추출합니다.
 */
export function stripHtmlToText(rawContent?: string | null): string {
	if (!rawContent) return "";

	const spaced = rawContent
		.replace(/<br\s*\/?>/gi, " ")
		.replace(/<\/(p|div|li|h[1-6]|pre|blockquote)>/gi, " ");

	if (typeof DOMParser !== "undefined") {
		const doc = new DOMParser().parseFromString(spaced, "text/html");
		return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
	}

	return spaced
		.replace(/<[^>]+>/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}
