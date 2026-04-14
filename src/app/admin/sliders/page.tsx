'use client';
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from 'react';
import axios, { AxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { EyeIcon, PlusCircleIcon } from "@heroicons/react/16/solid";

interface Slider {
    id: number;
    image: string;
    title_tk: string; title_en: string; title_ru: string;
    title_ja: string; title_ko: string; title_zh: string; title_ar: string;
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

const Sliders = () => {
    const [sliders, setSliders] = useState<Slider[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchSliders = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                if (!token) { router.push('/'); return; }
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/sliders`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setSliders(response.data);
            } catch (err) {
                const axiosError = err as AxiosError;
                setError('Ошибка при получении данных');
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push('/');
            } finally {
                setLoading(false);
            }
        };
        fetchSliders();
    }, [router]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Sliders</h2>
                        <Link href="/admin/sliders/add-slider" className="bg text-white py-2 px-6 rounded-md cursor-pointer flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="w-5 h-5" color="#ffffff" />
                            <span>Add Slider</span>
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow overflow-hidden">
                        <table className="min-w-full">
                            <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Image</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title (TK)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title (EN)</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Languages</th>
                                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                            {sliders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-10 text-gray-400">No sliders available</td>
                                </tr>
                            ) : (
                                sliders.map((slider) => (
                                    <tr key={slider.id} className="hover:bg-gray-50 transition">
                                        <td className="py-3 px-4">
                                            <Image
                                                src={`${process.env.NEXT_PUBLIC_API_URL}/${slider.image.replace('\\', '/')}`}
                                                alt={`Slider ${slider.id}`}
                                                width={80}
                                                height={60}
                                                className="rounded-lg object-cover w-20 h-14"
                                            />
                                        </td>
                                        <td className="py-3 px-4 max-w-[180px]">
                                            <div className="text-sm text-gray-800 line-clamp-2" dangerouslySetInnerHTML={{ __html: slider.title_tk }} />
                                        </td>
                                        <td className="py-3 px-4 max-w-[180px]">
                                            <div className="text-sm text-gray-800 line-clamp-2" dangerouslySetInnerHTML={{ __html: slider.title_en }} />
                                        </td>
                                        <td className="py-3 px-4">
                                            <div className="flex flex-wrap gap-1">
                                                {LANG_BADGES.map(({ key, label }) => {
                                                    const hasContent = !!slider[`title_${key}` as keyof Slider];
                                                    return (
                                                        <span key={key} className={`text-xs px-2 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                {label}
                                                            </span>
                                                    );
                                                })}
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Link href={`/admin/sliders/view-slider/${slider.id}`} className="inline-flex items-center gap-1.5 bg text-white py-1.5 px-4 rounded-lg text-sm hover:opacity-90 transition">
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

export default Sliders;