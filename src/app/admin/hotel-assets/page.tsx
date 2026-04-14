'use client';
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import Link from "next/link";
import { ChevronDownIcon, ChevronUpIcon, PlusCircleIcon } from "@heroicons/react/16/solid";
import { FaBed, FaUtensils, FaDumbbell, FaWifi } from "react-icons/fa6";
import { MdWaves, MdOutlineFreeBreakfast } from "react-icons/md";
import { TbMassage } from "react-icons/tb";
import { LuSquareParking } from "react-icons/lu";
import { GiTennisCourt } from "react-icons/gi";

interface AssetItem {
    id: number; icon: string; hotel_id: number;
    text_tk?: string; text_en?: string; text_ru?: string;
    text_ja?: string; text_ko?: string; text_zh?: string; text_ar?: string;
}

interface HotelItem { id: number; title_tk?: string; title_en?: string; title_ru?: string; }

type GroupedAssets = { hotel_id: number; hotel_title?: string; data: AssetItem[]; };

const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    FaBed, FaUtensils, FaDumbbell, FaWifi,
    MdWaves, TbMassage, LuSquareParking, MdOutlineFreeBreakfast, GiTennisCourt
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

const HotelAssets = () => {
    const [assets, setAssets] = useState<GroupedAssets[]>([]);
    const [expanded, setExpanded] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem("auth_token");
                if (!token) { router.push("/"); return; }

                const [assetsRes, hotelsRes] = await Promise.all([
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets`, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels`, { headers: { Authorization: `Bearer ${token}` } }),
                ]);

                const hotels: HotelItem[] = hotelsRes.data;
                const grouped: GroupedAssets[] = [];
                assetsRes.data.forEach((item: AssetItem) => {
                    let group = grouped.find(g => g.hotel_id === item.hotel_id);
                    if (!group) {
                        const hotel = hotels.find(h => h.id === item.hotel_id);
                        group = {
                            hotel_id: item.hotel_id,
                            hotel_title: hotel?.title_en?.replace(/<\/?[^>]+(>|$)/g, "") || "Untitled",
                            data: [],
                        };
                        grouped.push(group);
                    }
                    group.data.push(item);
                });
                setAssets(grouped);
            } catch (err) {
                setError("Ошибка при получении данных");
                if (axios.isAxiosError(err) && err.response?.status === 401) router.push("/");
            }
        };
        fetchData();
    }, [router]);

    const toggleExpand = (id: number) => setExpanded(prev => prev === id ? null : id);

    if (error) return <div className="text-red-500 py-4 text-center">{error}</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Hotel Assets</h2>
                        <Link href="/admin/hotel-assets/add-assets" className="bg text-white py-2 px-6 rounded-md flex items-center gap-2 hover:opacity-90 transition">
                            <PlusCircleIcon className="w-5 h-5" color="#ffffff" />
                            <span>Add Asset</span>
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow overflow-hidden divide-y divide-gray-100">
                        {assets.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">No hotel assets available</div>
                        ) : (
                            assets.map(group => (
                                <div key={group.hotel_id}>
                                    <button
                                        onClick={() => toggleExpand(group.hotel_id)}
                                        className="w-full text-left px-6 py-4 hover:bg-gray-50 flex justify-between items-center transition"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="font-semibold text-gray-800 text-base">{group.hotel_title}</span>
                                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                                                {group.data.length} assets
                                            </span>
                                        </div>
                                        {expanded === group.hotel_id
                                            ? <ChevronUpIcon className="w-5 h-5 text-gray-400" />
                                            : <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                                        }
                                    </button>

                                    {expanded === group.hotel_id && (
                                        <div className="px-6 pb-6 bg-gray-50">
                                            <div className="flex flex-row gap-4 flex-wrap pt-4">
                                                {group.data.map(asset => {
                                                    const Icon = IconMap[asset.icon] || FaBed;
                                                    return (
                                                        <div key={asset.id} className="flex flex-col bg-white rounded-xl shadow-sm p-4 w-52 items-center gap-2">
                                                            <div className="p-3 bg-blue-50 rounded-xl">
                                                                <Icon className="w-8 h-8 text-blue-600" />
                                                            </div>
                                                            <p className="text-center text-sm font-medium text-gray-800">{asset.text_en || '—'}</p>
                                                            <div className="flex flex-wrap gap-1 justify-center">
                                                                {LANG_BADGES.map(({ key, label }) => {
                                                                    const hasContent = !!asset[`text_${key}` as keyof AssetItem];
                                                                    return (
                                                                        <span key={key} className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${hasContent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                                            {label}
                                                                        </span>
                                                                    );
                                                                })}
                                                            </div>
                                                            <div className="flex gap-2 w-full mt-1">
                                                                <Link href={`/admin/hotel-assets/edit-assets/${asset.id}`} className="flex-1 text-center bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-blue-700 transition">
                                                                    Edit
                                                                </Link>
                                                                <Link href={`/admin/hotel-assets/view-assets/${asset.id}`} className="flex-1 text-center bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-green-700 transition">
                                                                    View
                                                                </Link>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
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

export default HotelAssets;