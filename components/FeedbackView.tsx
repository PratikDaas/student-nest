'use client';

import React, { useState } from 'react';
import { useData } from '@/lib/DataContext';
import {
  MessageSquare,
  Star,
  Send,
  CheckCircle2,
  Copy,
  Sparkles,
} from 'lucide-react';

export const FeedbackView: React.FC = () => {
  const { showToast } = useData();

  const [rating, setRating] = useState<number>(5);
  const [category, setCategory] = useState<string>('feature');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Save locally or provide simulated response
    setSubmitted(true);
    showToast('Feedback submitted locally! Thank you for sharing.', 'success');
  };

  const handleCopyFeedback = () => {
    const text = `Student Nest Feedback:\nRating: ${rating}/5 Stars\nCategory: ${category}\nTopic: ${subject}\nMessage:\n${message}`;
    navigator.clipboard.writeText(text);
    showToast('Feedback formatted text copied to clipboard', 'info');
  };

  return (
    <div className="space-y-6 max-w-2xl pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          <span>Student Feedback & Suggestions</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Have an idea for a new student tool or an improvement to the existing 14 tools? We&apos;d love to hear from you.
        </p>
      </div>

      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-8 text-center dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            Feedback Received!
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Thank you for your valuable input. Since Student Nest is an offline-first app without cloud tracking, you can also copy your message to share with project developers directly.
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={handleCopyFeedback}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Feedback Text</span>
            </button>
            <button
              onClick={() => {
                setSubmitted(false);
                setMessage('');
                setSubject('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <span>Submit Another Note</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Star Rating */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                How would you rate your experience with Student Nest?
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        rating >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 ml-2">
                  {rating === 5
                    ? 'Outstanding (5/5)'
                    : rating === 4
                    ? 'Very Good (4/5)'
                    : rating === 3
                    ? 'Average (3/5)'
                    : 'Needs Improvement'}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="feature">Feature Request or Tool Suggestion</option>
                <option value="bug">Bug Report / Something isn&apos;t working</option>
                <option value="design">Design & Visual Feedback</option>
                <option value="general">General Praise / Encouragement</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Add dark mode timetable export"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Feedback Details *
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you like or how we can make Student Nest even better for school and college students..."
                className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Feedback</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
