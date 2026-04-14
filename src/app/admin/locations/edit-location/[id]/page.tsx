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

type LocationData = {
    location_tk: string; location_en: string; location_ru: string;
    location_ja: string; location_ko: string; location_zh: string; location_ar: string;
};

const EMPTY: LocationData = {
    location_tk: '', location_en: '', location_ru: '',
    location_ja: '', location_ko: '', location_zh: '', location_ar: '',
};

const EditLocationAddress = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<LocationData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-location/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = Array.isArray(response.data) ? response.data[0] : response.data;
                if (!raw) throw new Error("Данные не найдены");
                setData({
                    location_tk: raw.location_tk || '', location_en: raw.location_en || '', location_ru: raw.location_ru || '',
                    location_ja: raw.location_ja || '', location_ko: raw.location_ko || '',
                    location_zh: raw.location_zh || '', location_ar: raw.location_ar || '',
                });
            } catch (err) {
                console.error(err);
                setError('Ошибка при загрузке');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const handleEditorChange = (name: keyof LocationData, content: string) => {
        setData((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/contact-location/${id}`,
                { ...data },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            router.push(`/admin/locations/view-location/${id}`);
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
                    <h1 className="text-2xl font-bold mb-4">Edit Contact Location</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        <div className="tabs tabs-lift">
                            {LANGS.map(({ key, label }, idx) => (
                                <>
                                    <input
                                        key={`tab-${key}`}
                                        type="radio"
                                        name="location_edit_tabs"
                                        className="tab"
                                        aria-label={label}
                                        defaultChecked={idx === 0}
                                    />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Address Location:</label>
                                            <TipTapEditor
                                                content={data[`location_${key}` as keyof LocationData]}
                                                onChange={(content) => handleEditorChange(`location_${key}` as keyof LocationData, content)}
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

export default EditLocationAddress;