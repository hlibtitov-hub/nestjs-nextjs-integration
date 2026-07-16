"use client";

import "easymde/dist/easymde.min.css";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { createChallenge, updateChallenge, Challenge } from "@/lib/actions";
import LanguageMenu from "./LanguageMenu";
import FontSizeMenu from "./FontSizeMenu";
import { useCallback, useMemo, useEffect, useState } from "react";
import type { Extension } from "@codemirror/state";

const SimpleMDE = dynamic(() => import("react-simplemde-editor"), { ssr: false });
const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), { ssr: false });

const testSchema = z.object({
  type: z.string().min(1),
  name: z.string().min(1, "Required"),
  value: z.string().min(1, "Required"),
  output: z.string().min(1, "Required"),
  weight: z.coerce.number().min(0).max(1),
});

const schema = z.object({
  title: z.string().min(2, "Min 2 characters"),
  category: z.string().min(1),
  level: z.string().min(1),
  description: z.string().min(1, "Description required"),
  functionName: z.string().min(1, "Function name required"),
  starterCode: z.string().min(1, "Code required"),
  tests: z.array(testSchema),
});
type FormData = z.infer<typeof schema>;

const CATEGORIES = ["algorithms", "strings", "arrays", "objects", "math", "recursion", "other"];
const LEVELS = ["easy", "medium", "hard"];

export default function ChallengeForm({ challenge }: { challenge?: Challenge }) {
  const { language, fontSize } = useSelector((s: RootState) => s.editor);
  const router = useRouter();
  const [extensions, setExtensions] = useState<Extension[]>([]);

  const { register, handleSubmit, setValue, watch, control, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: challenge?.title ?? "",
      category: challenge?.category ?? "algorithms",
      level: challenge?.level ?? "easy",
      description: challenge?.description ?? "",
      functionName: challenge?.functionName ?? "",
      starterCode: challenge?.starterCode ?? "function solution() {\n  // your code here\n}",
      tests: challenge?.tests ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "tests" });
  const description = watch("description");
  const starterCode = watch("starterCode");

  // Load CodeMirror language extension
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (language === "python") {
        const { python } = await import("@codemirror/lang-python");
        if (!cancelled) setExtensions([python()]);
      } else {
        const { javascript } = await import("@codemirror/lang-javascript");
        if (!cancelled) setExtensions([javascript()]);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [language]);

  const onDescriptionChange = useCallback((val: string) => setValue("description", val), [setValue]);

  const mdeOptions = useMemo(() => ({
    spellChecker: false,
    minHeight: "150px",
    maxHeight: "220px",
    toolbar: ["bold", "italic", "heading", "|", "code", "quote", "|", "preview"] as string[],
  }), []);

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, language };
      if (challenge?.id) {
        await updateChallenge(challenge.id, payload);
        toast.success("Challenge updated!");
      } else {
        await createChallenge(payload);
        toast.success("Challenge created!");
      }
      router.push("/dashboard/challenges");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-6">
        {/* ── LEFT COLUMN ─────────────────────────── */}
        <div className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input {...register("title")} placeholder="e.g. Sum of Two Numbers"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select {...register("category")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white capitalize">
              {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </div>

          {/* Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
            <select {...register("level")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white capitalize">
              {LEVELS.map(l => <option key={l} value={l} className="capitalize">{l}</option>)}
            </select>
          </div>

          {/* Description — Markdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Markdown)</label>
            <SimpleMDE value={description} onChange={onDescriptionChange} options={mdeOptions} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
        </div>

        {/* ── RIGHT COLUMN ────────────────────────── */}
        <div className="space-y-5">
          {/* Function Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Function Name</label>
            <input {...register("functionName")} placeholder="e.g. twoSum"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
            {errors.functionName && <p className="text-red-500 text-xs mt-1">{errors.functionName.message}</p>}
          </div>

          {/* Starter Code — CodeMirror */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">Starter Code</label>
              <div className="flex gap-2">
                <LanguageMenu />
                <FontSizeMenu />
              </div>
            </div>
            <div className="border border-gray-300 rounded-lg overflow-hidden">
              <CodeMirror
                value={starterCode}
                height="200px"
                extensions={extensions}
                onChange={(v) => setValue("starterCode", v)}
                style={{ fontSize: `${fontSize}px` }}
              />
            </div>
            {errors.starterCode && <p className="text-red-500 text-xs mt-1">{errors.starterCode.message}</p>}
          </div>

          {/* Test Cases */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Test Cases</label>
              <button type="button"
                onClick={() => append({ type: "equal", name: "", value: "", output: "", weight: 1 })}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium">
                <Plus className="w-3.5 h-3.5" /> Add Test
              </button>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {fields.map((field, index) => (
                <div key={field.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-400">Test #{index + 1}</span>
                    <button type="button" onClick={() => remove(index)}
                      className="text-gray-400 hover:text-red-500 transition">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gray-500">Type</label>
                      <select {...register(`tests.${index}.type`)}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-xs bg-white">
                        <option value="equal">equal</option>
                        <option value="notEqual">notEqual</option>
                        <option value="deepEqual">deepEqual</option>
                        <option value="throws">throws</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Weight</label>
                      <input {...register(`tests.${index}.weight`)} type="number" min={0} max={1} step={0.1}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Name</label>
                    <input {...register(`tests.${index}.name`)} placeholder="e.g. sum(1, 2)"
                      className="w-full border border-gray-300 rounded px-2 py-1 text-xs" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Value (expression)</label>
                    <input {...register(`tests.${index}.value`)} placeholder="e.g. sum(1, 2)"
                      className="w-full border border-gray-300 rounded px-2 py-1 text-xs" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Expected Output</label>
                    <input {...register(`tests.${index}.output`)} placeholder="e.g. 3"
                      className="w-full border border-gray-300 rounded px-2 py-1 text-xs" />
                  </div>
                </div>
              ))}
              {fields.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">No tests yet. Click Add Test.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
        <button type="button" onClick={() => router.push("/dashboard/challenges")}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting}
          className="px-6 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-60">
          {isSubmitting ? "Saving..." : challenge?.id ? "Update Challenge" : "Create Challenge"}
        </button>
      </div>
    </form>
  );
}
