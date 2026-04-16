'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import TipTapEditor from '@/Components/TipTapEditor';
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

type TourData = {
    popular: number; price: number; tour_type_id: number; tour_cat_id: number; location_id: number; image: string;
    title_tk: string; title_en: string; title_ru: string; title_ja: string; title_ko: string; title_zh: string; title_ar: string;
    text_tk: string;  text_en: string;  text_ru: string;  text_ja: string;  text_ko: string;  text_zh: string;  text_ar: string;
    destination_tk: string; destination_en: string; destination_ru: string; destination_ja: string; destination_ko: string; destination_zh: string; destination_ar: string;
    duration_tk: string; duration_en: string; duration_ru: string; duration_ja: string; duration_ko: string; duration_zh: string; duration_ar: string;
    lang_tk: string; lang_en: string; lang_ru: string; lang_ja: string; lang_ko: string; lang_zh: string; lang_ar: string;
};

const EMPTY: TourData = {
    popular: 0, price: 0, tour_type_id: 0, tour_cat_id: 0, location_id: 0, image: '',
    title_tk: '', title_en: '', title_ru: '', title_ja: '', title_ko: '', title_zh: '', title_ar: '',
    text_tk: '',  text_en: '',  text_ru: '',  text_ja: '',  text_ko: '',  text_zh: '',  text_ar: '',
    destination_tk: '', destination_en: '', destination_ru: '', destination_ja: '', destination_ko: '', destination_zh: '', destination_ar: '',
    duration_tk: '', duration_en: '', duration_ru: '', duration_ja: '', duration_ko: '', duration_zh: '', duration_ar: '',
    lang_tk: '', lang_en: '', lang_ru: '', lang_ja: '', lang_ko: '', lang_zh: '', lang_ar: '',
};

const EditTour = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<TourData>(EMPTY);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [types, setTypes] = useState<{ id: number; type_tk: string; type_en: string; type_ru: string }[]>([]);
    const [cat, setCat] = useState<{ id: number; cat_tk: string; cat_en: string; cat_ru: string }[]>([]);

    useEffect(() => {
        const fetchMeta = async () => {
            try {
                const [typesRes, catRes] = await Promise.all([
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-types`),
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-category`),
                ]);
                const [typesData, catData] = await Promise.all([typesRes.json(), catRes.json()]);
                setTypes(typesData);
                setCat(catData);
            } catch (err) {
                console.error(err);
            }
        };
        fetchMeta();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tours/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = response.data;
                if (!raw?.id) throw new Error("Данные не найдены");
                const cleaned = Object.fromEntries(
                    Object.entries(raw).map(([k, v]) => [k, v === null ? '' : v])
                );
                setData({ ...EMPTY, ...cleaned, popular: Number(raw.popular) });
            } catch (err) {
                console.error(err);
                setError('Ошибка при загрузке');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const handleChange = (name: keyof TourData, value: string) => {
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            const formData = new FormData();

            formData.append('popular', String(data.popular));
            formData.append('price', String(data.price));
            formData.append('tour_type_id', data.tour_type_id ? String(data.tour_type_id) : '');
            formData.append('tour_cat_id', data.tour_cat_id ? String(data.tour_cat_id) : '');
            formData.append('location_id', String(data.location_id));
            formData.append('image', imageFile ?? data.image);

            LANGS.forEach(({ key }) => {
                formData.append(`title_${key}`,       data[`title_${key}`       as keyof TourData] as string);
                formData.append(`text_${key}`,        data[`text_${key}`        as keyof TourData] as string);
                formData.append(`destination_${key}`, data[`destination_${key}` as keyof TourData] as string);
                formData.append(`duration_${key}`,    data[`duration_${key}`    as keyof TourData] as string);
                formData.append(`lang_${key}`,        data[`lang_${key}`        as keyof TourData] as string);
            });

            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/tours/${id}`,
                formData,
                { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }
            );
            router.push(`/admin/tours/view-tour/${id}`);
        } catch (err) {
            console.error(err);
            if (axios.isAxiosError(err) && err.response) {
                console.error('Server error:', err.response.data);
                console.error('Status:', err.response.status);
            }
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
                    <h1 className="text-2xl font-bold mb-4">Edit Tour</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {data.image && (
                            <div className="mb-4">
                                <label className="block font-semibold mb-2">Current image:</label>
                                <Image src={`${process.env.NEXT_PUBLIC_API_URL}/${data.image.replace('\\', '/')}`}
                                       alt="Tour" width={200} height={200} className="w-64 rounded"/>
                            </div>
                        )}

                        <div className="mb-4 flex space-x-4">
                            <div className="w-full">
                                <label className="block font-semibold mb-2">New image:</label>
                                <input type="file" accept="image/*"
                                       onChange={(e) => e.target.files?.[0] && setImageFile(e.target.files[0])}
                                       className="border border-gray-300 rounded p-2 w-full"/>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Type:</label>
                                <select value={data.tour_type_id} onChange={(e) => setData(prev => ({
                                    ...prev,
                                    tour_type_id: Number(e.target.value)
                                }))} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select type</option>
                                    {types.map((type) => <option key={type.id}
                                                                 value={type.id}>{type.type_en} / {type.type_tk} / {type.type_ru}</option>)}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Category:</label>
                                <select value={data.tour_cat_id} onChange={(e) => setData(prev => ({
                                    ...prev,
                                    tour_cat_id: Number(e.target.value)
                                }))} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select category</option>
                                    {cat.map((c) => <option key={c.id}
                                                            value={c.id}>{c.cat_en} / {c.cat_tk} / {c.cat_ru}</option>)}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Price:</label>
                                <input
                                    value={data.price || ''}
                                    onChange={(e) => setData(prev => ({...prev, price: e.target.value as any}))}
                                    type="text"
                                    placeholder="On request"
                                    className="border border-gray-300 rounded p-2 w-full"
                                />
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Popular:</label>
                                <select value={String(data.popular)}
                                        onChange={(e) => setData(prev => ({...prev, popular: Number(e.target.value)}))}
                                        required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="1">Yes</option>
                                    <option value="0">No</option>
                                </select>
                            </div>
                        </div>

                        <div className="tabs tabs-lift">
                            {LANGS.map(({key, label}, idx) => (
                                <>
                                    <input key={`tab-${key}`} type="radio" name="tour_edit_tabs" className="tab"
                                           aria-label={label} defaultChecked={idx === 0}/>
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2 capitalize">Title:</label>
                                            <TipTapEditor
                                                content={data[`title_${key}` as keyof TourData] as string}
                                                onChange={(content) => handleChange(`title_${key}` as keyof TourData, content)}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2 capitalize">Text:</label>
                                            <TipTapEditor
                                                content={data[`text_${key}` as keyof TourData] as string}
                                                onChange={(content) => handleChange(`text_${key}` as keyof TourData, content)}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2 capitalize">Destination:</label>
                                            <TipTapEditor
                                                content={data[`destination_${key}` as keyof TourData] as string}
                                                onChange={(content) => handleChange(`destination_${key}` as keyof TourData, content)}
                                            />
                                        </div>
                                        <div className="flex w-full space-x-4">
                                            <div className="mb-4 w-full">
                                                <label className="block font-semibold mb-2 capitalize">Duration:</label>
                                                <input
                                                    value={data[`duration_${key}` as keyof TourData] as string}
                                                    onChange={(e) => handleChange(`duration_${key}` as keyof TourData, e.target.value)}
                                                    type="text"
                                                    className="border border-gray-300 rounded p-2 w-full"
                                                />
                                            </div>
                                            <div className="mb-4 w-full">
                                                <label
                                                    className="block font-semibold mb-2 capitalize">Languages:</label>
                                                <input
                                                    value={data[`lang_${key}` as keyof TourData] as string}
                                                    onChange={(e) => handleChange(`lang_${key}` as keyof TourData, e.target.value)}
                                                    type="text"
                                                    className="border border-gray-300 rounded p-2 w-full"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ))}
                        </div>

                        <button type="submit"
                                className="bg text-white px-4 py-2 rounded flex items-center hover:bg-blue-700">
                            <DocumentIcon className="size-5 mr-2"/> Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditTour;