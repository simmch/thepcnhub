"use client";

import styles from "./studio-writer.module.css";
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
import { useFormStatus } from "react-dom";
import { checkSpelling, publishNode, saveDraft } from "@/app/actions";
import { SpellReview } from "@/components/spell-review";
import { replaceWholeWord, replaceWholeWordInHtml, spellingKey, type SpellingIssue } from "@/lib/spellcheck-words";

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
  justPublished?: boolean;
  publicHref?: string;
};

function PublishSubmit({ canPublish, checking, reviewing, onReview }: { canPublish: boolean; checking: boolean; reviewing: boolean; onReview: () => void }) {
  const { pending } = useFormStatus();
  const busy = pending || checking;
  return (
    <>
      <button disabled={!canPublish || busy} className="btn disabled:opacity-50" type="button" onClick={onReview}>
        {checking ? "Checking spelling…" : canPublish ? "Publish" : "Save before publishing"}
      </button>
      <button hidden disabled={!reviewing || pending} type="submit">
        {pending ? "Publishing…" : "Publish now"}
      </button>
    </>
  );
}

export function RichEditor({ demo, visibility, workId, nodeId, initialTitle, initialBody, justPublished, publicHref }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState("Draft ready");
  const canPublish = !status.startsWith("Save failed") && status !== "Saving…";
  const [preview, read] = useState(false);
  const [words, count] = useState(0);
  const dirty = useRef(false);
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const publishForm = useRef<HTMLFormElement>(null);
  const [reviewing, setReviewing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [issues, setIssues] = useState<SpellingIssue[]>([]);
  const [reviewBody, setReviewBody] = useState("");
  const [publishError, setPublishError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const saveWait = useRef<Promise<void> | null>(null);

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
      Placeholder.configure({ placeholder: "Start writing. Your draft saves as you go." }),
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
    if (!editor) return false;
    if (saveWait.current) await saveWait.current;
    if (!dirty.current) return true;
    saving.current = true;
    dirty.current = false;
    setStatus("Saving…");
    let saved = true;
    const run = (async () => {
      try {
        // Normalize ProseMirror attributes to plain objects for React server actions.
        const body = JSON.parse(JSON.stringify(editor.getJSON()));
        if(demo) localStorage.setItem(localKey, JSON.stringify({title,body}));
        else await saveDraft({workId,nodeId,title,body,bodyHtml:editor.getHTML()});
        if(!dirty.current) setStatus(demo ? "Saved in this browser" : "Saved " + new Date().toLocaleTimeString());
      } catch {
        dirty.current=true;
        saved = false;
        setStatus("Save failed. Retry or download your draft.");
      } finally {
        saving.current=false;
        saveWait.current = null;
      }
    })();
    saveWait.current = run;
    await run;
    return saved;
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

  function replaceInDraft(from: string, to: string) {
    if (!editor) return;
    setTitle((value) => replaceWholeWord(value, from, to));
    const next = replaceWholeWord(editor.getText(), from, to);
    setReviewBody(next);
    const html = editor.getHTML();
    editor.commands.setContent(replaceWholeWordInHtml(html, from, to));
    dirty.current = true;
    setIssues((current) => current.filter((issue) => spellingKey(issue.word) !== spellingKey(from)));
  }

  async function beginPublishReview() {
    if (!editor) return;
    setPublishError("");
    setChecking(true);
    try {
      if (dirty.current && !(await persist())) throw new Error("Save the draft before publishing.");
      const body = editor.getText();
      setReviewBody(body);
      const found = await checkSpelling(`${title}\n${body}`);
      setIssues(found);
      setReviewing(true);
    } catch (caught) {
      setPublishError(caught instanceof Error ? caught.message : "Could not check spelling.");
    } finally {
      setChecking(false);
    }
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
    <div className={`${styles.writing} space-y-4`}>
      <div className="draft-tools flex flex-wrap items-center gap-2">
        <span className="mr-auto text-sm text-muted tabular-nums">{words} {words === 1 ? "word" : "words"} · {Math.max(1,Math.ceil(words/220))} min read</span>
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
      {justPublished ? (
        <div className="publish-confirm" role="status">
          <p className="serif text-2xl">Published</p>
          <p className="mt-1 text-sm text-[var(--muted)]">This piece is live. Readers can open it now.</p>
          {publicHref ? <a className="text-link mt-2" href={publicHref}>View public page</a> : null}
        </div>
      ) : null}
      {!demo && visibility && (
            <form
              ref={publishForm}
              action={publishNode}
              className="flex flex-wrap items-center justify-between gap-3"
              onSubmit={(event) => {
                if (reviewing) return;
                event.preventDefault();
                void beginPublishReview();
              }}
            >
              <input type="hidden" name="work_id" value={workId} />
              <input type="hidden" name="node_id" value={nodeId} />
              <input type="hidden" name="visibility" value={visibility} />
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[var(--muted)]">
                <input type="checkbox" name="delete_draft" className="size-5 shrink-0" />
                Delete this draft after publishing
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {publishError ? <span role="alert" className="text-sm text-[var(--muted)]">{publishError}</span> : null}
                <PublishSubmit canPublish={canPublish} checking={checking} reviewing={reviewing} onReview={() => void beginPublishReview()} />
              </div>
            </form>
      )}
      {reviewing ? (
        <SpellReview
          title={title}
          body={reviewBody}
          issues={issues}
          onReplace={replaceInDraft}
          onClose={() => {
            setReviewing(false);
            publishForm.current?.querySelector("button")?.focus();
          }}
          busy={publishing}
          onPublish={() => {
            void (async () => {
              setPublishing(true);
              setPublishError("");
              try {
                if (!(await persist())) throw new Error("Save the draft before publishing.");
                const form = publishForm.current;
                const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
                if (submit) submit.disabled = false;
                form?.requestSubmit();
              } catch (caught) {
                setPublishing(false);
                setPublishError(caught instanceof Error ? caught.message : "Could not publish.");
              }
            })();
          }}
        />
      ) : null}
    </div>
  );
}
