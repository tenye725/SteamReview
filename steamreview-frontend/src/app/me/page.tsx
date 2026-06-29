'use client';

import { useState } from 'react';
import Header from "../../components/header/Header";
import MyInfoPage from "./MyInfoPage";
import MyCommentsPage from "./MyCommentsPage";

export default function MyPage() {
    const [activeTab, setActiveTab] = useState<'info' | 'comments'>('info');

    return (
        <>
            <Header />
            <main className="flex justify-center p-10">
                <div className="w-full max-w-4xl">
                    <h1 className="text-3xl font-bold mb-8">마이 페이지</h1>
                    <div className="flex border-b border-gray-200 mb-8">
                        <button
                          onClick={() => setActiveTab('info')}
                          className={`px-6 py-3 font-bold ${activeTab === 'info' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'} cursor-pointer`}
                        >내 정보</button>
                        <button
                          onClick={() => setActiveTab('comments')}
                          className={`px-6 py-3 font-bold ${activeTab === 'comments' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'} cursor-pointer`}
                        >내 댓글</button>
                    </div>
                    {activeTab === 'info' ? <MyInfoPage /> : <MyCommentsPage />}
                </div>
            </main>
        </>
    );
}