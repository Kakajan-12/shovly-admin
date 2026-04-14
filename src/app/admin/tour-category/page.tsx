'use client'
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import Link from "next/link";
import { EyeIcon, PlusCircleIcon } from "@heroicons/react/16/solid";

type DataItem = {
    id: string;
    cat_tk: string; cat_en: string; cat_ru: string;
    cat_ja: string; cat_ko: string; cat_zh: string; cat_ar: string;
};

const LANG_BADGES = [
    { key: 'tk', label: 'TK' },
    { key: 'en', label: 'EN' },
    { key: 'ru', label: 'RU' },
    { key: 'ja', label: 'JA' },
    { key: 'ko', label: 'KO' },
    { key: 'zh', label: 'ZH' },
    { key: 'ar', label: 'AR' },
];

const TourCategory = () => {
    const [cats, setCats] = useState<DataItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                if (!token) { router.push('/'); return; }
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-category`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setCats(response.data);
            } catch (err) {
                const axiosError = err as AxiosError;
                setError("Ошибка при получении данных");
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push("/");
            }
        };
        fetchData();
    }, [router]);

    if (error) return <div>{error}</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Tour Categories</h2>
                        <Link href="/admin/tour-category/add-tour-category" className="bg text-white py-2 px-6 rounded-md cursor-pointer flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="size-5" color="#ffffff" />
                            <span>Add Category</span>
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow overflow-hidden">
                        <table className="min-w-full">
                            <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category (TK)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category (EN)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Languages</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {cats.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400">No categories available</td>
                                </tr>
                            ) : (
                                cats.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-gray-50 transition">
                                        <td className="py-3 px-4 text-sm text-gray-800">{cat.cat_tk}</td>
                                        <td className="py-3 px-4 text-sm text-gray-800">{cat.cat_en}</td>
                                        <td className="py-3 px-4">
                                            <div className="flex flex-wrap gap-1">
                                                {LANG_BADGES.map(({ key, label }) => {
                                                    const hasContent = !!cat[`cat_${key}` as keyof DataItem];
                                                    return (
                                                        <span key={key} className={`text-xs px-2 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                {label}
                                                            </span>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Link href={`/admin/tour-category/view-tour-category/${cat.id}`} className="inline-flex items-center gap-1.5 bg text-white py-1.5 px-4 rounded-lg text-sm hover:opacity-90 transition">
                                                <EyeIcon className="w-4 h-4" color="#ffffff" />
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TourCategory;