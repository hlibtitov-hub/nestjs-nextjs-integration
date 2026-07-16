import ChallengeForm from "@/components/ChallengeForm";
import { getChallengeById } from "@/lib/actions";
import { notFound } from "next/navigation";

export default async function EditChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let challenge;
  try {
    challenge = await getChallengeById(id);
  } catch {
    notFound();
  }
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Challenge</h1>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ChallengeForm challenge={challenge} />
      </div>
    </div>
  );
}
