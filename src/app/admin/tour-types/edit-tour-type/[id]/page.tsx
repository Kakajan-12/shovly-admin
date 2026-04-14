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

type TypeData = {
    type_tk: string; type_en: string; type_ru: string;
    type_ja: string; type_ko: string; type_zh: string; type_ar: string;
};

const EMPTY: TypeData = { type_tk: '', type_en: '', type_ru: '', type_ja: '', type_ko: '', type_zh: '', type_ar: '' };

const EditTourType = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<TypeData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-types/${id}`, {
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

    const handleChange = (key: string, value: string) => {
        setData(prev => ({ ...prev, [`type_${key}`]: value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/api/tour-types/${id}`, data, {
                headers: { Authorization: `Bearer ${token}` },
            });
            router.push('/admin/tour-types');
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
                    <h1 className="text-2xl font-bold mb-4">Edit Tour Type</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {LANGS.map(({ key, label }) => (
                            <div key={key} className="mb-4">
                                <label className="block text-gray-700 font-semibold mb-2">{label}:</label>
                                <input
                                    value={data[`type_${key}` as keyof TypeData]}
                                    onChange={(e) => handleChange(key, e.target.value)}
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

export default EditTourType;