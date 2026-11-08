'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useData } from '@/lib/DataContext';
import { AcademicFile, FileCategory } from '@/lib/types';
import {
  FolderOpen,
  Upload,
  Download,
  Trash2,
  Edit2,
  Eye,
  FileText,
  Image as ImageIcon,
  File,
  AlertCircle,
  HardDrive,
  X,
  Search,
} from 'lucide-react';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const FileManager: React.FC = () => {
  const { files, subjects, saveFile, deleteFile, showToast } = useData();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewFile, setPreviewFile] = useState<AcademicFile | null>(null);

  // Rename Modal
  const [renamingFile, setRenamingFile] = useState<AcademicFile | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Upload modal / trigger
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadCategory, setUploadCategory] = useState<FileCategory>('lecture_notes');
  const [uploadSubjectId, setUploadSubjectId] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const categories: { id: FileCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Documents' },
    { id: 'lecture_notes', label: 'Lecture Notes' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'past_papers', label: 'Past Papers' },
    { id: 'syllabi', label: 'Syllabi' },
    { id: 'research', label: 'Research Papers' },
    { id: 'other', label: 'Other Documents' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.size > MAX_FILE_SIZE) {
      showToast('File exceeds maximum 5 MB limit. Please choose a smaller file.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const newFile: AcademicFile = {
        id: 'file-' + Math.random().toString(36).substring(2, 9),
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type || 'application/octet-stream',
        category: uploadCategory,
        subjectId: uploadSubjectId || undefined,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      };

      await saveFile(newFile);
      setIsUploadModalOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      showToast('Error reading file for local storage.', 'error');
    };

    reader.readAsDataURL(selectedFile);
  };

  const handleDownload = (file: AcademicFile) => {
    const link = document.createElement('a');
    link.href = file.dataUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(`Downloading "${file.name}"`, 'info');
  };

  const handleSaveRename = async () => {
    if (!renamingFile || !renameValue.trim()) return;
    const updated = { ...renamingFile, name: renameValue.trim() };
    await saveFile(updated);
    setRenamingFile(null);
  };

  // Filtered files
  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      if (activeCategory !== 'all' && f.category !== activeCategory) return false;
      if (searchQuery.trim() && !f.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    }).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  }, [files, activeCategory, searchQuery]);

  // Total storage footprint in MB
  const totalSizeBytes = useMemo(() => {
    return files.reduce((acc, f) => acc + f.size, 0);
  }, [files]);
  const totalSizeMB = (totalSizeBytes / (1024 * 1024)).toFixed(2);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            <span>Academic Document & File Manager</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Store lecture slides, cheatsheets, syllabi and PDFs locally in IndexedDB (Max 5 MB / file).
          </p>
        </div>

        <button
          onClick={() => {
            setUploadSubjectId(subjects[0]?.id || '');
            setIsUploadModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-98 transition"
        >
          <Upload className="h-4 w-4" />
          <span>Upload File</span>
        </button>
      </div>

      {/* Storage footprint bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              IndexedDB Local Browser Storage
            </div>
            <div className="text-[11px] text-slate-500">
              {files.length} files stored locally • {totalSizeMB} MB used (Safe client storage)
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          Max file size: <span className="font-semibold text-slate-700 dark:text-slate-300">5 MB</span>
        </div>
      </div>

      {/* Categories & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Categories scrollable */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeCategory === c.id
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-56">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="w-full rounded-xl bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Files List / Grid */}
      {filteredFiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <FolderOpen className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
            No files in this folder
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
            Upload course lecture notes, past exam papers, or assignment guidelines for offline access.
          </p>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Document</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFiles.map((file) => {
            const subject = subjects.find((s) => s.id === file.subjectId);
            const isImage = file.type.startsWith('image/');
            const isPdf = file.type.includes('pdf');

            return (
              <div
                key={file.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {isImage ? (
                          <ImageIcon className="h-4 w-4 text-emerald-600" />
                        ) : isPdf ? (
                          <FileText className="h-4 w-4 text-rose-600" />
                        ) : (
                          <File className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate" title={file.name}>
                          {file.name}
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          {formatFileSize(file.size)} • {file.category.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 shrink-0">
                      <button
                        onClick={() => {
                          setRenamingFile(file);
                          setRenameValue(file.name);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                        title="Rename file"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteFile(file.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                        title="Delete file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {subject && (
                    <span className="mt-2 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      {subject.code || subject.name}
                    </span>
                  )}

                  {/* Thumbnail / Preview Thumbnail */}
                  {isImage && (
                    <div className="mt-3 overflow-hidden rounded-xl bg-slate-50 h-28 flex items-center justify-center dark:bg-slate-800">
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-[11px]">
                  <span className="text-slate-400">
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPreviewFile(file)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => handleDownload(file)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                    >
                      <Download className="h-3 w-3" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload File Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setIsUploadModalOpen(false)} />
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Upload Academic Document
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Document Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as FileCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="lecture_notes">Lecture Notes</option>
                  <option value="assignments">Assignment Specs / Rubric</option>
                  <option value="past_papers">Past Papers & Exams</option>
                  <option value="syllabi">Course Syllabus</option>
                  <option value="research">Research / Reading</option>
                  <option value="other">Other Reference</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject Course
                </label>
                <select
                  value={uploadSubjectId}
                  onChange={(e) => setUploadSubjectId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">General Academic Document</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code ? `${s.code} - ${s.name}` : s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-6 text-center hover:border-blue-500 hover:bg-blue-50/20 dark:border-slate-700 dark:bg-slate-800/40 transition"
              >
                <Upload className="mx-auto h-8 w-8 text-blue-600 dark:text-blue-400" />
                <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                  Click to select file from your device
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  PDF, DOCX, TXT, PNG, JPG (Maximum 5 MB)
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setPreviewFile(null)} />
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
              <div className="truncate">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {previewFile.name}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {formatFileSize(previewFile.size)} • {previewFile.type}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(previewFile)}
                  className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 flex items-center justify-center min-h-[300px]">
              {previewFile.type.startsWith('image/') ? (
                <img
                  src={previewFile.dataUrl}
                  alt={previewFile.name}
                  className="max-h-[60vh] max-w-full rounded-lg object-contain"
                />
              ) : previewFile.type.includes('pdf') ? (
                <iframe
                  src={previewFile.dataUrl}
                  title={previewFile.name}
                  className="w-full h-[60vh] rounded-lg border border-slate-200 dark:border-slate-800"
                />
              ) : previewFile.type.startsWith('text/') ? (
                <iframe
                  src={previewFile.dataUrl}
                  title={previewFile.name}
                  className="w-full h-[50vh] rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950"
                />
              ) : (
                <div className="text-center p-8">
                  <File className="mx-auto h-12 w-12 text-slate-400" />
                  <p className="mt-3 text-xs text-slate-500">
                    Preview not directly renderable in browser for this file type.
                  </p>
                  <button
                    onClick={() => handleDownload(previewFile)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download File</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renamingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="fixed inset-0 -z-10" onClick={() => setRenamingFile(null)} />
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Rename File</h3>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRenamingFile(null)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRename}
                className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Rename
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
