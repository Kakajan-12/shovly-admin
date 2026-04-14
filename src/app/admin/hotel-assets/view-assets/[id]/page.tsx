'use client';
import React, { Fragment, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import { FaBed, FaUtensils, FaDumbbell, FaWifi } from "react-icons/fa6";
import { MdOutlineFreeBreakfast, MdWaves } from "react-icons/md";
import { TbMassage } from "react-icons/tb";
import { LuSquareParking } from "react-icons/lu";
import { GiTennisCourt } from "react-icons/gi";
import { Menu, Transition } from "@headlessui/react";
import { ChevronDownIcon, PencilIcon, TrashIcon } from "@heroicons/react/16/solid";

interface AssetItem {
    id: number; icon: string; hotel_id: number;
    text_tk?: string; text_en?: string; text_ru?: string;
    text_ja?: string; text_ko?: string; text_zh?: string; text_ar?: string;
    hotels_title_tk?: string; hotels_title_en?: string; hotels_title_ru?: string;
}

const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    FaBed, FaUtensils, FaDumbbell, FaWifi,
    MdWaves, TbMassage, LuSquareParking, MdOutlineFreeBreakfast, GiTennisCourt
};

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

const ViewAsset = () => {
    const { id } = useParams();
    const router = useRouter();
    const [asset, setAsset] = useState<AssetItem | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const fetchAsset = async () => {
            try {
                const token = localStorage.getItem("auth_token");
                if (!token) { router.push("/"); return; }
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setAsset(res.data);
            } catch (err) {
                console.error(err);
                setError("Ошибка при загрузке данных");
            }
        };
        if (id) fetchAsset();
    }, [id, router]);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const token = localStorage.getItem('auth_token');
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            router.push('/admin/hotel-assets');
        } catch (err) {
            console.error(err);
        } finally {
            setIsDeleting(false);
            setShowModal(false);
        }
    };

    if (error) return <div className="text-red-500 p-4">{error}</div>;
    if (!asset) return <div className="text-gray-500 p-4">Загрузка...</div>;

    const Icon = IconMap[asset.icon] || FaBed;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8 bg-white p-8 rounded-xl shadow">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">View Hotel Asset</h2>
                        <Menu as="div" className="relative inline-block text-left">
                            <Menu.Button className="inline-flex items-center gap-2 rounded-md bg-gray-800 py-1.5 px-3 text-sm font-semibold text-white hover:bg-gray-700">
                                Options <ChevronDownIcon className="w-4 h-4 fill-white/60" />
                            </Menu.Button>
                            <Transition
                                as={Fragment}
                                enter="transition ease-out duration-100" enterFrom="transform opacity-0 scale-95" enterTo="transform opacity-100 scale-100"
                                leave="transition ease-in duration-75" leaveFrom="transform opacity-100 scale-100" leaveTo="transform opacity-0 scale-95"
                            >
                                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                                    <div className="py-1">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button onClick={() => router.push(`/admin/hotel-assets/edit-assets/${id}`)} className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex items-center w-full px-4 py-2 text-sm`}>
                                                    <PencilIcon className="w-4 h-4 mr-2 text-gray-400" /> Edit
                                                </button>
                                            )}
                                        </Menu.Item>
                                        <div className="border-t border-gray-100" />
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button onClick={() => setShowModal(true)} className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex items-center w-full px-4 py-2 text-sm`}>
                                                    <TrashIcon className="w-4 h-4 mr-2 text-gray-400" /> Delete
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </div>
                                </Menu.Items>
                            </Transition>
                        </Menu>
                    </div>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-blue-50 rounded-xl">
                            <Icon className="w-10 h-10 text-blue-600" />
                        </div>
                        <div>
                            <div className="text-xs text-gray-400 uppercase font-semibold mb-1">Hotel</div>
                            <div className="text-lg font-semibold" dangerouslySetInnerHTML={{ __html: asset.hotels_title_en ?? "" }} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {LANGS.map(({ key, label }) => {
                            const text = asset[`text_${key}` as keyof AssetItem];
                            return (
                                <div key={key} className={`p-4 rounded-lg shadow-sm ${text ? 'bg-gray-50' : 'bg-gray-100 opacity-50'}`}>
                                    <h4 className="font-bold mb-1 text-sm text-gray-500">{label}</h4>
                                    <p className="text-gray-800">{text || '—'}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
                        <div className="bg-white p-6 rounded shadow-md w-96">
                            <h2 className="text-lg font-bold mb-4">Remove Hotel Asset</h2>
                            <p className="mb-6">Are you sure you want to delete this hotel asset?</p>
                            <div className="flex justify-end space-x-4">
                                <button className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400" onClick={() => setShowModal(false)} disabled={isDeleting}>Cancel</button>
                                <button className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600" onClick={handleDelete} disabled={isDeleting}>
                                    {isDeleting ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewAsset;