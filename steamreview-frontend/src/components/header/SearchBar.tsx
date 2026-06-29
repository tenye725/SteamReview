"use client";

import { useRouter } from "next/navigation";
import {useState} from "react";

export default function SearchBar() {
    const router = useRouter();
    const [searchText, setSearchText] = useState<string>(() => {
        if (typeof window === "undefined") return "";
        return localStorage.getItem("searchText") ?? "";
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const term = (form.elements.namedItem("term") as HTMLInputElement).value;
        if (term.trim()) {
            localStorage.setItem("searchText", term.trim());
            router.push(`/search?term=${encodeURIComponent(term.trim())}`);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden flex-grow max-w-2xl shadow-inner">
            <input
                type="text"
                name="term"
                placeholder="게임 이름을 검색하세요..."
                className="flex-1 px-4 py-2 outline-none bg-white text-gray-800 placeholder-gray-400"
                defaultValue={searchText ?? ""}
                required
            />
            <button type="submit" className="px-4 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 transition border-l border-gray-300 cursor-pointer">
                🔍
            </button>
        </form>
    );
}