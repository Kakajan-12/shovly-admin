"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import Sidebar from "@/Components/Sidebar";

interface FAQItem {
    id: number;
    title_tk: string; text_tk: string;
    title_en: string; text_en: string;
    title_ru: string; text_ru: string;
    title_ja: string; text_ja: string;
    title_ko: string; text_ko: string;
    title_zh: string; text_zh: string;
    title_ar: string; text_ar: string;
}

const LANGUAGES = [
    { code: "tk", label: "Türkmen" },
    { code: "en", label: "English" },
    { code: "ru", label: "Русский" },
    { code: "ja", label: "日本語" },
    { code: "ko", label: "한국어" },
    { code: "zh", label: "中文" },
    { code: "ar", label: "العربية" },
] as const;

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const FAQ_ENDPOINT = `${API_URL}/api/faq`;

const emptyForm: Omit<FAQItem, "id"> = {
    title_tk: "", text_tk: "",
    title_en: "", text_en: "",
    title_ru: "", text_ru: "",
    title_ja: "", text_ja: "",
    title_ko: "", text_ko: "",
    title_zh: "", text_zh: "",
    title_ar: "", text_ar: "",
};

export default function FAQ() {
    const router = useRouter();

    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeLang, setActiveLang] = useState<string>("ru");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<Omit<FAQItem, "id">>(emptyForm);
    const [submitting, setSubmitting] = useState(false);

    // ВАЖНО: ключ именно "auth_token" — как в login/page.tsx
    const getAuthHeaders = () => {
        const token = localStorage.getItem("auth_token");
        return { Authorization: `Bearer ${token}` };
    };

    const handleAxiosError = (err: unknown, fallback: string) => {
        const axiosError = err as AxiosError;
        if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) {
            router.push("/");
            return;
        }
        alert(fallback);
    };

    const fetchFaqs = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = localStorage.getItem("auth_token");
            if (!token) {
                router.push("/");
                return;
            }

            const res = await axios.get(FAQ_ENDPOINT, { headers: getAuthHeaders() });
            setFaqs(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            const axiosError = err as AxiosError;
            if (axios.isAxiosError(axiosError) && axiosError.response?.status === 401) {
                router.push("/");
                return;
            }
            setError("Не удалось загрузить FAQ");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFaqs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (item: FAQItem) => {
        setEditingId(item.id);
        const { id, ...rest } = item;
        setForm(rest);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleChange = (field: keyof typeof emptyForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);

            if (editingId) {
                await axios.put(`${FAQ_ENDPOINT}/${editingId}`, form, {
                    headers: getAuthHeaders(),
                });
            } else {
                await axios.post(FAQ_ENDPOINT, form, {
                    headers: getAuthHeaders(),
                });
            }

            await fetchFaqs();
            closeModal();
        } catch (err) {
            handleAxiosError(err, "Ошибка сохранения");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Удалить этот FAQ?")) return;
        try {
            await axios.delete(`${FAQ_ENDPOINT}/${id}`, {
                headers: getAuthHeaders(),
            });
            await fetchFaqs();
        } catch (err) {
            handleAxiosError(err, "Ошибка удаления");
        }
    };

    return (
        <div className="flex bg-gray-200 min-h-screen">
            <Sidebar />

            <main className="flex-1 p-6 ml-72">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">FAQ</h1>
                    <button
                        onClick={openCreate}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow"
                    >
                        + Add FAQ
                    </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                    {LANGUAGES.map((l) => (
                        <button
                            key={l.code}
                            onClick={() => setActiveLang(l.code)}
                            className={`px-3 py-1 rounded-md text-sm transition ${
                                activeLang === l.code
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            {l.label}
                        </button>
                    ))}
                </div>

                {loading && <p className="text-gray-600">Loading...</p>}
                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                        Ошибка: {error}
                    </div>
                )}

                {!loading && !error && (
                    <div className="space-y-3">
                        {faqs.length === 0 && <p className="text-gray-500">No data</p>}

                        {faqs.map((item) => {
                            const title = item[`title_${activeLang}` as keyof FAQItem] as string;
                            const text = item[`text_${activeLang}` as keyof FAQItem] as string;

                            return (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-lg shadow p-4 flex justify-between items-start gap-4"
                                >
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-gray-800 break-words">
                                            {title || (
                                                <span className="text-gray-400 italic">— no title —</span>
                                            )}
                                        </h3>
                                        <p className="text-gray-600 mt-1 break-words whitespace-pre-wrap">
                                            {text || (
                                                <span className="text-gray-400 italic">— no text —</span>
                                            )}
                                        </p>
                                    </div>

                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            onClick={() => openEdit(item)}
                                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <h2 className="text-xl font-bold mb-4">
                                    {editingId ? "Редактировать FAQ" : "Создать FAQ"}
                                </h2>

                                <div className="space-y-6">
                                    {LANGUAGES.map((l) => (
                                        <div key={l.code} className="border-t pt-4">
                                            <h3 className="font-semibold text-gray-700 mb-2">{l.label}</h3>

                                            <label className="block text-sm text-gray-600 mb-1">Title</label>
                                            <input
                                                type="text"
                                                value={form[`title_${l.code}` as keyof typeof emptyForm]}
                                                onChange={(e) =>
                                                    handleChange(
                                                        `title_${l.code}` as keyof typeof emptyForm,
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full border rounded p-2 mb-3"
                                            />

                                            <label className="block text-sm text-gray-600 mb-1">Text</label>
                                            <textarea
                                                value={form[`text_${l.code}` as keyof typeof emptyForm]}
                                                onChange={(e) =>
                                                    handleChange(
                                                        `text_${l.code}` as keyof typeof emptyForm,
                                                        e.target.value
                                                    )
                                                }
                                                rows={4}
                                                className="w-full border rounded p-2"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end gap-2 mt-6">
                                    <button
                                        onClick={closeModal}
                                        disabled={submitting}
                                        className="px-4 py-2 border rounded hover:bg-gray-100"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={submitting}
                                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {submitting ? "Сохранение..." : "Сохранить"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
