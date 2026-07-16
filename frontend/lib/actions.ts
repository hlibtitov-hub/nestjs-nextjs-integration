"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { nestApi, getErrorMessage } from "./http";

export type TestCase = {
  type: string;
  name: string;
  value: string;
  output: string;
  weight: number;
};

export type Challenge = {
  id?: string;
  title: string;
  category: string;
  level: string;
  description: string;
  functionName: string;
  starterCode: string;
  language?: "javascript" | "python";
  tests: TestCase[];
};

type NestTestCase = {
  weight: number;
  inputs?: { name: string; value: unknown }[];
  expectedOutput: unknown;
};

type NestChallenge = {
  _id: string;
  title: string;
  category: string;
  description: string;
  difficulty: "Easy" | "Moderate" | "Hard";
  code: {
    functionName: string;
    snippets: { language: "js" | "py"; content: string }[];
  };
  testCases: NestTestCase[];
};

const LEVEL_TO_DIFFICULTY: Record<string, "Easy" | "Moderate" | "Hard"> = {
  easy: "Easy",
  medium: "Moderate",
  hard: "Hard",
};
const DIFFICULTY_TO_LEVEL: Record<string, string> = {
  Easy: "easy",
  Moderate: "medium",
  Hard: "hard",
};
const LANG_TO_CODE: Record<string, "js" | "py"> = {
  javascript: "js",
  python: "py",
};

async function authHeaders() {
  const store = await cookies();
  const token = store.get("token")?.value;
  if (!token) throw new Error("Not authenticated");
  return { Authorization: `Bearer ${token}` };
}

function toNestPayload(data: Challenge) {
  return {
    title: data.title,
    category: data.category,
    description: data.description,
    difficulty: LEVEL_TO_DIFFICULTY[data.level] ?? "Easy",
    code: {
      functionName: data.functionName,
      snippets: [
        {
          language: LANG_TO_CODE[data.language ?? "javascript"],
          content: data.starterCode,
        },
      ],
    },
    testCases: data.tests.map((t) => ({
      weight: t.weight,
      inputs: [{ name: t.name || "input", value: t.value }],
      expectedOutput: t.output,
    })),
  };
}

function fromNestChallenge(c: NestChallenge): Challenge {
  const snippet = c.code.snippets[0];
  return {
    id: c._id,
    title: c.title,
    category: c.category,
    level: DIFFICULTY_TO_LEVEL[c.difficulty] ?? "easy",
    description: c.description,
    functionName: c.code.functionName,
    starterCode: snippet?.content ?? "",
    tests: c.testCases.map((tc) => ({
      type: "equal",
      name: tc.inputs?.[0]?.name ?? "",
      value: String(tc.inputs?.[0]?.value ?? ""),
      output: String(tc.expectedOutput ?? ""),
      weight: tc.weight,
    })),
  };
}

export async function getChallenges(): Promise<Challenge[]> {
  try {
    const headers = await authHeaders();
    const { data } = await nestApi.get<NestChallenge[]>("/challenges", { headers });
    return data.map(fromNestChallenge);
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}

export async function getChallengeById(id: string): Promise<Challenge> {
  try {
    const headers = await authHeaders();
    const { data } = await nestApi.get<NestChallenge>(`/challenges/${id}`, { headers });
    return fromNestChallenge(data);
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}

export async function createChallenge(data: Challenge) {
  try {
    const headers = await authHeaders();
    const res = await nestApi.post("/challenges", toNestPayload(data), { headers });
    revalidatePath("/dashboard/challenges");
    return fromNestChallenge(res.data);
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}

export async function updateChallenge(id: string, data: Challenge) {
  try {
    const headers = await authHeaders();
    const res = await nestApi.patch(`/challenges/${id}`, toNestPayload(data), { headers });
    revalidatePath("/dashboard/challenges");
    revalidatePath(`/dashboard/challenges/${id}/edit`);
    return fromNestChallenge(res.data);
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}

export async function deleteChallenge(id: string) {
  try {
    const headers = await authHeaders();
    await nestApi.delete(`/challenges/${id}`, { headers });
    revalidatePath("/dashboard/challenges");
  } catch (err) {
    throw new Error(getErrorMessage(err));
  }
}
