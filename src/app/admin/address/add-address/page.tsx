'use client';

import { useState, useEffect } from 'react';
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

const AddAddress = () => {
    const [isClient, setIsClient] = useState(false);
    const [addresses, setAddresses] = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [location_id, setLocationId] = useState('');
    const [locations, setLocations] = useState<{ id: number; location_tk: string; location_en: string; location_ru: string }[]>([]);
    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
        const fetchLocations = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-location`);
                const data = await res.json();
                setLocations(data);
            } catch (err) {
                console.error('Ошибка при загрузке:', err);
            }
        };
        fetchLocations();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const locId = Number(location_id);
        if (!locId) { console.error('Location is required.'); return; }

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-address`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    address_tk: addresses.tk,
                    address_en: addresses.en,
                    address_ru: addresses.ru,
                    address_ja: addresses.ja,
                    address_ko: addresses.ko,
                    address_zh: addresses.zh,
                    address_ar: addresses.ar,
                    location_id: locId,
                }),
            });

            if (response.ok) {
                router.push('/admin/address');
            } else {
                console.error('Error:', await response.text());
            }
        } catch (error) {
            console.error('Request error:', error);
        }
    };

    return (
        <div className="flex bg-gray-200">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="w-full mx-auto p-6 border border-gray-300 rounded-lg shadow-lg bg-white">
                        <h2 className="text-2xl font-bold mb-4 text-left">Add New Address</h2>

                        <div className="w-full mb-4">
                            <label className="block text-gray-700 font-semibold mb-2">Location:</label>
                            <select
                                value={location_id}
                                onChange={(e) => setLocationId(e.target.value)}
                                required
                                className="border border-gray-300 rounded p-2 w-full focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
                            >
                                <option value="">Select location</option>
                                {locations.map((loc) => (
                                    <option key={loc.id} value={loc.id}>
                                        {loc.location_en} / {loc.location_tk} / {loc.location_ru}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {isClient && (
                            <div className="tabs tabs-lift">
                                {LANGS.map(({ key, label }, idx) => (
                                    <>
                                        <input
                                            key={`tab-${key}`}
                                            type="radio"
                                            name="address_tabs"
                                            className="tab"
                                            aria-label={label}
                                            defaultChecked={idx === 0}
                                        />
                                        <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Address:</label>
                                                <TipTapEditor
                                                    content={addresses[key]}
                                                    onChange={(content) => setAddresses(prev => ({ ...prev, [key]: content }))}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add Address
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddAddress;