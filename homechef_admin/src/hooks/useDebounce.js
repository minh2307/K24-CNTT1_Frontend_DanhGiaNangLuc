import { useEffect, useState } from 'react';

/**
 * Trả về giá trị bị trì hoãn (debounced) sau `delay` ms kể từ lần thay đổi cuối cùng.
 * Dùng để tránh gọi API liên tục khi người dùng đang gõ.
 *
 * @param {any} value - Giá trị cần debounce
 * @param {number} delay - Thời gian trì hoãn tính bằng ms (mặc định 450)
 * @returns {any} Giá trị debounced
 */
export default function useDebounce(value, delay = 450) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
}
