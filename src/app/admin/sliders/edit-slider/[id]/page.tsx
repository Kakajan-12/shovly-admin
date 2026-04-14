'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import TipTapEditor from "@/Components/TipTapEditor";
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import { DocumentIcon } from "@heroicons/react/16/solid";
import Image from "next/image";

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

type SliderData = {
    title_tk: string; text_tk: string;
    title_en: string; text_en: string;
    title_ru: string; text_ru: string;
    title_ja: string; text_ja: string;
    title_ko: string; text_ko: string;
    title_zh: string; text_zh: string;
    title_ar: string; text_ar: string;
    image: string; tour_id: string;
};

const EMPTY: SliderData = {
    title_tk: '', text_tk: '',
    title_en: '', text_en: '',
    title_ru: '', text_ru: '',
    title_ja: '', text_ja: '',
    title_ko: '', text_ko: '',
    title_zh: '', text_zh: '',
    title_ar: '', text_ar: '',
    image: '', tour_id: ''
};

const EditSlider = () => {
    const { id } = useParams();
    const router = useRouter();
    const [slider, setSlider] = useState<SliderData>(EMPTY);
    const [imageFile, setImageFile] = useState<File | null>(null);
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
                console.error('Ошибка при загрузке туров:', err);
            }
        };
        fetchTours();
    }, []);

    useEffect(() => {
        const fetchSlider = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/sliders/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = response.data;
                setSlider({
                    title_tk: raw.title_tk || '', text_tk: raw.text_tk || '',
                    title_en: raw.title_en || '', text_en: raw.text_en || '',
                    title_ru: raw.title_ru || '', text_ru: raw.text_ru || '',
                    title_ja: raw.title_ja || '', text_ja: raw.text_ja || '',
                    title_ko: raw.title_ko || '', text_ko: raw.text_ko || '',
                    title_zh: raw.title_zh || '', text_zh: raw.text_zh || '',
                    title_ar: raw.title_ar || '', text_ar: raw.text_ar || '',
                    image: raw.image || '', tour_id: String(raw.tour_id || ''),
                });
            } catch (err) {
                console.error(err);
                setError('Error loading slider');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchSlider();
    }, [id]);

    const handleEditorChange = (name: keyof SliderData, content: string) => {
        setSlider((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) throw new Error("Токен не найден");

            const formData = new FormData();
            LANGS.forEach(({ key }) => {
                formData.append(`title_${key}`, slider[`title_${key}` as keyof SliderData]);
                formData.append(`text_${key}`,  slider[`text_${key}`  as keyof SliderData]);
            });
            formData.append('tour_id', slider.tour_id);
            formData.append('image', imageFile ?? slider.image);

            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/sliders/${id}`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            router.push(`/admin/sliders/view-slider/${id}`);
        } catch (err) {
            console.error(err);
            setError('Error saving slider');
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <h1 className="text-2xl font-bold mb-4">Edit Slider</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {slider.image && (
                            <div className="mb-4">
                                <label className="block font-semibold mb-2">Current Image:</label>
                                <Image
                                    src={`${process.env.NEXT_PUBLIC_API_URL}/${slider.image.replace('\\', '/')}`}
                                    alt="Slider"
                                    width={200}
                                    height={200}
                                    className="w-64 rounded"
                                />
                            </div>
                        )}

                        <div className="flex space-x-4">
                            <div className="w-full">
                                <label className="block font-semibold mb-2">New Image:</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => e.target.files?.[0] && setImageFile(e.target.files[0])}
                                    className="border border-gray-300 rounded p-2 w-full"
                                />
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Tour:</label>
                                <select
                                    value={slider.tour_id}
                                    onChange={(e) => setSlider(prev => ({ ...prev, tour_id: e.target.value }))}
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
                        </div>

                        <div className="tabs tabs-lift">
                            {LANGS.map(({ key, label }, idx) => (
                                <>
                                    <input
                                        key={`tab-${key}`}
                                        type="radio"
                                        name="slider_edit_tabs"
                                        className="tab"
                                        aria-label={label}
                                        defaultChecked={idx === 0}
                                    />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Title:</label>
                                            <TipTapEditor
                                                content={slider[`title_${key}` as keyof SliderData]}
                                                onChange={(content) => handleEditorChange(`title_${key}` as keyof SliderData, content)}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Text:</label>
                                            <TipTapEditor
                                                content={slider[`text_${key}` as keyof SliderData]}
                                                onChange={(content) => handleEditorChange(`text_${key}` as keyof SliderData, content)}
                                            />
                                        </div>
                                    </div>
                                </>
                            ))}
                        </div>

                        <button type="submit" className="bg text-white px-4 py-2 rounded flex items-center hover:bg-blue-700">
                            <DocumentIcon className="w-5 h-5 mr-2" />
                            Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditSlider;