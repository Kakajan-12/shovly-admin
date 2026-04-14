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

type AddressData = {
    address_tk: string; address_en: string; address_ru: string;
    address_ja: string; address_ko: string; address_zh: string; address_ar: string;
    location_id: string;
};

const EMPTY: AddressData = {
    address_tk: '', address_en: '', address_ru: '',
    address_ja: '', address_ko: '', address_zh: '', address_ar: '',
    location_id: ''
};

const EditAddress = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<AddressData>(EMPTY);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [locations, setLocations] = useState<{ id: number; location_tk: string; location_en: string; location_ru: string }[]>([]);

    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-location`);
                setLocations(await res.json());
            } catch (err) {
                console.error(err);
            }
        };
        fetchLocations();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = Array.isArray(response.data) ? response.data[0] : response.data;
                if (!raw) throw new Error("Данные не найдены");
                setData({
                    address_tk: raw.address_tk || '', address_en: raw.address_en || '', address_ru: raw.address_ru || '',
                    address_ja: raw.address_ja || '', address_ko: raw.address_ko || '',
                    address_zh: raw.address_zh || '', address_ar: raw.address_ar || '',
                    location_id: String(raw.location_id || ''),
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

    const handleEditorChange = (name: keyof AddressData, content: string) => {
        setData((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`,
                {
                    address_tk: data.address_tk, address_en: data.address_en, address_ru: data.address_ru,
                    address_ja: data.address_ja, address_ko: data.address_ko,
                    address_zh: data.address_zh, address_ar: data.address_ar,
                    location_id: data.location_id,
                },
                { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
            );
            router.push(`/admin/address/view-address/${id}`);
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
                    <h1 className="text-2xl font-bold mb-4">Edit Address</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        <div className="w-full">
                            <label className="block text-gray-700 font-semibold mb-2">Select Location:</label>
                            <select
                                value={data.location_id}
                                onChange={(e) => setData(prev => ({ ...prev, location_id: e.target.value }))}
                                required
                                className="border border-gray-300 rounded p-2 w-full"
                            >
                                <option value="">Select location</option>
                                {locations.map((loc) => (
                                    <option key={loc.id} value={loc.id}>
                                        {loc.location_en} / {loc.location_tk} / {loc.location_ru}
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
                                        name="address_edit_tabs"
                                        className="tab"
                                        aria-label={label}
                                        defaultChecked={idx === 0}
                                    />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Address:</label>
                                            <TipTapEditor
                                                content={data[`address_${key}` as keyof AddressData]}
                                                onChange={(content) => handleEditorChange(`address_${key}` as keyof AddressData, content)}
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

export default EditAddress;