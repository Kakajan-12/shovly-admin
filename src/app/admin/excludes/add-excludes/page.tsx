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

interface ExcludeItem {
    text_tk: string; text_en: string; text_ru: string;
    text_ja: string; text_ko: string; text_zh: string; text_ar: string;
    tour_id: string;
}

const EMPTY_EXCLUDE: ExcludeItem = {
    text_tk: '', text_en: '', text_ru: '',
    text_ja: '', text_ko: '', text_zh: '', text_ar: '',
    tour_id: '',
};

const AddExcludes = () => {
    const [isClient, setIsClient] = useState(false);
    const [excludes, setExcludes] = useState<ExcludeItem[]>([{ ...EMPTY_EXCLUDE }]);
    const [tours, setTours] = useState<{ id: number; title_tk: string; title_en: string; title_ru: string }[]>([]);
    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
        const fetchTours = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tours`);
                const data = await res.json();
                if (Array.isArray(data)) setTours(data);
            } catch (err) { console.error(err); }
        };
        fetchTours();
    }, []);

    const addNewExclude = () => setExcludes(prev => [...prev, { ...EMPTY_EXCLUDE }]);
    const removeExclude = (index: number) => { if (excludes.length > 1) setExcludes(prev => prev.filter((_, i) => i !== index)); };
    const updateExclude = (index: number, field: keyof ExcludeItem, value: string) => {
        setExcludes(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
    };

    const submitOneByOne = async (items: ExcludeItem[], token: string) => {
        for (const exclude of items) {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/excludes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(exclude),
            });
            if (!response.ok) throw new Error(await response.text());
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const nonEmpty = excludes.filter(item =>
            LANGS.some(({ key }) => item[`text_${key}` as keyof ExcludeItem]?.toString().trim()) || item.tour_id
        );
        if (nonEmpty.length === 0) { alert('Заполните хотя бы один exclude'); return; }

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/excludes/bulk`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ excludes: nonEmpty }),
            });
            if (response.ok) {
                router.push('/admin/excludes');
            } else {
                await submitOneByOne(nonEmpty, token);
                router.push('/admin/excludes');
            }
        } catch (error) {
            console.error(error);
            alert('Ошибка: ' + (error as Error).message);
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
                            <h2 className="text-2xl font-bold">Add new excludes</h2>
                            <button type="button" onClick={addNewExclude} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition">
                                + Add Another
                            </button>
                        </div>

                        {excludes.map((exclude, excludeIndex) => (
                            <div key={excludeIndex} className="mb-8 p-4 border rounded-lg bg-gray-50">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold">Exclude #{excludeIndex + 1}</h3>
                                    {excludes.length > 1 && (
                                        <button type="button" onClick={() => removeExclude(excludeIndex)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm">
                                            Remove
                                        </button>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <label className="block text-gray-700 font-semibold mb-2">Tour:</label>
                                    <select
                                        value={exclude.tour_id}
                                        onChange={(e) => updateExclude(excludeIndex, 'tour_id', e.target.value)}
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
                                        {LANGS.map(({ key, label }, idx) => (
                                            <>
                                                <input
                                                    key={`tab-${excludeIndex}-${key}`}
                                                    type="radio"
                                                    name={`exclude_tabs_${excludeIndex}`}
                                                    className="tab"
                                                    aria-label={label}
                                                    defaultChecked={idx === 0}
                                                />
                                                <div key={`content-${excludeIndex}-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                                    <div className="mb-4">
                                                        <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                        <TipTapEditor
                                                            content={exclude[`text_${key}` as keyof ExcludeItem] as string}
                                                            onChange={(content) => updateExclude(excludeIndex, `text_${key}` as keyof ExcludeItem, content)}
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
                                Add {excludes.length > 1 ? 'All Excludes' : 'Exclude'}
                            </button>
                            <button type="button" onClick={addNewExclude} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded transition">
                                + Add Another
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddExcludes;