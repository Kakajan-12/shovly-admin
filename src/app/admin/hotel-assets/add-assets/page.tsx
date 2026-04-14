'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';
import { FaBed, FaUtensils, FaDumbbell, FaWifi } from "react-icons/fa6";
import { MdOutlineFreeBreakfast, MdWaves } from "react-icons/md";
import { TbMassage } from "react-icons/tb";
import { LuSquareParking } from "react-icons/lu";
import { GiTennisCourt } from "react-icons/gi";

const iconOptions = [
    { value: "FaBed", label: "Bed", icon: FaBed },
    { value: "FaUtensils", label: "Restaurant", icon: FaUtensils },
    { value: "FaDumbbell", label: "Gym", icon: FaDumbbell },
    { value: "FaWifi", label: "WiFi", icon: FaWifi },
    { value: "MdWaves", label: "Pool", icon: MdWaves },
    { value: "TbMassage", label: "Spa / Massage", icon: TbMassage },
    { value: "LuSquareParking", label: "Parking", icon: LuSquareParking },
    { value: "MdOutlineFreeBreakfast", label: "Breakfast", icon: MdOutlineFreeBreakfast },
    { value: "GiTennisCourt", label: "Tennis", icon: GiTennisCourt },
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

interface AssetItem {
    hotel_id: string; icon: string;
    text_tk: string; text_en: string; text_ru: string;
    text_ja: string; text_ko: string; text_zh: string; text_ar: string;
}

const EMPTY_ASSET: AssetItem = {
    hotel_id: '', icon: 'FaBed',
    text_tk: '', text_en: '', text_ru: '',
    text_ja: '', text_ko: '', text_zh: '', text_ar: '',
};

const AddAsset = () => {
    const [assets, setAssets] = useState<AssetItem[]>([{ ...EMPTY_ASSET }]);
    const [hotels, setHotels] = useState<Hotel[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        if (!token) { router.push('/'); return; }
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setHotels(res.data))
            .catch(() => setError('Failed to load hotels'));
    }, [router]);

    const addNewAsset = () => setAssets(prev => [...prev, { ...EMPTY_ASSET }]);
    const removeAsset = (index: number) => { if (assets.length > 1) setAssets(prev => prev.filter((_, i) => i !== index)); };
    const updateAsset = (index: number, field: keyof AssetItem, value: string) => {
        setAssets(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const token = localStorage.getItem('auth_token');
        if (!token) { router.push('/'); return; }

        const nonEmpty = assets.filter(item => item.hotel_id.trim() || LANGS.some(({ key }) => item[`text_${key}` as keyof AssetItem]?.trim()));
        if (nonEmpty.length === 0) { setError('Please fill at least one asset'); setIsSubmitting(false); return; }
        if (nonEmpty.some(item => !item.hotel_id.trim())) { setError('Please select a hotel for all assets'); setIsSubmitting(false); return; }

        try {
            let successCount = 0;
            for (const asset of nonEmpty) {
                try {
                    await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-assets`, asset, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    successCount++;
                } catch { console.error('Error adding asset'); }
            }
            if (successCount > 0) {
                setSuccess(`${successCount} of ${nonEmpty.length} asset(s) added!`);
                setAssets([{ ...EMPTY_ASSET }]);
                setTimeout(() => router.push('/admin/hotel-assets'), 1500);
            } else {
                setError('Failed to add any assets');
            }
        } catch {
            setError('Error adding assets');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Add Hotel Assets</h2>
                    <button type="button" onClick={addNewAsset} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition">
                        + Add Another Asset
                    </button>
                </div>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
                {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}

                <div className="w-full bg-white rounded-lg shadow-md">
                    <form onSubmit={handleSubmit} className="p-6">
                        {assets.map((asset, assetIndex) => (
                            <div key={assetIndex} className="mb-8 p-6 border rounded-lg bg-gray-50">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold">Asset #{assetIndex + 1}</h3>
                                    {assets.length > 1 && (
                                        <button type="button" onClick={() => removeAsset(assetIndex)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm">
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <label className="block font-medium mb-2">Hotel *</label>
                                        <select value={asset.hotel_id} onChange={(e) => updateAsset(assetIndex, 'hotel_id', e.target.value)} required className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">Select Hotel</option>
                                            {hotels.map((hotel) => (
                                                <option key={hotel.id} value={hotel.id}>{hotel.title_en} / {hotel.title_tk} / {hotel.title_ru}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-medium mb-2">Icon</label>
                                        <div className="flex gap-2 flex-wrap">
                                            {iconOptions.map((opt) => {
                                                const IconComp = opt.icon;
                                                return (
                                                    <button type="button" key={opt.value} onClick={() => updateAsset(assetIndex, 'icon', opt.value)} title={opt.label}
                                                            className={`p-3 border rounded-lg cursor-pointer transition-all ${asset.icon === opt.value ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                                                        <IconComp className="w-5 h-5" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {LANGS.map(({ key, label }) => (
                                        <div key={key}>
                                            <label className="block font-medium mb-2 text-sm">{label}:</label>
                                            <input
                                                type="text"
                                                value={asset[`text_${key}` as keyof AssetItem]}
                                                onChange={(e) => updateAsset(assetIndex, `text_${key}` as keyof AssetItem, e.target.value)}
                                                className="border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder={`Text in ${label}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <div className="flex space-x-4 mt-6">
                            <button type="submit" disabled={isSubmitting} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition disabled:opacity-50 disabled:cursor-not-allowed">
                                {isSubmitting ? 'Adding...' : `Add ${assets.length > 1 ? 'All Assets' : 'Asset'}`}
                            </button>
                            <button type="button" onClick={addNewAsset} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded transition">
                                + Add Another
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddAsset;