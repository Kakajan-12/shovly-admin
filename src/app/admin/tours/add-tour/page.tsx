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

const AddTour = () => {
    const [isClient, setIsClient] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [popular, setPopular] = useState(false);
    const [titles,       setTitles]       = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [texts,        setTexts]        = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [destinations, setDestinations] = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [durations,    setDurations]    = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [langs,        setLangs]        = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [price, setPrice] = useState('');
    const [tour_type_id, setTourType] = useState('');
    const [tour_cat_id, setTourCat] = useState('');
    const [types, setTypes] = useState<{ id: number; type_tk: string; type_en: string; type_ru: string }[]>([]);
    const [cat, setCat] = useState<{ id: number; cat_tk: string; cat_en: string; cat_ru: string }[]>([]);

    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
        const fetchData = async () => {
            try {
                const [typesRes, catRes] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-types`),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-category`),
                ]);
                const [typesData, catData] = await Promise.all([typesRes.json(), catRes.json()]);
                setTypes(typesData);
                setCat(catData);
            } catch (err) {
                console.error('Ошибка при загрузке данных:', err);
            }
        };
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const formData = new FormData();
        if (image) formData.append('image', image);
        formData.append('popular', popular ? '1' : '0');
        formData.append('price', price ?? '');
        formData.append('tour_type_id', tour_type_id ?? '');
        formData.append('tour_cat_id', tour_cat_id ?? '');

        LANGS.forEach(({ key }) => {
            formData.append(`title_${key}`,       titles[key]       ?? '');
            formData.append(`text_${key}`,         texts[key]        ?? '');
            formData.append(`destination_${key}`,  destinations[key] ?? '');
            formData.append(`duration_${key}`,     durations[key]    ?? '');
            formData.append(`lang_${key}`,         langs[key]        ?? '');
        });

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tours`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (response.ok) {
                router.push('/admin/tours');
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
                        <h2 className="text-2xl font-bold mb-4 text-left">Add new tour</h2>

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
                                <label className="block text-gray-700 font-semibold mb-2">Select Type:</label>
                                <select value={tour_type_id} onChange={(e) => setTourType(e.target.value)} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select type</option>
                                    {types.map((type) => (
                                        <option key={type.id} value={type.id}>{type.type_en} / {type.type_tk} / {type.type_ru}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Category:</label>
                                <select value={tour_cat_id} onChange={(e) => setTourCat(e.target.value)} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select category</option>
                                    {cat.map((c) => (
                                        <option key={c.id} value={c.id}>{c.cat_en} / {c.cat_tk} / {c.cat_ru}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Price:</label>
                                <input value={price} onChange={(e) => setPrice(e.target.value)} type="text" className="border border-gray-300 rounded p-2 w-full" />
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Popular:</label>
                                <select value={popular ? '1' : '0'} onChange={(e) => setPopular(e.target.value === '1')} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="1">Yes</option>
                                    <option value="0">No</option>
                                </select>
                            </div>
                        </div>

                        {isClient && (
                            <div className="tabs tabs-lift">
                                {LANGS.map(({ key, label }, idx) => (
                                    <>
                                        <input
                                            key={`tab-${key}`}
                                            type="radio"
                                            name="tour_tabs"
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
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Destinations:</label>
                                                <TipTapEditor content={destinations[key]} onChange={(c) => setDestinations(prev => ({ ...prev, [key]: c }))} />
                                            </div>
                                            <div className="flex w-full space-x-4">
                                                <div className="mb-4 w-full">
                                                    <label className="block text-gray-700 font-semibold mb-2">Duration:</label>
                                                    <input value={durations[key]} onChange={(e) => setDurations(prev => ({ ...prev, [key]: e.target.value }))} type="text" className="border border-gray-300 rounded p-2 w-full" />
                                                </div>
                                                <div className="mb-4 w-full">
                                                    <label className="block text-gray-700 font-semibold mb-2">Languages:</label>
                                                    <input value={langs[key]} onChange={(e) => setLangs(prev => ({ ...prev, [key]: e.target.value }))} type="text" className="border border-gray-300 rounded p-2 w-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add tour
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddTour;