import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import {
	BackgroundColor,
	Color,
	FontSize,
	TextStyle,
} from "@tiptap/extension-text-style";
import {
	MdCode,
	MdFormatBold,
	MdFormatColorText,
	MdFormatItalic,
	MdFormatListBulleted,
	MdFormatListNumbered,
	MdFormatQuote,
	MdFormatStrikethrough,
	MdFormatUnderlined,
	MdHighlight,
	MdHorizontalRule,
	MdImage,
	MdLink,
	MdLinkOff,
	MdRedo,
	MdUndo,
} from "react-icons/md";
import { HighlightCodeBlock } from "./HighlightCodeBlock";
import "./styles";
import type { TipTapEditorProps } from "./types";

const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32];

const TEXT_COLORS = [
	{ label: "기본", value: "" },
	{ label: "진회색", value: "#4b5563" },
	{ label: "빨강", value: "#dc2626" },
	{ label: "주황", value: "#ea580c" },
	{ label: "초록", value: "#16a34a" },
	{ label: "파랑", value: "#2563eb" },
	{ label: "보라", value: "#7c3aed" },
];

const HIGHLIGHT_COLORS = [
	{ label: "없음", value: "" },
	{ label: "노랑", value: "#fef08a" },
	{ label: "연두", value: "#bbf7d0" },
	{ label: "하늘", value: "#bae6fd" },
	{ label: "연보라", value: "#e9d5ff" },
	{ label: "분홍", value: "#fecdd3" },
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type OpenPopover = "textColor" | "highlight" | "link" | null;

const TipTapEditor: React.FC<TipTapEditorProps> = ({
	content,
	onChange,
	placeholder = "질문 내용을 자세히 작성해주세요...",
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const toolbarRef = useRef<HTMLDivElement>(null);
	const lastHtmlRef = useRef<string>(content ?? "");
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;

	const [openPopover, setOpenPopover] = useState<OpenPopover>(null);
	const [linkUrl, setLinkUrl] = useState("");

	const insertImageFile = useCallback(
		(file: File, insertFn: (src: string) => void) => {
			if (!file.type.startsWith("image/")) {
				alert("이미지 파일만 업로드 가능합니다.");
				return;
			}
			if (file.size > MAX_IMAGE_BYTES) {
				alert("이미지는 5MB 이하만 업로드할 수 있습니다.");
				return;
			}
			const reader = new FileReader();
			reader.onload = (e) => {
				const src = e.target?.result as string;
				if (src) insertFn(src);
			};
			reader.readAsDataURL(file);
		},
		[],
	);

	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				codeBlock: false,
				heading: {
					levels: [1, 2, 3],
				},
				link: {
					openOnClick: false,
					autolink: true,
					linkOnPaste: true,
					HTMLAttributes: {
						target: "_blank",
						rel: "noopener noreferrer",
					},
				},
			}),
			TextStyle,
			FontSize,
			Color,
			BackgroundColor,
			HighlightCodeBlock,
			Image.configure({
				inline: false,
				allowBase64: true,
			}),
			Placeholder.configure({ placeholder }),
		],
		content: content ?? "",
		onUpdate: ({ editor: ed }) => {
			const html = ed.getHTML();
			lastHtmlRef.current = html;
			onChangeRef.current(html);
		},
		editorProps: {
			attributes: { class: "tiptap-editor" },
			handlePaste: (view, event) => {
				const items = event.clipboardData?.items;
				if (!items) return false;
				for (const item of Array.from(items)) {
					if (item.type.startsWith("image/")) {
						const file = item.getAsFile();
						if (file) {
							event.preventDefault();
							insertImageFile(file, (src) => {
								const imageNode = view.state.schema.nodes.image?.create({ src });
								if (imageNode) {
									view.dispatch(
										view.state.tr.replaceSelectionWith(imageNode).scrollIntoView(),
									);
								}
							});
							return true;
						}
					}
				}
				return false;
			},
			handleDrop: (view, event, _slice, moved) => {
				if (moved) return false;
				const files = event.dataTransfer?.files;
				if (!files || files.length === 0) return false;
				const imageFile = Array.from(files).find((f) =>
					f.type.startsWith("image/"),
				);
				if (!imageFile) return false;
				event.preventDefault();
				const coords = view.posAtCoords({
					left: event.clientX,
					top: event.clientY,
				});
				insertImageFile(imageFile, (src) => {
					const imageNode = view.state.schema.nodes.image?.create({ src });
					if (!imageNode) return;
					const tr = coords
						? view.state.tr.insert(coords.pos, imageNode)
						: view.state.tr.replaceSelectionWith(imageNode);
					view.dispatch(tr.scrollIntoView());
				});
				return true;
			},
		},
	});

	// Sync external content changes (e.g., reset to "" after submit or async edit load)
	useEffect(() => {
		if (!editor) return;
		const incoming = content ?? "";
		if (incoming === lastHtmlRef.current) return;
		const currentHtml = editor.getHTML();
		if (incoming === currentHtml) {
			lastHtmlRef.current = incoming;
			return;
		}
		// Treat empty string and TipTap's default "<p></p>" as equivalent when clearing
		if (incoming === "" && currentHtml === "<p></p>") {
			lastHtmlRef.current = "";
			return;
		}
		lastHtmlRef.current = incoming;
		editor.commands.setContent(incoming, { emitUpdate: false });
	}, [content, editor]);

	// Close open toolbar popovers on outside click
	useEffect(() => {
		if (!openPopover) return;
		const handleOutsideClick = (e: MouseEvent) => {
			if (
				toolbarRef.current &&
				!toolbarRef.current.contains(e.target as Node)
			) {
				setOpenPopover(null);
			}
		};
		document.addEventListener("mousedown", handleOutsideClick);
		return () => document.removeEventListener("mousedown", handleOutsideClick);
	}, [openPopover]);

	const toolbarState = useEditorState({
		editor,
		selector: ({ editor: ed }) => {
			if (!ed) {
				return {
					bold: false,
					italic: false,
					underline: false,
					strike: false,
					code: false,
					bulletList: false,
					orderedList: false,
					blockquote: false,
					codeBlock: false,
					link: false,
					heading: "0",
					fontSize: "",
					color: "",
					bgColor: "",
					canUndo: false,
					canRedo: false,
				};
			}
			const textStyle = ed.getAttributes("textStyle");
			let heading = "0";
			if (ed.isActive("heading", { level: 1 })) heading = "1";
			else if (ed.isActive("heading", { level: 2 })) heading = "2";
			else if (ed.isActive("heading", { level: 3 })) heading = "3";

			return {
				bold: ed.isActive("bold"),
				italic: ed.isActive("italic"),
				underline: ed.isActive("underline"),
				strike: ed.isActive("strike"),
				code: ed.isActive("code"),
				bulletList: ed.isActive("bulletList"),
				orderedList: ed.isActive("orderedList"),
				blockquote: ed.isActive("blockquote"),
				codeBlock: ed.isActive("codeBlock"),
				link: ed.isActive("link"),
				heading,
				fontSize: (textStyle.fontSize as string) ?? "",
				color: (textStyle.color as string) ?? "",
				bgColor: (textStyle.backgroundColor as string) ?? "",
				canUndo: ed.can().undo(),
				canRedo: ed.can().redo(),
			};
		},
	});

	const handleHeadingChange = (value: string) => {
		if (!editor) return;
		if (value === "0") {
			editor.chain().focus().setParagraph().run();
		} else {
			const level = Number(value) as 1 | 2 | 3;
			editor.chain().focus().toggleHeading({ level }).run();
		}
	};

	const handleFontSizeChange = (fontSize: string) => {
		if (!editor) return;
		if (fontSize === "") {
			editor.chain().focus().unsetFontSize().run();
		} else {
			editor.chain().focus().setFontSize(fontSize).run();
		}
	};

	const handleTextColorSelect = (color: string) => {
		if (!editor) return;
		if (!color) {
			editor.chain().focus().unsetColor().run();
		} else {
			editor.chain().focus().setColor(color).run();
		}
		setOpenPopover(null);
	};

	const handleHighlightSelect = (bgColor: string) => {
		if (!editor) return;
		if (!bgColor) {
			editor.chain().focus().unsetBackgroundColor().run();
		} else {
			editor.chain().focus().setBackgroundColor(bgColor).run();
		}
		setOpenPopover(null);
	};

	const handleToggleLinkPopover = () => {
		if (!editor) return;
		if (openPopover === "link") {
			setOpenPopover(null);
			return;
		}
		const prevHref = (editor.getAttributes("link").href as string) ?? "";
		setLinkUrl(prevHref);
		setOpenPopover("link");
	};

	const handleApplyLink = () => {
		if (!editor) return;
		const trimmed = linkUrl.trim();
		if (!trimmed) {
			editor.chain().focus().extendMarkRange("link").unsetLink().run();
			setOpenPopover(null);
			return;
		}
		const normalizedUrl = /^https?:\/\/|^mailto:|^tel:|^\//i.test(trimmed)
			? trimmed
			: `https://${trimmed}`;

		const { empty } = editor.state.selection;
		if (empty && !editor.isActive("link")) {
			editor
				.chain()
				.focus()
				.insertContent(
					`<a href="${normalizedUrl.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">${normalizedUrl}</a> `,
				)
				.run();
		} else {
			editor
				.chain()
				.focus()
				.extendMarkRange("link")
				.setLink({ href: normalizedUrl })
				.run();
		}
		setOpenPopover(null);
		setLinkUrl("");
	};

	const handleUnsetLink = () => {
		if (!editor) return;
		editor.chain().focus().extendMarkRange("link").unsetLink().run();
		setOpenPopover(null);
		setLinkUrl("");
	};

	const handleToggleCodeBlock = () => {
		if (!editor) return;
		editor.chain().focus().toggleCodeBlock().run();
	};

	const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file || !editor) return;
		insertImageFile(file, (src) => {
			editor.chain().focus().setImage({ src }).run();
		});
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	if (!editor || !toolbarState) return null;

	return (
		<div className="tiptap-editor-wrapper">
			<div className="tiptap-toolbar" ref={toolbarRef}>
				<div className="toolbar-group">
					<button
						type="button"
						onClick={() => editor.chain().focus().undo().run()}
						disabled={!toolbarState.canUndo}
						title="실행 취소 (Ctrl+Z)"
						aria-label="실행 취소"
					>
						<MdUndo size={17} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().redo().run()}
						disabled={!toolbarState.canRedo}
						title="다시 실행 (Ctrl+Y)"
						aria-label="다시 실행"
					>
						<MdRedo size={17} />
					</button>
				</div>

				<div className="toolbar-divider" />

				<div className="toolbar-group">
					<select
						className="toolbar-select"
						value={toolbarState.heading}
						onChange={(e) => handleHeadingChange(e.target.value)}
						title="문단 스타일"
						aria-label="문단 스타일"
					>
						<option value="0">본문</option>
						<option value="1">제목 1</option>
						<option value="2">제목 2</option>
						<option value="3">제목 3</option>
					</select>

					<select
						className="toolbar-select font-size-select"
						value={toolbarState.fontSize}
						onChange={(e) => handleFontSizeChange(e.target.value)}
						title="글자 크기"
						aria-label="글자 크기"
					>
						<option value="">크기</option>
						{FONT_SIZES.map((n) => (
							<option key={n} value={`${n}px`}>
								{n}px
							</option>
						))}
					</select>
				</div>

				<div className="toolbar-divider" />

				<div className="toolbar-group">
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleBold().run()}
						className={toolbarState.bold ? "is-active" : ""}
						title="굵게 (Ctrl+B)"
						aria-label="굵게"
					>
						<MdFormatBold size={18} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleItalic().run()}
						className={toolbarState.italic ? "is-active" : ""}
						title="기울임 (Ctrl+I)"
						aria-label="기울임"
					>
						<MdFormatItalic size={18} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleUnderline().run()}
						className={toolbarState.underline ? "is-active" : ""}
						title="밑줄 (Ctrl+U)"
						aria-label="밑줄"
					>
						<MdFormatUnderlined size={17} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleStrike().run()}
						className={toolbarState.strike ? "is-active" : ""}
						title="취소선"
						aria-label="취소선"
					>
						<MdFormatStrikethrough size={17} />
					</button>

					{/* Text color */}
					<div className="toolbar-popover-anchor">
						<button
							type="button"
							onClick={() =>
								setOpenPopover((prev) =>
									prev === "textColor" ? null : "textColor",
								)
							}
							className={toolbarState.color ? "is-active" : ""}
							title="글자 색상"
							aria-label="글자 색상"
						>
							<MdFormatColorText size={17} />
						</button>
						{openPopover === "textColor" && (
							<div className="toolbar-color-popover">
								{TEXT_COLORS.map((swatch) => (
									<button
										key={swatch.label}
										type="button"
										className={`color-swatch ${
											toolbarState.color === swatch.value ? "is-selected" : ""
										}`}
										style={{
											backgroundColor: swatch.value || "#1f2937",
										}}
										title={swatch.label}
										aria-label={`글자 색: ${swatch.label}`}
										onClick={() => handleTextColorSelect(swatch.value)}
									/>
								))}
							</div>
						)}
					</div>

					{/* Highlight color */}
					<div className="toolbar-popover-anchor">
						<button
							type="button"
							onClick={() =>
								setOpenPopover((prev) =>
									prev === "highlight" ? null : "highlight",
								)
							}
							className={toolbarState.bgColor ? "is-active" : ""}
							title="배경 강조색"
							aria-label="배경 강조색"
						>
							<MdHighlight size={17} />
						</button>
						{openPopover === "highlight" && (
							<div className="toolbar-color-popover">
								{HIGHLIGHT_COLORS.map((swatch) => (
									<button
										key={swatch.label}
										type="button"
										className={`color-swatch ${
											!swatch.value ? "is-clear-swatch" : ""
										} ${
											toolbarState.bgColor === swatch.value ? "is-selected" : ""
										}`}
										style={{
											backgroundColor: swatch.value || "#ffffff",
										}}
										title={swatch.label}
										aria-label={`배경색: ${swatch.label}`}
										onClick={() => handleHighlightSelect(swatch.value)}
									/>
								))}
							</div>
						)}
					</div>
				</div>

				<div className="toolbar-divider" />

				<div className="toolbar-group">
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleBulletList().run()}
						className={toolbarState.bulletList ? "is-active" : ""}
						title="글머리 기호 목록"
						aria-label="글머리 기호 목록"
					>
						<MdFormatListBulleted size={18} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleOrderedList().run()}
						className={toolbarState.orderedList ? "is-active" : ""}
						title="번호 매기기 목록"
						aria-label="번호 매기기 목록"
					>
						<MdFormatListNumbered size={18} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleBlockquote().run()}
						className={toolbarState.blockquote ? "is-active" : ""}
						title="인용구"
						aria-label="인용구"
					>
						<MdFormatQuote size={18} />
					</button>
					<button
						type="button"
						onClick={() => editor.chain().focus().setHorizontalRule().run()}
						title="구분선"
						aria-label="구분선"
					>
						<MdHorizontalRule size={18} />
					</button>
				</div>

				<div className="toolbar-divider" />

				<div className="toolbar-group">
					<button
						type="button"
						onClick={() => editor.chain().focus().toggleCode().run()}
						className={toolbarState.code ? "is-active" : ""}
						title="인라인 코드 (`코드`)"
						aria-label="인라인 코드"
					>
						<span className="inline-code-icon">{"</>"}</span>
					</button>

					<button
						type="button"
						onClick={handleToggleCodeBlock}
						className={`toolbar-code-block-btn ${toolbarState.codeBlock ? "is-active" : ""}`}
						title="코드 블록 삽입 (또는 ```언어 입력 후 Enter)"
						aria-label="코드 블록"
					>
						<MdCode size={17} />
						<span>코드 블록</span>
					</button>
				</div>

				<div className="toolbar-divider" />

				<div className="toolbar-group">
					<div className="toolbar-popover-anchor">
						<button
							type="button"
							onClick={handleToggleLinkPopover}
							className={
								toolbarState.link || openPopover === "link" ? "is-active" : ""
							}
							title="링크 삽입 / 수정"
							aria-label="링크 삽입"
						>
							<MdLink size={18} />
						</button>
						{openPopover === "link" && (
							<div className="toolbar-link-popover">
								<input
									type="url"
									className="toolbar-link-input"
									placeholder="https://example.com"
									value={linkUrl}
									onChange={(e) => setLinkUrl(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											handleApplyLink();
										} else if (e.key === "Escape") {
											setOpenPopover(null);
										}
									}}
									autoFocus
								/>
								<button
									type="button"
									className="toolbar-link-apply"
									onClick={handleApplyLink}
								>
									적용
								</button>
								{toolbarState.link && (
									<button
										type="button"
										className="toolbar-link-remove"
										onClick={handleUnsetLink}
										title="링크 제거"
										aria-label="링크 제거"
									>
										<MdLinkOff size={16} />
									</button>
								)}
							</div>
						)}
					</div>

					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						title="이미지 삽입 (복사/붙여넣기 및 드래그 가능)"
						aria-label="이미지 삽입"
					>
						<MdImage size={18} />
					</button>
					<input
						ref={fileInputRef}
						type="file"
						accept="image/*"
						style={{ display: "none" }}
						onChange={handleImageUpload}
						aria-hidden
					/>
				</div>
			</div>

			<EditorContent editor={editor} />

			<div className="tiptap-editor-footer">
				<span>
					팁: <code>```python</code> 입력 후 Enter로 코드 블록을 바로 만들거나,
					스크린샷을 Ctrl+V로 붙여넣을 수 있습니다.
				</span>
			</div>
		</div>
	);
};

export default TipTapEditor;
