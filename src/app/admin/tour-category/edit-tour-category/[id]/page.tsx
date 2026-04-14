'use client';
import React, { FormEvent, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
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

type CatData = {
    cat_tk: string; cat_en: string; cat_ru: string;
    cat_ja: string; cat_ko: string; cat_zh: string; cat_ar: string;
};

const EMPTY: CatData = { cat_tk: '', cat_en: '', cat_ru: '', cat_ja: '', cat_ko: '', cat_zh: '', cat_ar: '' };

const EditTourCategory = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<CatData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-category/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = Array.isArray(response.data) ? response.data[0] : response.data;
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

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-category/${id}`, data, {
                headers: { Authorization: `Bearer ${token}` },
            });
            router.push('/admin/tour-category');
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
                    <h1 className="text-2xl font-bold mb-4">Edit Tour Category</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {LANGS.map(({ key, label }) => (
                            <div key={key} className="mb-4">
                                <label className="block text-gray-700 font-semibold mb-2">{label}:</label>
                                <input
                                    value={data[`cat_${key}` as keyof CatData]}
                                    onChange={(e) => setData(prev => ({ ...prev, [`cat_${key}`]: e.target.value }))}
                                    type="text"
                                    required={key === 'tk'}
                                    className="border border-gray-300 rounded p-2 w-full"
                                />
                            </div>
                        ))}

                        <button type="submit" className="bg text-white px-4 py-2 rounded flex items-center hover:bg-blue-700">
                            <DocumentIcon className="size-5 mr-2" /> Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditTourCategory;