'use client';

import React, { useEffect, useState, Fragment } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios, { AxiosError } from 'axios';
import Sidebar from "@/Components/Sidebar";
import TokenTimer from "@/Components/TokenTimer";
import { Menu, Transition } from '@headlessui/react';
import { ChevronDownIcon, PencilIcon, TrashIcon } from '@heroicons/react/16/solid';

interface ServiceData {
    address_tk: string; address_en: string; address_ru: string;
    address_ja: string; address_ko: string; address_zh: string; address_ar: string;
    location_tk: string; location_en: string; location_ru: string;
    location_ja: string; location_ko: string; location_zh: string; location_ar: string;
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

const ViewAddress = () => {
    const { id } = useParams();
    const [data, setData] = useState<ServiceData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setData(response.data[0]);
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
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/contact-address/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            router.push('/admin/address');
        } catch (err) {
            console.error(err);
        } finally {
            setIsDeleting(false);
            setShowModal(false);
        }
    };

    if (error) return <div>{error}</div>;
    if (!data) return <div>Loading...</div>;

    return (
        <div className="flex bg-gray-200 h-screen">
            <Sidebar />
            <div className="flex-1 p-10 ml-62">
                <TokenTimer />
                <div className="mt-8">
                    <div className="w-full flex justify-between">
                        <h2 className="text-2xl font-bold mb-4">View Address</h2>
                        <Menu as="div" className="relative inline-block text-left">
                            <Menu.Button className="inline-flex items-center gap-2 rounded-md bg-gray-800 py-1.5 px-3 text-sm font-semibold text-white shadow-inner hover:bg-gray-700 focus:outline-none cursor-pointer">
                                Options <ChevronDownIcon className="w-4 h-4 fill-white/60" />
                            </Menu.Button>
                            <Transition
                                as={Fragment}
                                enter="transition ease-out duration-100"
                                enterFrom="transform opacity-0 scale-95"
                                enterTo="transform opacity-100 scale-100"
                                leave="transition ease-in duration-75"
                                leaveFrom="transform opacity-100 scale-100"
                                leaveTo="transform opacity-0 scale-95"
                            >
                                <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                    <div className="py-1">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={() => router.push(`/admin/address/edit-address/${id}`)}
                                                    className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex w-full items-center px-4 py-2 text-sm cursor-pointer`}
                                                >
                                                    <PencilIcon className="w-4 h-4 mr-2 text-gray-400" /> Edit
                                                </button>
                                            )}
                                        </Menu.Item>
                                        <div className="border-t border-gray-100"></div>
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={() => setShowModal(true)}
                                                    className={`${active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'} group flex w-full items-center px-4 py-2 text-sm cursor-pointer`}
                                                >
                                                    <TrashIcon className="w-4 h-4 mr-2 text-gray-400" /> Delete
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </div>
                                </Menu.Items>
                            </Transition>
                        </Menu>
                    </div>

                    <div className="bg-white p-4 rounded-md border-gray-200 flex gap-6">
                        {/* Location block */}
                        <div className="min-w-[200px] border-r border-gray-100 pr-6">
                            <div className="font-bold text-lg mb-3">Location</div>
                            {LANGS.map(({ key, label }) => {
                                const loc = data[`location_${key}` as keyof ServiceData];
                                if (!loc) return null;
                                return (
                                    <div key={key} className="mb-2">
                                        <span className="text-xs font-semibold text-gray-400 uppercase">{label}:</span>
                                        <div className="text-sm" dangerouslySetInnerHTML={{ __html: loc }} />
                                    </div>
                                );
                            })}
                        </div>

                        {/* Address block */}
                        <div className="flex-1 space-y-6 divide-y divide-gray-100">
                            {LANGS.map(({ key, label }) => {
                                const address = data[`address_${key}` as keyof ServiceData];
                                if (!address) return null;
                                return (
                                    <div key={key} className="pt-4 first:pt-0">
                                        <div className="font-bold text-lg mb-2">{label}</div>
                                        <div>
                                            <strong>Address:</strong>
                                            <div dangerouslySetInnerHTML={{ __html: address }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 flex items-center justify-center bg-opacity-50 z-50">
                        <div className="bg-white p-6 rounded shadow-md w-96">
                            <h2 className="text-lg font-bold mb-4">Remove Address</h2>
                            <p className="mb-6">Are you sure you want to delete this address?</p>
                            <div className="flex justify-end space-x-4">
                                <button className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400" onClick={() => setShowModal(false)} disabled={isDeleting}>
                                    Cancel
                                </button>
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

export default ViewAddress;