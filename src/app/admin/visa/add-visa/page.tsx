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

type LangData = { [key: string]: string };

const AddVisa = () => {
    const [isClient, setIsClient] = useState(false);
    const [titles, setTitles] = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const [texts,  setTexts]  = useState<LangData>({ tk: '', en: '', ru: '', ja: '', ko: '', zh: '', ar: '' });
    const router = useRouter();

    useEffect(() => { setIsClient(true); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/visa`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    title_tk: titles.tk, title_en: titles.en, title_ru: titles.ru,
                    title_ja: titles.ja, title_ko: titles.ko, title_zh: titles.zh, title_ar: titles.ar,
                    text_tk:  texts.tk,  text_en:  texts.en,  text_ru:  texts.ru,
                    text_ja:  texts.ja,  text_ko:  texts.ko,  text_zh:  texts.zh,  text_ar:  texts.ar,
                }),
            });

            if (response.ok) {
                router.push('/admin/visa');
            } else {
                console.error('Error:', await response.text());
            }
        } catch (error) {
            console.error('Request error:', error);
        }
    };

    return (
        <div className="flex bg-gray-200">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="w-full mx-auto p-6 border border-gray-300 rounded-lg shadow-lg bg-white">
                        <h2 className="text-2xl font-bold mb-4 text-left">Add New Visa</h2>

                        {isClient && (
                            <div className="tabs tabs-lift">
                                {LANGS.map(({ key, label }, idx) => (
                                    <>
                                        <input
                                            key={`tab-${key}`}
                                            type="radio"
                                            name="visa_tabs"
                                            className="tab"
                                            aria-label={label}
                                            defaultChecked={idx === 0}
                                        />
                                        <div key={`content-${key}`} className="tab-content bg-base-100 border-base-300 p-6">
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Title:</label>
                                                <TipTapEditor
                                                    content={titles[key]}
                                                    onChange={(content) => setTitles(prev => ({ ...prev, [key]: content }))}
                                                />
                                            </div>
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                <TipTapEditor
                                                    content={texts[key]}
                                                    onChange={(content) => setTexts(prev => ({ ...prev, [key]: content }))}
                                                />
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add Visa
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddVisa;