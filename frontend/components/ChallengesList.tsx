"use client";

import { Challenge, deleteChallenge } from "@/lib/actions";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const LEVEL_COLORS: Record<string, string> = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  hard: "bg-red-100 text-red-700",
};

export default function ChallengesList({ challenges }: { challenges: Challenge[] }) {
  const router = useRouter();

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await deleteChallenge(id);
      toast.success(`"${title}" deleted`);
      router.refresh();
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (challenges.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400 text-sm">
        No challenges yet. Click <strong>New Challenge</strong> to create one.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-5 py-3 font-medium text-gray-500">#</th>
            <th className="text-left px-5 py-3 font-medium text-gray-500">Title</th>
            <th className="text-left px-5 py-3 font-medium text-gray-500">Category</th>
            <th className="text-left px-5 py-3 font-medium text-gray-500">Level</th>
            <th className="text-left px-5 py-3 font-medium text-gray-500">Tests</th>
            <th className="text-right px-5 py-3 font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          {challenges.map((c, i) => (
            <tr key={c.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition">
              <td className="px-5 py-3 text-gray-400">{i + 1}</td>
              <td className="px-5 py-3 font-medium text-gray-900">{c.title}</td>
              <td className="px-5 py-3 text-gray-500 capitalize">{c.category}</td>
              <td className="px-5 py-3">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${LEVEL_COLORS[c.level] ?? "bg-gray-100 text-gray-600"}`}>
                  {c.level}
                </span>
              </td>
              <td className="px-5 py-3 text-gray-500">{c.tests?.length ?? 0}</td>
              <td className="px-5 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link href={`/dashboard/challenges/${c.id}/edit`}
                    className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleDelete(c.id!, c.title)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
