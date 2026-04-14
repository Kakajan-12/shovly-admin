'use client';
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import { DocumentIcon } from "@heroicons/react/16/solid";
import Image from "next/image";
import TipTapEditor from "@/Components/TipTapEditor";

interface BlogData {
    title_tk: string; text_tk: string;
    title_en: string; text_en: string;
    title_ru: string; text_ru: string;
    title_ja: string; text_ja: string;
    title_ko: string; text_ko: string;
    title_zh: string; text_zh: string;
    title_ar: string; text_ar: string;
    image: string;
}

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

const EMPTY: BlogData = {
    title_tk: '', text_tk: '',
    title_en: '', text_en: '',
    title_ru: '', text_ru: '',
    title_ja: '', text_ja: '',
    title_ko: '', text_ko: '',
    title_zh: '', text_zh: '',
    title_ar: '', text_ar: '',
    image: ''
};

const EditBlog = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<BlogData>(EMPTY);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const raw = Array.isArray(response.data) ? response.data[0] : response.data;
                if (!raw) throw new Error("Данные не найдены");
                setData({
                    title_tk: raw.title_tk || '', text_tk: raw.text_tk || '',
                    title_en: raw.title_en || '', text_en: raw.text_en || '',
                    title_ru: raw.title_ru || '', text_ru: raw.text_ru || '',
                    title_ja: raw.title_ja || '', text_ja: raw.text_ja || '',
                    title_ko: raw.title_ko || '', text_ko: raw.text_ko || '',
                    title_zh: raw.title_zh || '', text_zh: raw.text_zh || '',
                    title_ar: raw.title_ar || '', text_ar: raw.text_ar || '',
                    image: raw.image || '',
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

    const handleEditorChange = (name: keyof BlogData, content: string) => {
        setData((prev) => ({ ...prev, [name]: content }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) throw new Error("Токен не найден");

            const formData = new FormData();
            LANGS.forEach(({ key }) => {
                formData.append(`title_${key}`, data[`title_${key}` as keyof BlogData]);
                formData.append(`text_${key}`,  data[`text_${key}`  as keyof BlogData]);
            });
            formData.append('image', imageFile ?? data.image);

            await axios.put(
                `${process.env.NEXT_PUBLIC_API_URL}/api/blogs/${id}`,
                formData,
                { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }
            );
            router.push(`/admin/blogs/view-blog/${id}`);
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
                    <h1 className="text-2xl font-bold mb-4">Edit Blog</h1>
                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded shadow">
                        {data.image && (
                            <div className="mb-4">
                                <label className="block font-semibold mb-2">Current image:</label>
                                <Image
                                    src={`${process.env.NEXT_PUBLIC_API_URL}/${data.image.replace('\\', '/')}`}
                                    alt="Blog"
                                    width={200}
                                    height={200}
                                    className="w-64 rounded"
                                />
                            </div>
                        )}
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">New image:</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => e.target.files?.[0] && setImageFile(e.target.files[0])}
                                className="border border-gray-300 rounded p-2 w-full"
                            />
                        </div>

                        <div className="tabs tabs-lift">
                            {LANGS.map(({ key, label }, idx) => (
                                <>
                                    <input
                                        key={`tab-${key}`}
                                        type="radio"
                                        name="blog_edit_tabs"
                                        className="tab"
                                        aria-label={label}
                                        defaultChecked={idx === 0}
                                    />
                                    <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Title:</label>
                                            <TipTapEditor
                                                content={data[`title_${key}` as keyof BlogData]}
                                                onChange={(content) => handleEditorChange(`title_${key}` as keyof BlogData, content)}
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block font-semibold mb-2">Text:</label>
                                            <TipTapEditor
                                                content={data[`text_${key}` as keyof BlogData]}
                                                onChange={(content) => handleEditorChange(`text_${key}` as keyof BlogData, content)}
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

export default EditBlog;