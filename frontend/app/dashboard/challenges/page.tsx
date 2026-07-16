import { getChallenges } from "@/lib/actions";
import ChallengesList from "@/components/ChallengesList";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function ChallengesPage() {
  let challenges: Awaited<ReturnType<typeof getChallenges>> = [];
  try {
    challenges = await getChallenges();
  } catch (e) {
    console.error("❌ Failed to fetch challenges:", e);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Challenges</h1>
          <p className="text-sm text-gray-500 mt-0.5">{challenges.length} total</p>
        </div>
        <Link
          href="/dashboard/challenges/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4" />
          New Challenge
        </Link>
      </div>
      <ChallengesList challenges={challenges} />
    </div>
  );
}
