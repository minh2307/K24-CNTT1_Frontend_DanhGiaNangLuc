import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 }) {
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadTick, setReloadTick] = useState(0);

    const refetch = useCallback(() => {
        setReloadTick((prev) => prev + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const trimmedQ = typeof q === 'string' ? q.trim() : '';

        async function load() {
            setLoading(true);
            setError('');
            try {
                const params = { page, limit };
                if (trimmedQ) params.q = trimmedQ;
                if (category) params.category = category;
                if (status) params.status = status;

                const res = await api.get('/products', {
                    params,
                    signal: controller.signal,
                });
                if (controller.signal.aborted) return;
                setData(res.data.data || []);
                setTotal(res.data.total ?? 0);
            } catch (err) {
                if (axios.isCancel(err) || controller.signal.aborted) return;
                setError(err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm');
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => {
            controller.abort();
        };
    }, [q, category, status, page, limit, reloadTick]);

    return { data, total, loading, error, refetch };
}
