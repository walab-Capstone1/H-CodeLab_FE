import type React from "react";
import { useEffect, useMemo, useRef } from "react";
import { sanitizeRichHtml } from "../../../utils/htmlUtils";
import {
	getLanguageDisplayLabel,
	highlightCodeToHtml,
} from "../TipTapEditor/codeLanguages";
import "./RichTextViewer.css";

interface RichTextViewerProps {
	content?: string | null;
	emptyText?: string;
	className?: string;
}

const RichTextViewer: React.FC<RichTextViewerProps> = ({
	content,
	emptyText = "",
	className = "",
}) => {
	const containerRef = useRef<HTMLDivElement>(null);

	const sanitizedHtml = useMemo(() => {
		if (!content || !content.trim()) return "";
		return sanitizeRichHtml(content);
	}, [content]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const preElements = Array.from(container.querySelectorAll("pre"));
		for (const pre of preElements) {
			if (pre.dataset.enhanced === "true") continue;

			const codeEl = pre.querySelector("code");
			const rawCode = codeEl ? (codeEl.textContent ?? "") : (pre.textContent ?? "");

			const langFromPre = pre.getAttribute("data-language");
			const langFromCodeClass = codeEl?.className
				?.split(/\s+/)
				.find((cls) => cls.startsWith("language-"))
				?.replace(/^language-/, "");
			const explicitLang = langFromPre || langFromCodeClass || "";

			const { html, language } = highlightCodeToHtml(rawCode, explicitLang);
			const displayLabel = getLanguageDisplayLabel(explicitLang || language);

			if (codeEl) {
				codeEl.innerHTML = html;
				codeEl.classList.add("hljs");
			} else {
				const newCode = document.createElement("code");
				newCode.className = "hljs";
				newCode.innerHTML = html;
				pre.innerHTML = "";
				pre.appendChild(newCode);
			}

			// Wrap <pre> with a sleek IDE-style container (language badge + copy button)
			const wrapper = document.createElement("div");
			wrapper.className = "rtv-code-wrapper";

			const header = document.createElement("div");
			header.className = "rtv-code-header";

			const langBadge = document.createElement("span");
			langBadge.className = "rtv-code-lang";
			langBadge.textContent = displayLabel;

			const copyBtn = document.createElement("button");
			copyBtn.type = "button";
			copyBtn.className = "rtv-code-copy-btn";
			copyBtn.textContent = "복사";
			copyBtn.addEventListener("click", () => {
				const copyText = rawCode;
				if (navigator.clipboard?.writeText) {
					navigator.clipboard
						.writeText(copyText)
						.then(() => {
							copyBtn.textContent = "복사됨!";
							copyBtn.classList.add("copied");
							window.setTimeout(() => {
								copyBtn.textContent = "복사";
								copyBtn.classList.remove("copied");
							}, 1800);
						})
						.catch(() => {});
				}
			});

			header.appendChild(langBadge);
			header.appendChild(copyBtn);

			pre.dataset.enhanced = "true";
			pre.parentNode?.insertBefore(wrapper, pre);
			wrapper.appendChild(header);
			wrapper.appendChild(pre);
		}
	}, [sanitizedHtml]);

	if (!sanitizedHtml) {
		return emptyText ? (
			<div className={`rich-text-viewer rich-text-viewer--empty ${className}`}>
				{emptyText}
			</div>
		) : null;
	}

	return (
		<div
			ref={containerRef}
			className={`rich-text-viewer ${className}`}
			dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
		/>
	);
};

export default RichTextViewer;
