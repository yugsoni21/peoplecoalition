"use client";

import { useCallback, useMemo, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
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
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  initialJson?: string | null;
  placeholder?: string;
};

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  if (!res.ok) throw new Error("Upload failed");
  const data = (await res.json()) as { url?: string };
  if (!data.url) throw new Error("Invalid upload response");
  return data.url;
}

export function TipTapEditor({ name, initialJson, placeholder }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [value, setValue] = useState(initialJson?.trim() || "");

  const initialContent = useMemo(() => {
    if (!initialJson) return undefined;
    try {
      return JSON.parse(initialJson);
    } catch {
      return undefined;
    }
  }, [initialJson]);

  const handleFiles = useCallback(async (files: FileList | null, editorInstance: Editor | null) => {
    if (!files?.length || !editorInstance) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) return;

    setUploading(true);
    setError(null);
    try {
      for (const file of imageFiles) {
        const url = await uploadImage(file);
        editorInstance.chain().focus().setImage({ src: url, alt: file.name }).run();
      }
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Link.configure({ openOnClick: false }),
      Image.configure({ HTMLAttributes: { class: "rounded-lg max-w-full h-auto my-8" } }),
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
      Placeholder.configure({ placeholder: placeholder ?? "Write content..." }),
    ],
    content: initialContent,
    onUpdate({ editor: editorInstance }) {
      setValue(JSON.stringify(editorInstance.getJSON()));
    },
    onCreate({ editor: editorInstance }) {
      setValue(JSON.stringify(editorInstance.getJSON()));
    },
    editorProps: {
      handleDrop(view, event) {
        const dt = event.dataTransfer;
        if (!dt?.files?.length) return false;
        void handleFiles(dt.files, editor);
        return true;
      },
      handlePaste(_view, event) {
        const files = event.clipboardData?.files;
        if (!files?.length) return false;
        void handleFiles(files, editor);
        return true;
      },
      attributes: {
        class: "article-body min-h-[280px] focus:outline-none",
      },
    },
    immediatelyRender: false,
  });

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()}>
          Undo
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()}>
          Redo
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleBold().run()} className={cn(editor?.isActive("bold") && "bg-[var(--muted)]")}>
          Bold
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleItalic().run()} className={cn(editor?.isActive("italic") && "bg-[var(--muted)]")}>
          Italic
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleUnderline().run()} className={cn(editor?.isActive("underline") && "bg-[var(--muted)]")}>
          Underline
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleStrike().run()} className={cn(editor?.isActive("strike") && "bg-[var(--muted)]")}>
          Strike
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleHighlight().run()} className={cn(editor?.isActive("highlight") && "bg-[var(--muted)]")}>
          Highlight
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setColor("#c2410c").run()}>
          Orange text
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().unsetColor().run()}>
          Clear color
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className={cn(editor?.isActive("heading", { level: 2 }) && "bg-[var(--muted)]")}>
          H2
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} className={cn(editor?.isActive("heading", { level: 3 }) && "bg-[var(--muted)]")}>
          H3
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()} className={cn(editor?.isActive("heading", { level: 4 }) && "bg-[var(--muted)]")}>
          H4
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setTextAlign("left").run()}>
          Left
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setTextAlign("center").run()}>
          Center
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setTextAlign("right").run()}>
          Right
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setTextAlign("justify").run()}>
          Justify
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleBulletList().run()} className={cn(editor?.isActive("bulletList") && "bg-[var(--muted)]")}>
          List
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={cn(editor?.isActive("orderedList") && "bg-[var(--muted)]")}>
          Ordered
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleTaskList().run()} className={cn(editor?.isActive("taskList") && "bg-[var(--muted)]")}>
          Tasks
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleBlockquote().run()} className={cn(editor?.isActive("blockquote") && "bg-[var(--muted)]")}>
          Quote
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().toggleCodeBlock().run()} className={cn(editor?.isActive("codeBlock") && "bg-[var(--muted)]")}>
          Code
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().setHorizontalRule().run()}>
          Divider
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            const prev = editor?.getAttributes("link").href ?? "";
            const url = window.prompt("Enter link URL", prev);
            if (!editor || url === null) return;
            if (!url.trim()) {
              editor.chain().focus().unsetLink().run();
              return;
            }
            editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
          }}
        >
          Link
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            const url = window.prompt("Paste YouTube URL");
            if (!editor || !url) return;
            editor.chain().focus().setYoutubeVideo({ src: url, width: 960, height: 540 }).run();
          }}
        >
          YouTube
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
          Insert table
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().addRowAfter().run()} disabled={!editor?.isActive("table")}>
          Row +
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().addColumnAfter().run()} disabled={!editor?.isActive("table")}>
          Col +
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().deleteTable().run()} disabled={!editor?.isActive("table")}>
          Remove table
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}>
          Clear format
        </Button>
        <label className="inline-flex">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => void handleFiles(e.target.files, editor)}
          />
          <span className="inline-flex h-9 items-center rounded-full border border-[var(--border)] px-4 text-xs font-medium hover:bg-[var(--muted)]">
            {uploading ? "Uploading image..." : "Upload image"}
          </span>
        </label>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
        <EditorContent editor={editor} />
      </div>
      <p className="text-xs text-[var(--muted-foreground)]">
        Drag and drop or paste images directly into the editor.
      </p>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
