'use client';
import React, { useEffect, useState, Fragment } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios, { AxiosError } from 'axios';
import Image from 'next/image';
import Sidebar from '@/Components/Sidebar';
import TokenTimer from '@/Components/TokenTimer';
import { Menu, Transition } from '@headlessui/react';
import { ChevronDownIcon, PencilIcon, TrashIcon } from '@heroicons/react/16/solid';

type TourData = { image?: string; [key: string]: string | undefined; };

const LANGS = [
    { key: 'tk', label: 'Turkmen' },
    { key: 'en', label: 'English' },
    { key: 'ru', label: 'Russian' },
    { key: 'ja', label: 'Japanese' },
    { key: 'ko', label: 'Korean' },
    { key: 'zh', label: 'Chinese' },
    { key: 'ar', label: 'Arabic' },
];

const FIELDS = [
    { key: 'title',       label: 'Title' },
    { key: 'text',        label: 'Text' },
    { key: 'destination', label: 'Destination' },
    { key: 'duration',    label: 'Duration' },
    { key: 'lang',        label: 'Lang' },
    { key: 'type',        label: 'Type' },
];

const ViewTour = () => {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<TourData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/tours/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setData(response.data);
            } catch (err) {
                const axiosError = err as AxiosError;
                setError('Ошибка при получении данных');
                if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) router.push('/');
            }
        };
        if (id) fetchData();
    }, [id, router]);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const token = localStorage.getItem('auth_token');
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/tours/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            router.push('/admin/tours');
        } catch (err) {
            console.error(err);
        } finally {
            setIsDeleting(false);
            setShowModal(false);
        }
    };

    if (error) return <div className="text-red-500 p-4">{error}</div>;
    if (!data) return <div className="p-4">Загрузка...</div>;

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">View Tour</h2>
                        <Menu as="div" className="relative inline-block text-left">
                            <Menu.Button className="inline-flex items-center gap-2 rounded-md bg-gray-800 py-1.5 px-3 text-sm font-semibold text-white hover:bg-gray-700">
                                Options <ChevronDownIcon className="w-4 h-4 fill-white/60" />
                            </Menu.Button>
                            <Transition
                                as={Fragment}
                                enter="transition ease-out duration-100" enterFrom="transform opacity-0 scale-95" enterTo="transform opacity-100 scale-100"
                                leave="transition ease-in duration-75" leaveFrom="transform opacity-100 scale-100" leaveTo="transform opacity-0 scale-95"
                            >
                                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                                    <div className="py-1">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button onClick={() => router.push(`/admin/tours/edit-tour/${id}`)} className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex items-center w-full px-4 py-2 text-sm`}>
                                                    <PencilIcon className="w-4 h-4 mr-2 text-gray-400" /> Edit
                                                </button>
                                            )}
                                        </Menu.Item>
                                        <div className="border-t border-gray-100" />
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button onClick={() => setShowModal(true)} className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex items-center w-full px-4 py-2 text-sm`}>
                                                    <TrashIcon className="w-4 h-4 mr-2 text-gray-400" /> Delete
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </div>
                                </Menu.Items>
                            </Transition>
                        </Menu>
                    </div>

                    <div className="bg-white p-6 rounded-md shadow flex gap-6">
                        {/* Left: image + meta */}
                        <div className="shrink-0 w-64 space-y-4">
                            {data.image && (
                                <Image
                                    src={`${process.env.NEXT_PUBLIC_API_URL}/${data.image.replace('\\', '/')}`}
                                    alt="Tour"
                                    width={600}
                                    height={400}
                                    className="rounded w-full object-cover"
                                />
                            )}
                            <div><strong>Popular:</strong> <p>{data.popular ? 'Yes' : 'No'}</p></div>
                            <div><strong>Price:</strong> <p>{data.price || '—'}</p></div>
                            <div>
                                <strong>Category:</strong>
                                {['tk', 'en', 'ru'].map(k => data[`cat_${k}`] && <p key={k} className="text-sm text-gray-600">{data[`cat_${k}`]} ({k.toUpperCase()})</p>)}
                            </div>
                            <div>
                                <strong>Type:</strong>
                                {['tk', 'en', 'ru'].map(k => data[`type_${k}`] && <p key={k} className="text-sm text-gray-600">{data[`type_${k}`]} ({k.toUpperCase()})</p>)}
                            </div>
                        </div>

                        {/* Right: lang tabs */}
                        <div className="flex-1 space-y-6 divide-y divide-gray-100">
                            {LANGS.map(({ key, label }) => {
                                const hasContent = FIELDS.some(f => data[`${f.key}_${key}`]);
                                if (!hasContent) return null;
                                return (
                                    <div key={key} className="pt-4 first:pt-0">
                                        <div className="font-bold text-lg mb-3">{label}</div>
                                        <div className="space-y-2">
                                            {FIELDS.map(({ key: field, label: fieldLabel }) => {
                                                const value = data[`${field}_${key}`];
                                                if (!value) return null;
                                                return (
                                                    <div key={field}>
                                                        <strong>{fieldLabel}:</strong>
                                                        <div dangerouslySetInnerHTML={{ __html: value }} />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
                        <div className="bg-white p-6 rounded shadow-md w-96">
                            <h2 className="text-lg font-bold mb-4">Remove Tour</h2>
                            <p className="mb-6">Are you sure you want to delete this tour?</p>
                            <div className="flex justify-end space-x-4">
                                <button className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400" onClick={() => setShowModal(false)} disabled={isDeleting}>Cancel</button>
                                <button className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600" onClick={handleDelete} disabled={isDeleting}>
                                    {isDeleting ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewTour;