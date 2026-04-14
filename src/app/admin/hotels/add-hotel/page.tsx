'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';
import TipTapEditor from '@/Components/TipTapEditor';

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

type LangData = { [key: string]: string };

const AddHotel = () => {
    const [isClient, setIsClient] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [titles, setTitles] = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [texts,  setTexts]  = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [rating, setRating] = useState('');
    const [location_id, setLocationId] = useState('');
    const [locations, setLocations] = useState<{ id: number; location_tk: string; location_en: string; location_ru: string }[]>([]);
    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
        const fetchData = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-location`);
                setLocations(await res.json());
            } catch (err) { console.error(err); }
        };
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const formData = new FormData();
        if (image) formData.append('image', image);
        formData.append('rating', rating ?? '');
        formData.append('location_id', location_id ?? '');
        LANGS.forEach(({ key }) => {
            formData.append(`title_${key}`, titles[key] ?? '');
            formData.append(`text_${key}`,  texts[key]  ?? '');
        });

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            if (response.ok) {
                router.push('/admin/hotels');
            } else {
                console.error('Ошибка:', await response.text());
            }
        } catch (error) {
            console.error('Ошибка запроса:', error);
        }
    };

    return (
        <div className="flex bg-gray-200">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="w-full mx-auto p-6 border border-gray-300 rounded-lg shadow-lg bg-white">
                        <h2 className="text-2xl font-bold mb-4 text-left">Add new hotel</h2>

                        <div className="mb-4 flex space-x-4">
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Image:</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])}
                                    required
                                    className="border border-gray-300 rounded p-2 w-full focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
                                />
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Location:</label>
                                <select value={location_id} onChange={(e) => setLocationId(e.target.value)} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select location</option>
                                    {locations.map((loc) => (
                                        <option key={loc.id} value={loc.id}>
                                            {loc.location_en} / {loc.location_tk} / {loc.location_ru}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Rating:</label>
                                <input value={rating} onChange={(e) => setRating(e.target.value)} type="text" required className="border border-gray-300 rounded p-2 w-full" />
                            </div>
                        </div>

                        {isClient && (
                            <div className="tabs tabs-lift">
                                {LANGS.map(({ key, label }, idx) => (
                                    <>
                                        <input
                                            key={`tab-${key}`}
                                            type="radio"
                                            name="hotel_tabs"
                                            className="tab"
                                            aria-label={label}
                                            defaultChecked={idx === 0}
                                        />
                                        <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Title:</label>
                                                <TipTapEditor content={titles[key]} onChange={(c) => setTitles(prev => ({ ...prev, [key]: c }))} />
                                            </div>
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                <TipTapEditor content={texts[key]} onChange={(c) => setTexts(prev => ({ ...prev, [key]: c }))} />
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add hotel
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddHotel;