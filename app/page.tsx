"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  Trash2,
  Edit3,
  X,
  Save,
  StickyNote,
  Clock,
  Command,
  Sparkles
} from "lucide-react";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  color: string;
}

const COLORS = [
  { bg: "bg-white", border: "border-gray-200", accent: "bg-gray-500" },
  { bg: "bg-amber-50", border: "border-amber-200", accent: "bg-amber-500" },
  { bg: "bg-emerald-50", border: "border-emerald-200", accent: "bg-emerald-500" },
  { bg: "bg-blue-50", border: "border-blue-200", accent: "bg-blue-500" },
  { bg: "bg-purple-50", border: "border-purple-200", accent: "bg-purple-500" },
  { bg: "bg-rose-50", border: "border-rose-200", accent: "bg-rose-500" },
];

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", content: "" });

  // Load notes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("quick-notes-v2");
    if (saved) {
      const parsed = JSON.parse(saved);
      setNotes(parsed.map((n: Note) => ({
        ...n,
        createdAt: new Date(n.createdAt),
        updatedAt: new Date(n.updatedAt)
      })));
    }
  }, []);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem("quick-notes-v2", JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }, [notes, searchQuery]);

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: "新筆記",
      content: "",
      createdAt: new Date(),
      updatedAt: new Date(),
      color: Math.floor(Math.random() * COLORS.length).toString()
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
    setIsEditing(true);
    setEditForm({ title: newNote.title, content: newNote.content });
  };

  const updateNote = () => {
    if (!selectedNoteId) return;

    setNotes(notes.map(n =>
      n.id === selectedNoteId
        ? {
            ...n,
            title: editForm.title || "無標題",
            content: editForm.content,
            updatedAt: new Date()
          }
        : n
    ));
    setIsEditing(false);
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    if (selectedNoteId === id) {
      setSelectedNoteId(null);
      setIsEditing(false);
    }
  };

  const startEditing = () => {
    if (!selectedNote) return;
    setEditForm({ title: selectedNote.title, content: selectedNote.content });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    if (selectedNote?.title === "新筆記" && !selectedNote.content) {
      deleteNote(selectedNote.id);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="h-screen bg-[#f5f5f7] flex overflow-hidden font-sans">
      {/* Sidebar - Note List */}
      <div className="w-80 bg-white/80 backdrop-blur-xl border-r border-gray-200/50 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                <StickyNote className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-gray-800 text-lg">Notes</span>
            </div>
            <button
              onClick={createNote}
              className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center hover:bg-gray-800 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索筆記..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-100/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">{searchQuery ? "未找到相關筆記" : "開始創建你的第一條筆記"}</p>
            </div>
          ) : (
            <div className="p-3 space-y-1">
              {filteredNotes.map((note) => {
                const color = COLORS[parseInt(note.color) || 0];
                const isSelected = selectedNoteId === note.id;

                return (
                  <div
                    key={note.id}
                    onClick={() => {
                      setSelectedNoteId(note.id);
                      setIsEditing(false);
                    }}
                    className={`
                      group relative p-4 rounded-2xl cursor-pointer transition-all duration-200
                      ${isSelected
                        ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/20 scale-[1.02]'
                        : `hover:bg-gray-50 ${color.bg} border ${color.border}`
                      }
                    `}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className={`font-semibold text-sm line-clamp-1 ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                        {note.title || "無標題"}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNote(note.id);
                        }}
                        className={`
                          opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all
                          ${isSelected ? 'hover:bg-white/20' : 'hover:bg-red-100 text-red-500'}
                        `}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className={`text-xs line-clamp-2 mb-2 ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                      {note.content || "沒有內容..."}
                    </p>
                    <div className={`flex items-center gap-1 text-xs ${isSelected ? 'text-gray-400' : 'text-gray-400'}`}>
                      <Clock className="w-3 h-3" />
                      {formatDate(note.updatedAt)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="p-4 border-t border-gray-200/50 text-xs text-gray-500">
          共 {notes.length} 條筆記
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-white/50 backdrop-blur-sm">
        {selectedNote ? (
          <>
            {/* Toolbar */}
            <div className="h-16 border-b border-gray-200/50 flex items-center justify-between px-6 bg-white/50">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Command className="w-4 h-4" />
                <span>最後編輯: {formatDate(selectedNote.updatedAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <button
                    onClick={startEditing}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 text-sm font-medium"
                  >
                    <Edit3 className="w-4 h-4" />
                    編輯
                  </button>
                ) : (
                  <>
                    <button
                      onClick={cancelEditing}
                      className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-all text-sm font-medium"
                    >
                      <X className="w-4 h-4" />
                      取消
                    </button>
                    <button
                      onClick={updateNote}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 text-sm font-medium"
                    >
                      <Save className="w-4 h-4" />
                      保存
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Editor */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-3xl mx-auto p-8">
                {isEditing ? (
                  <div className="space-y-6">
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      placeholder="標題"
                      className="w-full text-4xl font-bold text-gray-800 placeholder:text-gray-300 bg-transparent focus:outline-none"
                      autoFocus
                    />
                    <textarea
                      value={editForm.content}
                      onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                      placeholder="開始寫作..."
                      className="w-full h-[calc(100vh-280px)] text-lg text-gray-600 placeholder:text-gray-300 bg-transparent focus:outline-none resize-none leading-relaxed"
                    />
                  </div>
                ) : (
                  <div className="space-y-6">
                    <h1 className="text-4xl font-bold text-gray-800">
                      {selectedNote.title || "無標題"}
                    </h1>
                    <div className="prose prose-lg max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                      {selectedNote.content || (
                        <span className="text-gray-300 italic">點擊「編輯」開始寫作...</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <StickyNote className="w-12 h-12 text-gray-400" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">選擇或創建筆記</h2>
              <p className="text-gray-500 mb-6">點擊左側列表查看筆記，或使用按鈕創建新筆記</p>
              <button
                onClick={createNote}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-all hover:scale-105 active:scale-95 font-medium"
              >
                <Plus className="w-5 h-5" />
                創建新筆記
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
