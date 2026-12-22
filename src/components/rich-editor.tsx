"use client";

import { TitlePrint } from "@/components/title-print";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
  Bold, Heading1, Heading2, Highlighter, Italic, Link2, List, ListChecks,
  ListOrdered, Quote, Redo2, TextAlignCenter, TextAlignStart, Underline as UnderlineIcon, Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publishNode, saveDraft } from "@/app/actions";

const localKey = "pcn:studio:trial:1";
const sample = {
  title: "The Last Transmission",
  body: {type:"doc", content:[
    "On Tuesday, the lighthouse began broadcasting my mother's grocery list.",
    "Salt. Green pears. A box of matches. Then the soft tap of her pencil against a tooth, a sound I hadn't heard since the sea took the road to our house."
  ].map(text=>({type:"paragraph",content:[{type:"text",text}]}))}
};
export function Trial(){
  const [draft, load] = useState<typeof sample>();
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      try {
        const stored=JSON.parse(localStorage.getItem(localKey) || "null");
        load(stored?.body?.type==="doc" && typeof stored.title==="string" ? stored : sample);
      } catch { load(sample); }
    });
    return ()=>cancelAnimationFrame(frame);
  },[]);
  return draft ? <RichEditor demo workId={0} nodeId={0} initialTitle={draft.title} initialBody={draft.body}/> : <p>Opening draft…</p>;
}

type Props = {
  demo?: boolean;
  visibility?: string;
  workId: number;
  nodeId: number;
  initialTitle: string;
  initialBody: Record<string, unknown>;
};

export function RichEditor({ demo, visibility, workId, nodeId, initialTitle, initialBody }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState("Draft ready");
  const canPublish = status==="Draft ready" || status.startsWith("Saved ");
  const [preview, read] = useState(false);
  const [words, count] = useState(0);
  const dirty = useRef(false);
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({ link: false, underline: false }),
      Underline,
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      Image,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Write the chapter. It saves as you go." }),
    ],
    content: initialBody && Object.keys(initialBody).length ? initialBody : "<p></p>",
    editorProps: {
      attributes: {
        class: "tiptap prose-pcn",
        role: "textbox",
        "aria-label": "Section text",
        "aria-multiline": "true",
      },
    },
  });

  async function persist() {
    if (!editor) return;
    if (saving.current) return;
    saving.current = true;
    dirty.current = false;
    setStatus("Saving…");
    try {
      // Normalize ProseMirror attributes to plain objects for React server actions.
      const body = JSON.parse(JSON.stringify(editor.getJSON()));
      if(demo) localStorage.setItem(localKey, JSON.stringify({title,body}));
      else await saveDraft({workId,nodeId,title,body,bodyHtml:editor.getHTML()});
      if(!dirty.current) setStatus(demo ? "Saved in this browser" : "Saved " + new Date().toLocaleTimeString());
    } catch {
      dirty.current=true;
      setStatus("Save failed. Retry or download your draft.");
    } finally { saving.current=false; }
  }

  useEffect(() => {
    if (!editor) return;
    const measure=()=>count(editor.getText().match(/\S+/g)?.length || 0);
    const flush=()=>{ if(dirty.current) void persist(); };
    const schedule=()=>{
      measure();
      dirty.current=true;
      setStatus("Unsaved edits");
      if(timer.current) clearTimeout(timer.current);
      timer.current=setTimeout(flush,900);
    };
    measure();
    if(dirty.current) schedule();
    editor.on("update",schedule);
    const interval=setInterval(flush,8000);
    const hide=()=>{if(document.hidden) flush()};
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("beforeunload",flush);
    return ()=>{
      if(timer.current) clearTimeout(timer.current);
      clearInterval(interval);
      editor.off("update",schedule);
      document.removeEventListener("visibilitychange",hide);
      window.removeEventListener("beforeunload",flush);
    };
    // Each subscription captures the current title.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor,title]);

  // A chapter link can unmount this instance before the debounce fires.
  const latestSave=useRef(persist);
  useEffect(()=>{ latestSave.current=persist; });
  useEffect(()=>()=>{ if(dirty.current) void latestSave.current(); },[]);

  if (!editor) return null;

  function download(){
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([title,"\n\n",editor!.getText()],{type:"text/plain"}));
    link.download=(title || "Draft")+".txt";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }

  const active: Record<string,boolean> = {
    Bold:editor.isActive("bold"), Italic:editor.isActive("italic"), Underline:editor.isActive("underline"),
    "Heading 1":editor.isActive("heading",{level:1}), "Heading 2":editor.isActive("heading",{level:2}),
    "Bulleted list":editor.isActive("bulletList"), "Numbered list":editor.isActive("orderedList"),
    Checklist:editor.isActive("taskList"), Quote:editor.isActive("blockquote"),
    "Align left":editor.isActive({textAlign:"left"}), "Align center":editor.isActive({textAlign:"center"}),
    Highlight:editor.isActive("highlight")
  };
  const tools = [
    ["Bold", Bold, () => editor.chain().focus().toggleBold().run()],
    ["Italic", Italic, () => editor.chain().focus().toggleItalic().run()],
    ["Underline", UnderlineIcon, () => editor.chain().focus().toggleUnderline().run()],
    ["Heading 1", Heading1, () => editor.chain().focus().toggleHeading({ level: 1 }).run()],
    ["Heading 2", Heading2, () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ["Bulleted list", List, () => editor.chain().focus().toggleBulletList().run()],
    ["Numbered list", ListOrdered, () => editor.chain().focus().toggleOrderedList().run()],
    ["Checklist", ListChecks, () => editor.chain().focus().toggleTaskList().run()],
    ["Quote", Quote, () => editor.chain().focus().toggleBlockquote().run()],
    ["Align left", TextAlignStart, () => editor.chain().focus().setTextAlign("left").run()],
    ["Align center", TextAlignCenter, () => editor.chain().focus().setTextAlign("center").run()],
    ["Highlight", Highlighter, () => editor.chain().focus().toggleHighlight().run()],
    ["Undo", Undo2, () => editor.chain().focus().undo().run()],
    ["Redo", Redo2, () => editor.chain().focus().redo().run()],
    ["Insert link", Link2, () => {
      const href = window.prompt("Link URL");
      if (href) editor.chain().focus().setLink({ href }).run();
    }],
  ] as const;

  return (
    <div className="min-w-0 space-y-4">
      <div className="draft-tools flex flex-wrap items-center gap-2">
        <span className="mr-auto text-sm text-muted tabular-nums">{words} words · {Math.max(1,Math.ceil(words/220))} min read</span>
        <button type="button" className="pill" onClick={download}>Download .txt</button>
        <button type="button" className="pill" onClick={()=>{window.getSelection()?.removeAllRanges();editor.setEditable(preview,false); read(!preview)}}>{preview?"Edit":"Preview"}</button>
        <button type="button" className="pill pill-active" onClick={persist}>Save</button>
      </div>
      <div className="grid grid-cols-1 gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {preview?<span className="eyebrow">Reader preview</span>:<label htmlFor="draft-title" className="text-sm">Section title</label>}
          <span role="status" className="text-sm text-[var(--muted)] tabular-nums">{status}</span>
        </div>
        {preview?<><TitlePrint title={title}/><h2 className="serif mx-auto mt-6 max-w-full text-balance wrap-anywhere text-center text-5xl">{title || "Untitled"}</h2></>:<input
          id="draft-title"
          className="input serif text-2xl"
          value={title}
          readOnly={preview}
          onChange={(event) => {dirty.current=true;setTitle(event.target.value)}}
        />}
      </div>
      <div className={preview?"reader-proof":"card manuscript"}>
        <div
          hidden={preview}
          role="group"
          aria-label="Text formatting"
          className="grid grid-cols-[repeat(auto-fit,minmax(44px,1fr))] border-b border-[var(--line)] p-1 sm:flex sm:flex-wrap"
        >
          {tools.map(([label, Icon, action]) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={active[label]}
              disabled={(label==="Undo"&&!editor.can().undo())||(label==="Redo"&&!editor.can().redo())}
              className="grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded hover:bg-[var(--bg-soft)] hover:text-[var(--gold)] focus-visible:text-[var(--gold)]"
              onClick={action}
            >
              <Icon size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <EditorContent
          editor={editor}
          className="wrap-anywhere p-4 focus-within:ring-1 focus-within:ring-[var(--gold)] sm:p-7"
        />
      </div>
      {!demo && visibility && (
            <form action={publishNode} className="flex flex-wrap items-center justify-between gap-3">
              <input type="hidden" name="work_id" value={workId} />
              <input type="hidden" name="node_id" value={nodeId} />
              <input type="hidden" name="visibility" value={visibility} />
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[var(--muted)]">
                <input type="checkbox" name="delete_draft" className="size-5 shrink-0" />
                Delete this draft after publishing
              </label>
              <button disabled={!canPublish} className="btn disabled:opacity-50" type="submit">{canPublish?"Publish":"Save before publishing"}</button>
            </form>
      )}
    </div>
  );
}
