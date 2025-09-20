// homework/homework/src/task-three/useSearchPosts.js
import { useState, useEffect, useRef, useCallback } from 'react';

// Функция debounce
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
};

// Функция для получения данных с Mock API
const fetchData = async (search, signal) => {
    try {
        // JSONPlaceholder не поддерживает search напрямую, 
        // поэтому получаем все посты и фильтруем локально
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', { signal });
        const posts = await response.json();
        
        if (!search) return posts.slice(0, 20); // Ограничиваем для лучшей производительности
        
        // Фильтруем посты по заголовку и содержанию
        return posts.filter(post => 
            post.title.toLowerCase().includes(search.toLowerCase()) ||
            post.body.toLowerCase().includes(search.toLowerCase())
        ).slice(0, 20);
    } catch (error) {
        if (error.name === 'AbortError') {
            // Запрос был отменен
            return [];
        }
        throw error;
    }
};

const useSearchPosts = () => {
    const [search, setSearch] = useState('');
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const abortControllerRef = useRef(null);

    // Функция для отмены предыдущего запроса
    const cancelPreviousRequest = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
    }, []);

    // Функция для выполнения поиска
    const searchPosts = useCallback(async (searchTerm) => {
        if (!searchTerm.trim()) {
            setPosts([]);
            return;
        }

        setLoading(true);
        setError(null);
        
        try {
            // Отменяем предыдущий запрос
            cancelPreviousRequest();
            
            // Создаем новый AbortController
            abortControllerRef.current = new AbortController();
            
            const results = await fetchData(searchTerm, abortControllerRef.current.signal);
            setPosts(results);
        } catch (err) {
            if (err.name !== 'AbortError') {
                setError('Failed to fetch posts');
                console.error('Error fetching posts:', err);
            }
        } finally {
            setLoading(false);
        }
    }, [cancelPreviousRequest]);

    // Debounced версия функции поиска
    const debouncedSearchPosts = useCallback(
        debounce(searchPosts, 300),
        [searchPosts]
    );

    // Эффект для выполнения поиска при изменении search
    useEffect(() => {
        debouncedSearchPosts(search);
    }, [search, debouncedSearchPosts]);

    // Очищаем запрос при размонтировании компонента
    useEffect(() => {
        return () => {
            cancelPreviousRequest();
        };
    }, [cancelPreviousRequest]);

    return {
        search,
        setSearch,
        posts,
        loading,
        error
    };
};

export default useSearchPosts;