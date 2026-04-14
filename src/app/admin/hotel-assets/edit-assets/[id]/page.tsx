'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';
import { FaBed, FaUtensils, FaDumbbell, FaWifi } from 'react-icons/fa6';
import { MdOutlineFreeBreakfast, MdWaves } from 'react-icons/md';
import { TbMassage } from 'react-icons/tb';
import { LuSquareParking } from 'react-icons/lu';
import { GiTennisCourt } from 'react-icons/gi';

const iconOptions = [
    { value: 'FaBed', label: 'Bed', icon: FaBed },
    { value: 'FaUtensils', label: 'Restaurant', icon: FaUtensils },
    { value: 'FaDumbbell', label: 'Gym', icon: FaDumbbell },
    { value: 'FaWifi', label: 'WiFi', icon: FaWifi },
    { value: 'MdWaves', label: 'Pool', icon: MdWaves },
    { value: 'TbMassage', label: 'Spa / Massage', icon: TbMassage },
    { value: 'LuSquareParking', label: 'Parking', icon: LuSquareParking },
    { value: 'MdOutlineFreeBreakfast', label: 'Breakfast', icon: MdOutlineFreeBreakfast },
    { value: 'GiTennisCourt', label: 'Tennis', icon: GiTennisCourt },
];

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

interface Hotel { id: number; title_tk?: string; title_en?: string; title_ru?: string; }

type AssetData = {
    hotel_id: string; icon: string;
    text_tk: string; text_en: string; text_ru: string;
    text_ja: string; text_ko: string; text_zh: string; text_ar: string;
};

const EMPTY: AssetData = {
    hotel_id: '', icon: 'FaBed',
    text_tk: '', text_en: '', text_ru: '',
    text_ja: '', text_ko: '', text_zh: '', text_ar: '',
};

const EditAsset = () => {
    const { id } = useParams();
    const router = useRouter();
    const [hotels, setHotels] = useState<Hotel[]>([]);
    const [data, setData] = useState<AssetData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) { router.push('/'); return; }

        Promise.all([
            axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels`, { headers: { Authorization: `Bearer ${token}` } }),
            axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]).then(([hotelsRes, assetRes]) => {
            setHotels(hotelsRes.data);
            const raw = assetRes.data;
            setData({ ...EMPTY, ...raw, hotel_id: String(raw.hotel_id || '') });
        }).catch((err) => {
            console.error(err);
            setError('Не удалось загрузить данные');
        }).finally(() => setLoading(false));
    }, [id, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) { router.push('/'); return; }
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets/${id}`, data, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccess('Asset успешно обновлён!');
            setError(null);
            setTimeout(() => router.push('/admin/hotel-assets'), 1000);
        } catch (err) {
            console.error(err);
            setError('Ошибка при обновлении');
            setSuccess(null);
        }
    };

    if (loading) return <div className="p-4">Загрузка...</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <h2 className="text-2xl font-bold mb-6">Edit Hotel Asset</h2>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
                {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}

                <div className="w-full bg-white p-6 rounded shadow-md">
                    <form onSubmit={handleSubmit}>
                        <div className="flex space-x-6 mb-4">
                            <div className="w-full">
                                <label className="block font-medium mb-1">Hotel</label>
                                <select value={data.hotel_id} onChange={(e) => setData(prev => ({ ...prev, hotel_id: e.target.value }))} required className="border rounded px-3 py-2 w-full">
                                    <option value="">Select Hotel</option>
                                    {hotels.map((hotel) => (
                                        <option key={hotel.id} value={hotel.id}>{hotel.title_en} / {hotel.title_tk} / {hotel.title_ru}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block font-medium mb-2">Icon</label>
                                <div className="flex gap-2 flex-wrap">
                                    {iconOptions.map((opt) => {
                                        const IconComp = opt.icon;
                                        return (
                                            <button type="button" key={opt.value} onClick={() => setData(prev => ({ ...prev, icon: opt.value }))} title={opt.label}
                                                    className={`p-3 border rounded-lg cursor-pointer transition-all ${data.icon === opt.value ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                                                <IconComp className="w-5 h-5" />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            {LANGS.map(({ key, label }) => (
                                <div key={key}>
                                    <label className="block font-medium mb-1 text-sm">{label}:</label>
                                    <input
                                        type="text"
                                        value={data[`text_${key}` as keyof AssetData]}
                                        onChange={(e) => setData(prev => ({ ...prev, [`text_${key}`]: e.target.value }))}
                                        placeholder={`Text in ${label}`}
                                        className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            ))}
                        </div>

                        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditAsset;