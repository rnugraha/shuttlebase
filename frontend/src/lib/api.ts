import axios from "axios";

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
});

// Get token from localStorage on each request when available
api.interceptors.request.use((config) => {
	const token = localStorage.getItem("token");
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// When getting 401-Unauthorised error, remove token and redirect to login page.
// Skip the login request itself: a 401 there means wrong credentials, and the
// login page needs to show that error instead of being reloaded.
api.interceptors.response.use(
	(response) => response,
	(error) => {
		const isLoginRequest = error.config?.url === "/auth/login";
		if (error.response?.status === 401 && !isLoginRequest) {
			localStorage.removeItem("token");
			window.location.href = "/login";
		}
		return Promise.reject(error);
	},
);

export default api;
