'use client'
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import Link from "next/link";
import { EyeIcon, PlusCircleIcon } from "@heroicons/react/16/solid";

type TourType = {
    id: string;
    type_tk: string; type_en: string; type_ru: string;
    type_ja: string; type_ko: string; type_zh: string; type_ar: string;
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

const TourTypes = () => {
    const [types, setTypes] = useState<TourType[]>([]);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchTypes = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                if (!token) { router.push('/'); return; }
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-types`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setTypes(response.data);
            } catch (err) {
                const axiosError = err as AxiosError;
                setError("Ошибка при получении данных");
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push("/");
            }
        };
        fetchTypes();
    }, [router]);

    if (error) return <div>{error}</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Tour Types</h2>
                        <Link href="/admin/tour-types/add-tour-type" className="bg text-white py-2 px-6 rounded-md cursor-pointer flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="size-5" color="#ffffff" />
                            <span>Add Type</span>
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow overflow-hidden">
                        <table className="min-w-full">
                            <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type (TK)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type (EN)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Languages</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {types.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-400">No tour types available</td>
                                </tr>
                            ) : (
                                types.map((type) => (
                                    <tr key={type.id} className="hover:bg-gray-50 transition">
                                        <td className="py-3 px-4 text-sm text-gray-800">{type.type_tk}</td>
                                        <td className="py-3 px-4 text-sm text-gray-800">{type.type_en}</td>
                                        <td className="py-3 px-4">
                                            <div className="flex flex-wrap gap-1">
                                                {LANG_BADGES.map(({ key, label }) => {
                                                    const hasContent = !!type[`type_${key}` as keyof TourType];
                                                    return (
                                                        <span key={key} className={`text-xs px-2 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                {label}
                                                            </span>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Link href={`/admin/tour-types/view-tour-type/${type.id}`} className="inline-flex items-center gap-1.5 bg text-white py-1.5 px-4 rounded-lg text-sm hover:opacity-90 transition">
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

export default TourTypes;