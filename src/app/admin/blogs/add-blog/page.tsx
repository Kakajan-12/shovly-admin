'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';
import TipTapEditor from '@/Components/TipTapEditor';

const AddBlog = () => {
    const [isClient, setIsClient] = useState(false);
    const [image, setImage] = useState<File | null>(null);
    const [title_tk, setTitleTk] = useState('');
    const [title_en, setTitleEn] = useState('');
    const [title_ru, setTitleRu] = useState('');
    const [title_ja, setTitleJa] = useState('');
    const [title_ko, setTitleKo] = useState('');
    const [title_zh, setTitleZh] = useState('');
    const [title_ar, setTitleAr] = useState('');
    const [text_tk, setTextTk] = useState('');
    const [text_en, setTextEn] = useState('');
    const [text_ru, setTextRu] = useState('');
    const [text_ja, setTextJa] = useState('');
    const [text_ko, setTextKo] = useState('');
    const [text_zh, setTextZh] = useState('');
    const [text_ar, setTextAr] = useState('');
    const [date, setDate] = useState('');

    const router = useRouter();

    useEffect(() => { setIsClient(true); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('auth_token');
        if (!token) return;

        const formData = new FormData();
        if (!image) { console.error('No image selected.'); return; }
        formData.append('image', image);
        formData.append('title_tk', title_tk);
        formData.append('title_en', title_en);
        formData.append('title_ru', title_ru);
        formData.append('title_ja', title_ja);
        formData.append('title_ko', title_ko);
        formData.append('title_zh', title_zh);
        formData.append('title_ar', title_ar);
        formData.append('text_tk', text_tk);
        formData.append('text_en', text_en);
        formData.append('text_ru', text_ru);
        formData.append('text_ja', text_ja);
        formData.append('text_ko', text_ko);
        formData.append('text_zh', text_zh);
        formData.append('text_ar', text_ar);
        formData.append('date', date);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/blogs`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (response.ok) {
                router.push('/admin/blogs');
            } else {
                console.error('Error:', await response.text());
            }
        } catch (error) {
            console.error('Request error:', error);
        }
    };

    const tabs = [
        { label: 'Turkmen',  title: title_tk, setTitle: setTitleTk, text: text_tk, setText: setTextTk },
        { label: 'English',  title: title_en, setTitle: setTitleEn, text: text_en, setText: setTextEn },
        { label: 'Russian',  title: title_ru, setTitle: setTitleRu, text: text_ru, setText: setTextRu },
        { label: 'Japanese', title: title_ja, setTitle: setTitleJa, text: text_ja, setText: setTextJa },
        { label: 'Korean',   title: title_ko, setTitle: setTitleKo, text: text_ko, setText: setTextKo },
        { label: 'Chinese',  title: title_zh, setTitle: setTitleZh, text: text_zh, setText: setTextZh },
        { label: 'Arabic',   title: title_ar, setTitle: setTitleAr, text: text_ar, setText: setTextAr },
    ];

    return (
        <div className="flex bg-gray-200">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="w-full mx-auto p-6 border border-gray-300 rounded-lg shadow-lg bg-white">
                        <h2 className="text-2xl font-bold mb-4 text-left">Add New Blog</h2>

                        <div className="mb-4 flex space-x-4">
                            <div className="w-full">
                                <label className="block text-gray-700 font-semibold mb-2">Image:</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => e.target.files?.[0] && setImage(e.target.files[0])}
                                    required
                                    className="border border-gray-300 rounded p-2 w-full focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">Date:</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                    className="border border-gray-300 rounded p-2 w-full focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
                                />
                            </div>
                        </div>

                        {isClient && (
                            <div className="tabs tabs-lift">
                                {tabs.map((tab, idx) => (
                                    <>
                                        <input
                                            key={`tab-${idx}`}
                                            type="radio"
                                            name="blog_tabs"
                                            className="tab"
                                            aria-label={tab.label}
                                            defaultChecked={idx === 0}
                                        />
                                        <div key={`content-${idx}`} className="tab-content bg-base-100 border-base-300 p-6">
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Title:</label>
                                                <TipTapEditor content={tab.title} onChange={tab.setTitle} />
                                            </div>
                                            <div className="mb-4">
                                                <label className="block text-gray-700 font-semibold mb-2">Text:</label>
                                                <TipTapEditor content={tab.text} onChange={tab.setText} />
                                            </div>
                                        </div>
                                    </>
                                ))}
                            </div>
                        )}

                        <button type="submit" className="w-full bg hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150">
                            Add Blog
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddBlog;