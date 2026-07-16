import ChallengeForm from "@/components/ChallengeForm";

export default function NewChallengePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Challenge</h1>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <ChallengeForm />
      </div>
    </div>
  );
}
