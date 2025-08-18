import React, { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import TurndownService from "turndown";
import { PDFDownloadLink } from "@react-pdf/renderer";
import DocumentPDF from "./DocumentPDF";

const STORAGE_KEY = "we_documents_v1";

function nowISO() {
  return new Date().toISOString();
}

function loadDoc() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      id: "default",
      title: "Untitled Document",
      content: "",
      versions: [],
    };
  } catch {
    return {
      id: "default",
      title: "Untitled Document",
      content: "",
      versions: [],
    };
  }
}

export default function EditorPanel() {
  const editorRef = useRef(null);
  const [doc, setDoc] = useState(loadDoc);
  const [content, setContent] = useState(doc.content);
  const [title, setTitle] = useState(doc.title);
  const [autoSaveMsg, setAutoSaveMsg] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    setContent(doc.content);
    setTitle(doc.title);
  }, []);

  // autosave
  useEffect(() => {
    const id = setInterval(() => {
      saveVersion();
    }, 10000);
    return () => clearInterval(id);
  }, [content, title]);

  function persistDocument(updatedDoc) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedDoc));
    setDoc(updatedDoc);
  }

  function saveVersion() {
    const current =
      JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        id: "default",
        title: title,
        content: content,
        versions: [],
      };
    const last = current.versions?.[0];
    if (last && last.content === content && current.title === title) {
      setAutoSaveMsg("All changes saved");
      setTimeout(() => setAutoSaveMsg(""), 1200);
      return;
    }
    const version = { content, title, timestamp: nowISO() };
    current.content = content;
    current.title = title;
    current.versions = [version, ...(current.versions || [])].slice(0, 100);
    persistDocument(current);
    setAutoSaveMsg(
      "Saved • " + new Date(version.timestamp).toLocaleTimeString()
    );
    setTimeout(() => setAutoSaveMsg(""), 1500);
  }

  function manualSave() {
    saveVersion();
    alert("Saved");
  }

  function restoreVersion(version) {
    if (
      !window.confirm(
        "Restore this version? Your current content will be replaced."
      )
    )
      return;
    setContent(version.content);
    setTitle(version.title || "Untitled Document");
    const current =
      JSON.parse(localStorage.getItem(STORAGE_KEY)) || { id: "default", versions: [] };
    current.content = version.content;
    current.title = version.title;
    current.versions = [
      {
        content: version.content,
        title: version.title,
        timestamp: nowISO(),
      },
      ...(current.versions || []),
    ];
    persistDocument(current);
    setShowHistory(false);
  }

  // Export MD
  async function exportMarkdown() {
    const turndown = new TurndownService();
    const md = turndown.turndown(content);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "document"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Quill text to plain for PDF
  function quillToPlainText(html) {
    if (!html) return "";
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.innerText;
  }

  // Quill modules + formats
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ["blockquote", "code-block", "link", "image"],
      ["clean"],
    ],
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "align",
    "color",
    "background",
    "blockquote",
    "code-block",
    "link",
    "image",
  ];

  return (
    <div className={`${darkMode ? "dark bg-gray-900 text-gray-200" : "bg-gray-100 text-gray-900"} h-screen flex flex-col`}>
      
      {/* Topbar */}
      <header className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-3 border-b bg-white dark:bg-gray-800 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <input
            className="text-lg sm:text-xl font-semibold outline-none bg-transparent dark:text-white"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Document"
          />
          <span className="hidden sm:inline text-sm text-gray-500 dark:text-gray-400">
            {autoSaveMsg || "All changes saved"}
          </span>
        </div>
        <div className="flex gap-2 flex-wrap mt-2 sm:mt-0">
          <button onClick={manualSave} className="px-3 py-1 bg-indigo-600 text-white rounded">Save</button>
          <PDFDownloadLink
            document={<DocumentPDF title={title} content={quillToPlainText(content)} />}
            fileName={`${title || "document"}.pdf`}
          >
            {({ loading }) => (
              <button className="px-3 py-1 border rounded dark:border-gray-600">
                {loading ? "Generating..." : "Export PDF"}
              </button>
            )}
          </PDFDownloadLink>
          <button onClick={exportMarkdown} className="px-3 py-1 border rounded dark:border-gray-600">Export MD</button>
          <button onClick={() => setShowHistory(!showHistory)} className="px-3 py-1 border rounded dark:border-gray-600">History</button>
          <button onClick={() => setDarkMode(!darkMode)} className="px-3 py-1 border rounded dark:border-gray-600">
            {darkMode ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col sm:flex-row overflow-hidden">
        {/* Editor */}
        <div className="flex-1 flex justify-center items-start p-4 sm:p-8 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-8">
            <ReactQuill
              ref={editorRef}
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              formats={formats}
              className="min-h-[70vh] dark:text-white dark:[&_.ql-editor]:text-white dark:[&_.ql-toolbar]:bg-gray-700 dark:[&_.ql-container]:bg-gray-800"
            />
          </div>
        </div>

        {/* History sidebar */}
        {showHistory && (
          <aside className="w-full sm:w-96 border-t sm:border-t-0 sm:border-l bg-white dark:bg-gray-800 p-4 sm:p-6 overflow-y-auto shadow-2xl">
            <h3 className="font-semibold text-lg mb-4 border-b pb-2">Version History</h3>
            {doc.versions.length > 0 ? (
              doc.versions.map((v, idx) => (
                <div key={idx} className="p-3 mb-3 border rounded hover:bg-gray-50 dark:hover:bg-gray-700">
                  <div className="flex justify-between text-sm">
                    {new Date(v.timestamp).toLocaleString()}
                    <button onClick={() => restoreVersion(v)} className="text-xs underline">Restore</button>
                  </div>
                  <div
                    className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mt-1"
                    dangerouslySetInnerHTML={{ __html: v.content }}
                  />
                </div>
              ))
            ) : (
              <p className="text-gray-500">No versions yet</p>
            )}
          </aside>
        )}
      </main>
    </div>
  );
}
