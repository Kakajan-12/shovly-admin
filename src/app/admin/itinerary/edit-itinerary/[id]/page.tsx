'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import TipTapEditor from '@/Components/TipTapEditor';
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import { DocumentIcon } from "@heroicons/react/16/solid";

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

type ItineraryData = {
    title_tk: string; title_en: string; title_ru: string; title_ja: string; title_ko: string; title_zh: string; title_ar: string;
    text_tk: string;  text_en: string;  text_ru: string;  text_ja: string;  text_ko: string;  text_zh: string;  text_ar: string;
    tour_id: string;
};

const EMPTY: ItineraryData = {
    title_tk: '', title_en: '', title_ru: '', title_ja: '', title_ko: '', title_zh: '', title_ar: '',
    text_tk: '',  text_en: '',  text_ru: '',  text_ja: '',  text_ko: '',  text_zh: '',  text_ar: '',
    tour_id: ''
};

const EditItinerary = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<ItineraryData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tours, setTours] = useState<{ id: number; title_tk: string; title_en: string; title_ru: string }[]>([]);

    useEffect(() => {
        const fetchTours = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tours`);
                const data = await res.json();
                if (Array.isArray(data)) setTours(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchTours();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/itinerary/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = response.data;
                if (!raw?.id) throw new Error("Данные не найдены");
                setData({ ...EMPTY, ...raw });
            } catch (err) {
                console.error(err);
                setError('Ошибка при загрузке');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const handleEditorChange = (name: keyof ItineraryData, content: string) => {
        setData(prev => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/itinerary/${id}`,
                { ...data },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            router.push(`/admin/itinerary/view-itinerary/${id}`);
        } catch (err) {
            console.error(err);
            setError('Ошибка при сохранении');
        }
    };

    if (loading) return <p>Загрузка...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <h1 className="text-2xl font-bold mb-4">Edit Itinerary</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        <div className="w-full">
                            <label className="block text-gray-700 font-semibold mb-2">Select Tour:</label>
                            <select
                                value={String(data.tour_id)}
                                onChange={(e) => setData(prev => ({ ...prev, tour_id: e.target.value }))}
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

                        <div className="tabs tabs-lift">
                            {LANGS.map(({ key, label }, idx) => (
                                <>
                                    <input
                                        key={`tab-${key}`}
                                        type="radio"
                                        name="itinerary_edit_tabs"
                                        className="tab"
                                        aria-label={label}
                                        defaultChecked={idx === 0}
                                    />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Title:</label>
                                            <TipTapEditor
                                                content={data[`title_${key}` as keyof ItineraryData]}
                                                onChange={(content) => handleEditorChange(`title_${key}` as keyof ItineraryData, content)}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Text:</label>
                                            <TipTapEditor
                                                content={data[`text_${key}` as keyof ItineraryData]}
                                                onChange={(content) => handleEditorChange(`text_${key}` as keyof ItineraryData, content)}
                                            />
                                        </div>
                                    </div>
                                </>
                            ))}
                        </div>

                        <button type="submit" className="bg text-white px-4 py-2 rounded flex items-center hover:bg-blue-700">
                            <DocumentIcon className="size-5 mr-2" /> Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditItinerary;