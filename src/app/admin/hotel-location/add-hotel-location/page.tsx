'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

const AddHotelLocation = () => {
    const [locations, setLocations] = useState<{ [key: string]: string }>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-location`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    location_tk: locations.tk, location_en: locations.en, location_ru: locations.ru,
                    location_ja: locations.ja, location_ko: locations.ko, location_zh: locations.zh, location_ar: locations.ar,
                }),
            });

            if (response.ok) {
                router.push('/admin/hotel-location');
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
                        <h2 className="text-2xl font-bold mb-4">Add Hotel Location</h2>

                        {LANGS.map(({ key, label }) => (
                            <div key={key} className="mb-4">
                                <label className="block text-gray-700 font-semibold mb-2">{label}:</label>
                                <input
                                    value={locations[key]}
                                    onChange={(e) => setLocations(prev => ({ ...prev, [key]: e.target.value }))}
                                    type="text"
                                    required={key === 'tk'}
                                    className="border border-gray-300 rounded p-2 w-full"
                                />
                            </div>
                        ))}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                            Add Location
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddHotelLocation;