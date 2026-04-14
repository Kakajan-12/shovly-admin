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

type HotelData = {
    image: string; rating: number; location_id: number;
    title_tk: string; title_en: string; title_ru: string; title_ja: string; title_ko: string; title_zh: string; title_ar: string;
    text_tk: string;  text_en: string;  text_ru: string;  text_ja: string;  text_ko: string;  text_zh: string;  text_ar: string;
};

const EMPTY: HotelData = {
    image: '', rating: 0, location_id: 0,
    title_tk: '', title_en: '', title_ru: '', title_ja: '', title_ko: '', title_zh: '', title_ar: '',
    text_tk: '',  text_en: '',  text_ru: '',  text_ja: '',  text_ko: '',  text_zh: '',  text_ar: '',
};

const EditHotel = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<HotelData>(EMPTY);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [locations, setLocations] = useState<{ id: number; location_tk: string; location_en: string; location_ru: string }[]>([]);

    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/hotel-location`);
                setLocations(await res.json());
            } catch (err) { console.error(err); }
        };
        fetchLocations();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels/${id}`, {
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

    const handleChange = (name: keyof HotelData, value: string) => {
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            const formData = new FormData();
            formData.append('rating', String(data.rating));
            formData.append('location_id', String(data.location_id));
            formData.append('image', imageFile ?? data.image);
            LANGS.forEach(({ key }) => {
                formData.append(`title_${key}`, data[`title_${key}` as keyof HotelData] as string);
                formData.append(`text_${key}`,  data[`text_${key}`  as keyof HotelData] as string);
            });
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/api/hotels/${id}`, formData, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
            });
            router.push(`/admin/hotels/view-hotel/${id}`);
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
                    <h1 className="text-2xl font-bold mb-4">Edit Hotel</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {data.image && (
                            <div className="mb-4">
                                <label className="block font-semibold mb-2">Current image:</label>
                                <Image src={`${process.env.NEXT_PUBLIC_API_URL}/${data.image.replace('\\', '/')}`} alt="hotel" width={200} height={200} className="w-64 rounded" />
                            </div>
                        )}

                        <div className="mb-4 flex space-x-4">
                            <div className="w-full">
                                <label className="block font-semibold mb-2">New image:</label>
                                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && setImageFile(e.target.files[0])} className="border border-gray-300 rounded p-2 w-full" />
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Select Location:</label>
                                <select value={data.location_id} onChange={(e) => setData(prev => ({ ...prev, location_id: Number(e.target.value) }))} required className="border border-gray-300 rounded p-2 w-full">
                                    <option value="">Select location</option>
                                    {locations.map((loc) => (
                                        <option key={loc.id} value={loc.id}>{loc.location_en} / {loc.location_tk} / {loc.location_ru}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Rating:</label>
                                <input value={data.rating} onChange={(e) => setData(prev => ({ ...prev, rating: Number(e.target.value) }))} type="number" required className="border border-gray-300 rounded p-2 w-full" />
                            </div>
                        </div>

                        <div className="tabs tabs-lift">
                            {LANGS.map(({ key, label }, idx) => (
                                <>
                                    <input key={`tab-${key}`} type="radio" name="hotel_edit_tabs" className="tab" aria-label={label} defaultChecked={idx === 0} />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Title:</label>
                                            <TipTapEditor content={data[`title_${key}` as keyof HotelData] as string} onChange={(c) => handleChange(`title_${key}` as keyof HotelData, c)} />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Text:</label>
                                            <TipTapEditor content={data[`text_${key}` as keyof HotelData] as string} onChange={(c) => handleChange(`text_${key}` as keyof HotelData, c)} />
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

export default EditHotel;