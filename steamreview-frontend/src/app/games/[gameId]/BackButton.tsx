"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="font-semibold text-blue-500 hover:text-blue-600 mb-4 cursor-pointer"
    >
      ⇐ 뒤로가기
    </button>
  );
}