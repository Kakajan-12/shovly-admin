'use client';
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import Link from "next/link";
import { ChevronDownIcon, ChevronUpIcon, EyeIcon, PlusCircleIcon } from "@heroicons/react/16/solid";

interface DataItem {
    id: number;
    title_tk: string; title_en: string; title_ru: string;
    title_ja: string; title_ko: string; title_zh: string; title_ar: string;
    text_tk: string;  text_en: string;  text_ru: string;
    tour_id: number;
    tour_title_en: string;
}

interface GroupedItinerary {
    tour_id: number;
    tour_title_en: string;
    items: DataItem[];
}

const LANG_BADGES = [
    { key: 'tk', label: 'TK' },
    { key: 'en', label: 'EN' },
    { key: 'ru', label: 'RU' },
    { key: 'ja', label: 'JA' },
    { key: 'ko', label: 'KO' },
    { key: 'zh', label: 'ZH' },
    { key: 'ar', label: 'AR' },
];

const Itinerary = () => {
    const [groupedData, setGroupedData] = useState<GroupedItinerary[]>([]);
    const [expanded, setExpanded] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("auth_token");
                if (!token) return router.push("/");

                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/itinerary`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const grouped: GroupedItinerary[] = [];
                response.data.forEach((item: DataItem) => {
                    const existing = grouped.find(g => g.tour_id === item.tour_id);
                    if (existing) {
                        existing.items.push(item);
                    } else {
                        grouped.push({ tour_id: item.tour_id, tour_title_en: item.tour_title_en, items: [item] });
                    }
                });
                setGroupedData(grouped);
            } catch (err) {
                const axiosError = err as AxiosError;
                setError("Ошибка при получении данных");
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push("/");
            }
        };
        fetchData();
    }, [router]);

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Itinerary</h2>
                        <Link href="/admin/itinerary/add-itinerary" className="bg text-white py-2 px-6 rounded-md flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="w-5 h-5" />
                            <span>Add</span>
                        </Link>
                    </div>

                    {error && <div className="text-red-500 mb-4">{error}</div>}

                    <div className="bg-white rounded-xl shadow divide-y divide-gray-100">
                        {groupedData.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">No itinerary available</div>
                        ) : groupedData.map(group => (
                            <div key={group.tour_id}>
                                <button
                                    onClick={() => setExpanded(prev => prev === group.tour_id ? null : group.tour_id)}
                                    className="w-full text-left p-4 hover:bg-gray-50 flex justify-between items-center transition"
                                >
                                    <div className="text-base font-semibold text-gray-800" dangerouslySetInnerHTML={{ __html: group.tour_title_en }} />
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400">{group.items.length} days</span>
                                        {expanded === group.tour_id
                                            ? <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                                            : <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                                        }
                                    </div>
                                </button>

                                {expanded === group.tour_id && (
                                    <div className="p-4 bg-gray-50">
                                        <div className="flex flex-col gap-3">
                                            {group.items.map((item, idx) => (
                                                <div key={item.id} className="bg-white rounded-lg shadow-sm p-4 flex justify-between items-start gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-xs font-bold text-white bg-gray-400 rounded-full w-6 h-6 flex items-center justify-center shrink-0">
                                                                {idx + 1}
                                                            </span>
                                                            <div className="font-semibold text-sm truncate" dangerouslySetInnerHTML={{ __html: item.title_en }} />
                                                        </div>
                                                        <div className="text-xs text-gray-500 line-clamp-2 mb-2" dangerouslySetInnerHTML={{ __html: item.text_en }} />
                                                        {/* Language badges */}
                                                        <div className="flex flex-wrap gap-1">
                                                            {LANG_BADGES.map(({ key, label }) => {
                                                                const hasContent = !!item[`title_${key}` as keyof DataItem];
                                                                return (
                                                                    <span key={key} className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                        {label}
                                                                    </span>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    <Link
                                                        href={`/admin/itinerary/view-itinerary/${item.id}`}
                                                        className="inline-flex items-center gap-1.5 bg text-white py-1.5 px-3 rounded-lg text-sm hover:opacity-90 transition shrink-0"
                                                    >
                                                        <EyeIcon className="w-4 h-4" color="#ffffff" />
                                                        View
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Itinerary;