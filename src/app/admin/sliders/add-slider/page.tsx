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

const AddSlider = () => {
    const [isClient, setIsClient] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [titles, setTitles] = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [texts,  setTexts]  = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [tour_id, setTourId] = useState<number | null>(null);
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const formData = new FormData();
        if (image) formData.append('image', image);
        LANGS.forEach(({ key }) => {
            formData.append(`title_${key}`, titles[key] ?? '');
            formData.append(`text_${key}`,  texts[key]  ?? '');
        });
        formData.append('tour_id', String(Number(tour_id)));

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sliders`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (response.ok) {
                router.push('/admin/sliders');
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
                        <h2 className="text-2xl font-bold mb-4 text-left">Add new slide</h2>

                        <div className="mb-4">
                            <label className="block text-gray-700 font-semibold mb-2">Image:</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])}
                                required
                                className="border border-gray-300 rounded p-2 w-full focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
                            />
                        </div>

                        <div className="w-full mb-4">
                            <label className="block text-gray-700 font-semibold mb-2">Select tour:</label>
                            <select
                                value={tour_id ?? ''}
                                onChange={(e) => setTourId(Number(e.target.value))}
                                required
                                className="border border-gray-300 rounded p-2 w-full"
                            >
                                <option value="">Select tour</option>
                                {tours.map((tour) => (
                                    <option key={tour.id} value={tour.id}>
                                        {tour.title_en} / {tour.title_tk} / {tour.title_ru}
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
                                            name="slider_tabs"
                                            className="tab"
                                            aria-label={label}
                                            defaultChecked={idx === 0}
                                        />
                                        <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Title:</label>
                                                <TipTapEditor
                                                    content={titles[key]}
                                                    onChange={(content) => setTitles(prev => ({ ...prev, [key]: content }))}
                                                />
                                            </div>
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                <TipTapEditor
                                                    content={texts[key]}
                                                    onChange={(content) => setTexts(prev => ({ ...prev, [key]: content }))}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add slider
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddSlider;