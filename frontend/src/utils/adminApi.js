import axios from 'axios'

const API_BASE_URL = 'http://localhost:5000/api/v1'

export const createAuthorizedClient = (token) => {
    const client = axios.create({
        baseURL: API_BASE_URL,
    })

    client.interceptors.request.use((config) => {
        const nextConfig = { ...config }

        if (token) {
            nextConfig.headers = {
                ...nextConfig.headers,
                Authorization: `Bearer ${token}`,
                'x-auth-token': token,
            }
        }

        return nextConfig
    })

    return client
}

export const api = axios.create({
    baseURL: API_BASE_URL,
})

export { API_BASE_URL }
