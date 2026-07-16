"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axios from "axios";

const schema = z.object({
  firstName: z.string().min(2, "Min 2 characters"),
  lastName: z.string().min(2, "Min 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Min 6 characters"),
});
type FormData = z.infer<typeof schema>;

export default function SignUpPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    try {
      await axios.post("/api/auth/signup", data);
      router.push("/sign-in");
    } catch (err) {
      setServerError(
        axios.isAxiosError(err)
          ? err.response?.data?.message ?? "Signup failed"
          : "Signup failed",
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
          <p className="text-indigo-200 text-sm">Start managing challenges and growing your skills.</p>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input
                  {...register("firstName")}
                  type="text"
                  placeholder="First Name"
                  className="w-full p-3 rounded-lg bg-indigo-950 text-white placeholder-gray-300 outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <input
                  {...register("lastName")}
                  type="text"
                  placeholder="Last Name"
                  className="w-full p-3 rounded-lg bg-indigo-950 text-white placeholder-gray-300 outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>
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
              {isSubmitting ? "Creating..." : "Sign Up"}
            </button>
            <p className="text-sm text-gray-600 text-center">
              Already have an account?{" "}
              <Link href="/sign-in" className="text-blue-500 hover:underline">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
