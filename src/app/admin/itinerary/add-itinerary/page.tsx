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

type ItineraryItem = {
    title_tk: string; title_en: string; title_ru: string; title_ja: string; title_ko: string; title_zh: string; title_ar: string;
    text_tk: string;  text_en: string;  text_ru: string;  text_ja: string;  text_ko: string;  text_zh: string;  text_ar: string;
    tour_id: string;
};

const EMPTY_ITEM: ItineraryItem = {
    title_tk: '', title_en: '', title_ru: '', title_ja: '', title_ko: '', title_zh: '', title_ar: '',
    text_tk: '',  text_en: '',  text_ru: '',  text_ja: '',  text_ko: '',  text_zh: '',  text_ar: '',
    tour_id: '',
};

const AddItinerary = () => {
    const [isClient, setIsClient] = useState(false);
    const [itineraries, setItineraries] = useState<ItineraryItem[]>([{ ...EMPTY_ITEM }]);
    const [tours, setTours] = useState<{ id: number; title_tk: string; title_en: string; title_ru: string }[]>([]);
    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
        const fetchTours = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tours`);
                const data = await res.json();
                if (Array.isArray(data)) setTours(data);
            } catch (err) {
                console.error('Ошибка при загрузке туров:', err);
            }
        };
        fetchTours();
    }, []);

    const addNewItinerary = () => setItineraries(prev => [...prev, { ...EMPTY_ITEM }]);
    const removeItinerary = (index: number) => {
        if (itineraries.length > 1) setItineraries(prev => prev.filter((_, i) => i !== index));
    };
    const updateItinerary = (index: number, field: keyof ItineraryItem, value: string) => {
        setItineraries(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const nonEmpty = itineraries.filter(item => item.tour_id && (item.title_tk.trim() || item.title_en.trim()));
        if (nonEmpty.length === 0) { alert('Заполните хотя бы один маршрут'); return; }

        try {
            for (const itinerary of nonEmpty) {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/itinerary`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(itinerary),
                });
                if (!response.ok) throw new Error(await response.text());
            }
            router.push('/admin/itinerary');
        } catch (error) {
            console.error('Ошибка:', error);
        }
    };

    return (
        <div className="flex bg-gray-200">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="w-full mx-auto p-6 border border-gray-300 rounded-lg shadow-lg bg-white">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">Add New Itinerary</h2>
                            <button type="button" onClick={addNewItinerary} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition">
                                + Add Another
                            </button>
                        </div>

                        {itineraries.map((itinerary, itineraryIndex) => (
                            <div key={itineraryIndex} className="mb-8 p-4 border rounded-lg bg-gray-50">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold">Itinerary #{itineraryIndex + 1}</h3>
                                    {itineraries.length > 1 && (
                                        <button type="button" onClick={() => removeItinerary(itineraryIndex)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm">
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label className="block text-gray-700 font-semibold mb-2">Tour:</label>
                                    <select
                                        value={itinerary.tour_id}
                                        onChange={(e) => updateItinerary(itineraryIndex, 'tour_id', e.target.value)}
                                        required
                                        className="border border-gray-300 rounded p-2 w-full"
                                    >
                                        <option value="">Select a tour</option>
                                        {tours.map((tour) => (
                                            <option key={tour.id} value={tour.id}>
                                                {tour.title_en} / {tour.title_tk} / {tour.title_ru}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {isClient && (
                                    <div className="tabs tabs-lift">
                                        {LANGS.map(({ key, label }, langIdx) => (
                                            <>
                                                <input
                                                    key={`tab-${itineraryIndex}-${key}`}
                                                    type="radio"
                                                    name={`itinerary_tabs_${itineraryIndex}`}
                                                    className="tab"
                                                    aria-label={label}
                                                    defaultChecked={langIdx === 0}
                                                />
                                                <div key={`content-${itineraryIndex}-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                                    <div className="mb-4">
                                                        <label className="block text-gray-700 font-semibold mb-2">Title:</label>
                                                        <TipTapEditor
                                                            content={itinerary[`title_${key}` as keyof ItineraryItem]}
                                                            onChange={(content) => updateItinerary(itineraryIndex, `title_${key}` as keyof ItineraryItem, content)}
                                                        />
                                                    </div>
                                                    <div className="mb-4">
                                                        <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                        <TipTapEditor
                                                            content={itinerary[`text_${key}` as keyof ItineraryItem]}
                                                            onChange={(content) => updateItinerary(itineraryIndex, `text_${key}` as keyof ItineraryItem, content)}
                                                        />
                                                    </div>
                                                </div>
                                            </>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        <div className="flex space-x-4 mt-6">
                            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition">
                                Add {itineraries.length > 1 ? 'All Itineraries' : 'Itinerary'}
                            </button>
                            <button type="button" onClick={addNewItinerary} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded transition">
                                + Add Another
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddItinerary;