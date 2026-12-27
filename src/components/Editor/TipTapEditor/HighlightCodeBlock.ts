import CodeBlock from "@tiptap/extension-code-block";
import { ReactNodeViewRenderer } from "@tiptap/react";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import CodeBlockComponent from "./CodeBlockComponent";
import { highlightCodeToHtml, normalizeCodeLanguage } from "./codeLanguages";

const HIGHLIGHT_PLUGIN_KEY = new PluginKey<DecorationSet>("highlightCodeBlock");

function buildHighlightDecorations(
	doc: ProseMirrorNode,
	nodeName: string,
): DecorationSet {
	if (typeof document === "undefined") {
		return DecorationSet.empty;
	}

	const decorations: Decoration[] = [];

	doc.descendants((node, pos) => {
		if (node.type.name !== nodeName) return;

		const code = node.textContent;
		if (!code) return;

		const language = (node.attrs.language as string | null) ?? null;
		const { html } = highlightCodeToHtml(code, language);

		const scratch = document.createElement("div");
		scratch.innerHTML = html;

		const startOfContent = pos + 1;
		const endOfContent = startOfContent + node.content.size;
		let offset = startOfContent;

		const walk = (parent: globalThis.Node, classes: string[]) => {
			for (const child of Array.from(parent.childNodes)) {
				if (child.nodeType === globalThis.Node.TEXT_NODE) {
					const text = child.textContent ?? "";
					if (text.length > 0) {
						const from = Math.min(offset, endOfContent);
						const to = Math.min(offset + text.length, endOfContent);
						if (to > from && classes.length > 0) {
							decorations.push(
								Decoration.inline(from, to, {
									class: classes.join(" "),
								}),
							);
						}
						offset += text.length;
					}
				} else if (child.nodeType === globalThis.Node.ELEMENT_NODE) {
					const el = child as HTMLElement;
					const cls = el.className?.trim();
					const nextClasses = cls ? [...classes, cls] : classes;
					walk(el, nextClasses);
				}
			}
		};

		walk(scratch, []);
	});

	return DecorationSet.create(doc, decorations);
}

export const HighlightCodeBlock = CodeBlock.extend({
	addAttributes() {
		return {
			...this.parent?.(),
			language: {
				default: null,
				parseHTML: (element: HTMLElement) => {
					const preAttr = element.getAttribute("data-language");
					if (preAttr) return normalizeCodeLanguage(preAttr) || null;
					const codeEl = element.querySelector("code");
					const classAttr = codeEl?.getAttribute("class") ?? "";
					const match = classAttr.match(/language-([\w+-]+)/i);
					return match ? normalizeCodeLanguage(match[1]) || null : null;
				},
				renderHTML: (attributes: { language?: string | null }) => {
					const lang = normalizeCodeLanguage(attributes.language);
					if (!lang) return {};
					return {
						"data-language": lang,
					};
				},
			},
		};
	},

	addNodeView() {
		return ReactNodeViewRenderer(CodeBlockComponent);
	},

	addKeyboardShortcuts() {
		return {
			...this.parent?.(),
			"Mod-Enter": () => {
				if (!this.editor.isActive(this.name)) return false;
				return this.editor.commands.exitCode();
			},
			"Shift-Tab": () => {
				if (!this.editor.isActive(this.name)) return false;
				const { state, dispatch } = this.editor.view;
				const { $from, from, to } = state.selection;
				const tabSize = this.options.tabSize ?? 4;

				// Only outdent within the same code block
				const blockStart = $from.start();
				const textBefore = state.doc.textBetween(blockStart, from, "\n", "\n");
				const lineStartOffset = textBefore.lastIndexOf("\n") + 1;
				const lineStartPos = blockStart + lineStartOffset;
				const lineText = state.doc.textBetween(
					lineStartPos,
					Math.min(lineStartPos + tabSize, $from.end()),
					"\n",
					"\n",
				);

				let removeCount = 0;
				if (lineText.startsWith("\t")) {
					removeCount = 1;
				} else {
					while (removeCount < tabSize && lineText[removeCount] === " ") {
						removeCount++;
					}
				}

				if (removeCount > 0 && from === to) {
					dispatch(state.tr.delete(lineStartPos, lineStartPos + removeCount));
					return true;
				}
				return true;
			},
		};
	},

	addProseMirrorPlugins() {
		const parentPlugins = this.parent?.() ?? [];
		const nodeName = this.name;

		const highlightPlugin = new Plugin<DecorationSet>({
			key: HIGHLIGHT_PLUGIN_KEY,
			state: {
				init: (_config, { doc }) => buildHighlightDecorations(doc, nodeName),
				apply: (tr, oldSet, _oldState, newState) => {
					if (!tr.docChanged) {
						return oldSet.map(tr.mapping, tr.doc);
					}
					return buildHighlightDecorations(newState.doc, nodeName);
				},
			},
			props: {
				decorations(state) {
					return this.getState(state) ?? DecorationSet.empty;
				},
			},
		});

		return [...parentPlugins, highlightPlugin];
	},
}).configure({
	enableTabIndentation: true,
	tabSize: 4,
	exitOnTripleEnter: true,
	exitOnArrowDown: true,
	languageClassPrefix: "language-",
	HTMLAttributes: {
		class: "code-block",
	},
});
