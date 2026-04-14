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
    text_tk: string; text_en: string; text_ru: string;
    text_ja: string; text_ko: string; text_zh: string; text_ar: string;
    tour_id: number;
    tour_title_en: string;
}

interface GroupedInclude {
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

const Includes = () => {
    const [groupedData, setGroupedData] = useState<GroupedInclude[]>([]);
    const [expanded, setExpanded] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                if (!token) { router.push('/'); return; }

                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/includes`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const groupedMap: { [title: string]: DataItem[] } = {};
                response.data.forEach((item: DataItem) => {
                    const title = item.tour_title_en;
                    groupedMap[title] = groupedMap[title] ? [...groupedMap[title], item] : [item];
                });

                setGroupedData(Object.entries(groupedMap).map(([title, items]) => ({ tour_title_en: title, items })));
            } catch (err) {
                const axiosError = err as AxiosError;
                setError("Ошибка при получении данных");
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push("/");
            }
        };
        fetchData();
    }, [router]);

    const toggleExpand = (title: string) => setExpanded(prev => prev === title ? null : title);

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Includes</h2>
                        <Link href="/admin/includes/add-includes" className="bg text-white py-2 px-6 rounded-md flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="w-5 h-5" color="#ffffff" />
                            <span>Add Include</span>
                        </Link>
                    </div>

                    {error && <div className="text-red-500 mb-4">{error}</div>}

                    <div className="bg-white rounded-xl shadow overflow-hidden divide-y divide-gray-100">
                        {groupedData.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">No includes available</div>
                        ) : (
                            groupedData.map(group => (
                                <div key={group.tour_title_en}>
                                    <button
                                        onClick={() => toggleExpand(group.tour_title_en)}
                                        className="w-full text-left px-6 py-4 hover:bg-gray-50 flex justify-between items-center transition"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-base font-semibold text-gray-800" dangerouslySetInnerHTML={{ __html: group.tour_title_en }} />
                                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                                                {group.items.length} items
                                            </span>
                                        </div>
                                        {expanded === group.tour_title_en
                                            ? <ChevronUpIcon className="w-5 h-5 text-gray-400" />
                                            : <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                                        }
                                    </button>

                                    {expanded === group.tour_title_en && (
                                        <div className="px-6 pb-4 bg-gray-50 space-y-3">
                                            {group.items.map(item => (
                                                <div key={item.id} className="bg-white rounded-lg shadow-sm p-4 flex justify-between items-start gap-4">
                                                    <div className="flex-1">
                                                        <div className="text-sm text-gray-800 mb-2" dangerouslySetInnerHTML={{ __html: item.text_en }} />
                                                        <div className="flex flex-wrap gap-1">
                                                            {LANG_BADGES.map(({ key, label }) => {
                                                                const hasContent = !!item[`text_${key}` as keyof DataItem];
                                                                return (
                                                                    <span key={key} className={`text-xs px-2 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                        {label}
                                                                    </span>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    <Link href={`/admin/includes/view-includes/${item.id}`} className="inline-flex items-center gap-1.5 bg text-white py-1.5 px-4 rounded-lg text-sm hover:opacity-90 transition shrink-0">
                                                        <EyeIcon className="w-4 h-4" color="#ffffff" />
                                                        View
                                                    </Link>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Includes;