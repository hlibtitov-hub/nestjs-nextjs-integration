"use client";

import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { setLanguage } from "@/store/editorSlice";
import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

type Lang = "javascript" | "python";
const LANGS: { value: Lang; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
];

export default function LanguageMenu() {
  const dispatch = useDispatch();
  const language = useSelector((s: RootState) => s.editor.language);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white hover:bg-gray-50">
        {LANGS.find(l => l.value === language)?.label}
        <ChevronDown className="w-3 h-3 text-gray-400" />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[130px]">
          {LANGS.map(l => (
            <button key={l.value} type="button"
              onClick={() => { dispatch(setLanguage(l.value)); setOpen(false); }}
              className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg ${language === l.value ? "text-indigo-600 font-semibold" : "text-gray-700"}`}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
