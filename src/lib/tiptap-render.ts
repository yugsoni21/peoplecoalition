import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import Youtube from "@tiptap/extension-youtube";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
  }),
  Underline,
  TextStyle,
  Color,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Table.configure({ resizable: true }),
  TableRow,
  TableHeader,
  TableCell,
  Youtube.configure({ controls: true, nocookie: true }),
  Image.configure({ HTMLAttributes: { class: "rounded-lg max-w-full h-auto my-8" } }),
  Link.configure({
    openOnClick: false,
    HTMLAttributes: {
      class: "text-[var(--accent)] underline underline-offset-4 hover:opacity-90",
      rel: "noopener noreferrer",
    },
  }),
];

/** Server-safe HTML from stored TipTap JSON string. */
export function tiptapJsonToHtml(json: string): string {
  if (!json || json.trim() === "") return "";
  try {
    const doc = JSON.parse(json);
    return generateHTML(doc, extensions);
  } catch {
    return `<p class="text-muted-foreground">Content could not be rendered.</p>`;
  }
}
