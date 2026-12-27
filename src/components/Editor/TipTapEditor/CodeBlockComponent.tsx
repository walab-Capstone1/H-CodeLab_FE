import type React from "react";
import { useMemo, useState } from "react";
import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import {
	CODE_LANGUAGES,
	getLanguageDisplayLabel,
	highlightCodeToHtml,
	normalizeCodeLanguage,
} from "./codeLanguages";

const CodeBlockComponent: React.FC<ReactNodeViewProps> = ({
	node,
	updateAttributes,
	deleteNode,
	editor,
	getPos,
}) => {
	const [copied, setCopied] = useState(false);

	const rawLanguage = (node.attrs.language as string | null) ?? "";
	const normalizedLang = normalizeCodeLanguage(rawLanguage);
	const selectValue =
		CODE_LANGUAGES.some((item) => item.value === normalizedLang)
			? normalizedLang
			: normalizedLang === "xml"
				? "html"
				: "";

	const autoDetectedLabel = useMemo(() => {
		if (selectValue) return "";
		const text = node.textContent;
		if (!text.trim()) return "";
		const { language } = highlightCodeToHtml(text, "");
		return language ? getLanguageDisplayLabel(language) : "";
	}, [selectValue, node.textContent]);

	const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const nextLang = e.target.value;
		updateAttributes({ language: nextLang || null });
	};

	const handleCopy = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		const text = node.textContent ?? "";
		if (navigator.clipboard?.writeText) {
			navigator.clipboard
				.writeText(text)
				.then(() => {
					setCopied(true);
					window.setTimeout(() => setCopied(false), 1600);
				})
				.catch(() => {});
		}
	};

	const handleInsertParagraphBelow = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (typeof getPos !== "function") return;
		const pos = getPos();
		if (typeof pos !== "number") return;
		const afterPos = pos + node.nodeSize;
		editor
			.chain()
			.focus()
			.insertContentAt(afterPos, { type: "paragraph" })
			.setTextSelection(afterPos + 1)
			.run();
	};

	const handleDelete = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		deleteNode();
		editor.commands.focus();
	};

	return (
		<NodeViewWrapper className="tiptap-code-block-node">
			<div
				className="tiptap-code-block-header"
				contentEditable={false}
				onMouseDown={(e) => e.stopPropagation()}
			>
				<div className="tiptap-code-block-header-left">
					<span className="tiptap-code-dots" aria-hidden="true">
						<span className="dot dot-red" />
						<span className="dot dot-yellow" />
						<span className="dot dot-green" />
					</span>
					<select
						className="tiptap-code-lang-select"
						value={selectValue}
						onChange={handleLanguageChange}
						aria-label="코드 언어 선택"
						title="코드 언어 선택"
					>
						{CODE_LANGUAGES.map((lang) => (
							<option key={lang.value || "auto"} value={lang.value}>
								{lang.label}
							</option>
						))}
					</select>
					{autoDetectedLabel && (
						<span className="tiptap-code-auto-badge" title="자동 감지된 언어">
							{autoDetectedLabel}
						</span>
					)}
				</div>

				<div className="tiptap-code-block-header-right">
					<span className="tiptap-code-hint">
						Tab 들여쓰기 · Ctrl+Enter 나가기
					</span>
					<button
						type="button"
						className={`tiptap-code-action-btn ${copied ? "is-copied" : ""}`}
						onClick={handleCopy}
						title="코드 복사"
					>
						{copied ? "복사됨" : "복사"}
					</button>
					<button
						type="button"
						className="tiptap-code-action-btn"
						onClick={handleInsertParagraphBelow}
						title="코드 블록 아래에 본문 줄 추가"
					>
						↵ 아래 줄
					</button>
					<button
						type="button"
						className="tiptap-code-action-btn tiptap-code-delete-btn"
						onClick={handleDelete}
						title="코드 블록 삭제"
						aria-label="코드 블록 삭제"
					>
						×
					</button>
				</div>
			</div>

			<pre className="tiptap-code-block-pre">
				<NodeViewContent<"code"> as="code" className="hljs" />
			</pre>
		</NodeViewWrapper>
	);
};

export default CodeBlockComponent;
