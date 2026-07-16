"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setCredentials } from "@/store/authSlice";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Min 6 characters"),
});
type FormData = z.infer<typeof schema>;

export default function SignInPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    try {
      const res = await axios.post("/api/auth/signin", data);
      dispatch(setCredentials({ token: res.data.token, user: res.data.user }));
      router.push("/dashboard/challenges");
    } catch (err) {
      setServerError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ?? "Invalid credentials"
          : "Invalid credentials",
      );
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — image panel */}
      <div className="hidden md:flex w-1/2 relative bg-indigo-950 flex-col justify-end p-12">
        <Image src="/img/coding.png" alt="coding" fill className="object-cover opacity-70" />
        <div className="relative z-10">
          <h2 className="text-white text-3xl font-bold mb-2">Join Coders Now!</h2>
          <p className="text-indigo-200 text-sm">Manage coding challenges and level up your skills.</p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex w-full md:w-1/2 items-center justify-center px-6 py-12 bg-gray-100">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-purple-600 text-center mb-6">Join Coders Now!</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {serverError && (
              <p className="text-red-500 text-sm text-center bg-red-50 rounded-lg py-2">{serverError}</p>
            )}
            <div>
              <input
                {...register("email")}
                type="email"
                placeholder="Email"
                className="w-full p-3 rounded-lg bg-indigo-950 text-white placeholder-gray-300 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <input
                {...register("password")}
                type="password"
                placeholder="Password"
                className="w-full p-3 rounded-lg bg-indigo-950 text-white placeholder-gray-300 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full p-3 rounded-lg bg-blue-500 text-white font-semibold hover:bg-blue-600 transition disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>
            <p className="text-sm text-gray-600 text-center">
              New to CodeCLA?{" "}
              <Link href="/sign-up" className="text-blue-500 hover:underline">Signup</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
