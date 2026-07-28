import axios, { type AxiosInstance } from 'axios';
import { TOKEN_KEY, USUARIO_KEY } from '@/shared/utils/storage-keys';

export class BaseApi {
    private readonly instance: AxiosInstance;

    constructor(baseURL: string = import.meta.env.VITE_API_URL) {
        this.instance = axios.create({
            baseURL,
            headers: { 'Content-Type': 'application/json' },
        });

        this.instance.interceptors.request.use((config) => {
            const token = localStorage.getItem(TOKEN_KEY);
            if (token) config.headers.Authorization = `Bearer ${token}`;
            return config;
        });

        this.instance.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    localStorage.removeItem(TOKEN_KEY);
                    localStorage.removeItem(USUARIO_KEY);
                    if (window.location.pathname !== '/login') window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        );
    }

    get http(): AxiosInstance {
        return this.instance;
    }
}