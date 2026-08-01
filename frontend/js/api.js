// API CLIENT FOR IT ASSET MANAGEMENT APP

const API_BASE_URL = window.location.origin;

class ApiClient {
    constructor() {
        this.tokenKey = "cs_asset_mgr_token";
    }

    // Get auth token from local storage
    getToken() {
        return localStorage.getItem(this.tokenKey);
    }

    // Set auth token in local storage
    setToken(token) {
        localStorage.setItem(this.tokenKey, token);
    }

    // Clear auth token
    clearToken() {
        localStorage.removeItem(this.tokenKey);
    }

    // Is user authenticated?
    isAuthenticated() {
        return !!this.getToken();
    }

    // Main fetch wrapper with authorization headers
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = { ...options.headers };

        // Attach JWT token if logged in
        const token = this.getToken();
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        // Setup JSON body
        if (options.body && !(options.body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(options.body);
        }

        const config = { ...options, headers };

        try {
            const response = await fetch(url, config);
            
            if (response.status === 401) {
                if (endpoint !== "/api/auth/login") {
                    // Token expired or invalid
                    this.clearToken();
                    window.dispatchEvent(new CustomEvent("unauthorized"));
                    throw new Error("Session expired. Please log in again.");
                }
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                let message = errorData.detail || `Request failed with status ${response.status}`;
                if (Array.isArray(errorData.detail)) {
                    message = errorData.detail.map(err => {
                        const fieldName = err.loc ? err.loc[err.loc.length - 1] : "field";
                        return `${fieldName}: ${err.msg}`;
                    }).join(", ");
                } else if (typeof errorData.detail === "object" && errorData.detail !== null) {
                    message = JSON.stringify(errorData.detail);
                }
                throw new Error(message);
            }

            if (response.status === 204) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            throw error;
        }
    }

    // --- AUTHENTICATION ---
    async login(email, password) {
        const formData = new FormData();
        formData.append("username", email);
        formData.append("password", password);

        const response = await this.request("/api/auth/login", {
            method: "POST",
            body: formData
        });

        if (response && response.access_token) {
            this.setToken(response.access_token);
        }
        return response;
    }

    async getMe() {
        return await this.request("/api/auth/me");
    }

    async updateProfile(profileData) {
        return await this.request("/api/auth/profile", {
            method: "PUT",
            body: profileData
        });
    }

    // --- HOSPITALS ---
    async getHospitals() {
        return await this.request("/api/hospitals");
    }

    async getHospitalDetail(id) {
        return await this.request(`/api/hospitals/${id}`);
    }

    async getHospitalStats(id) {
        return await this.request(`/api/hospitals/${id}/stats`);
    }

    async createHospital(hospitalData) {
        return await this.request("/api/hospitals", {
            method: "POST",
            body: hospitalData
        });
    }

    async updateHospital(id, hospitalData) {
        return await this.request(`/api/hospitals/${id}`, {
            method: "PUT",
            body: hospitalData
        });
    }

    async deleteHospital(id) {
        return await this.request(`/api/hospitals/${id}`, {
            method: "DELETE"
        });
    }

    // --- ASSETS ---
    async getAsset(id) {
        return await this.request(`/api/assets/${id}`);
    }

    async createAsset(assetData) {
        return await this.request("/api/assets", {
            method: "POST",
            body: assetData
        });
    }

    async updateAsset(id, assetData) {
        return await this.request(`/api/assets/${id}`, {
            method: "PUT",
            body: assetData
        });
    }

    async deleteAsset(id) {
        return await this.request(`/api/assets/${id}`, {
            method: "DELETE"
        });
    }

    // --- FAULT REPORTS ---
    async getReports(statusFilter = "") {
        let endpoint = "/api/reports";
        if (statusFilter) {
            endpoint += `?status_filter=${statusFilter}`;
        }
        return await this.request(endpoint);
    }

    async reportFault(reportData) {
        return await this.request("/api/reports", {
            method: "POST",
            body: reportData
        });
    }

    async updateReportStatus(id, newStatus) {
        return await this.request(`/api/reports/${id}`, {
            method: "PUT",
            body: { status: newStatus }
        });
    }

    async updateReport(id, reportData) {
        return await this.request(`/api/reports/${id}`, {
            method: "PUT",
            body: reportData
        });
    }

    // --- REGISTRATION ---
    async registerUser(userData) {
        return await this.request("/api/auth/register", {
            method: "POST",
            body: userData
        });
    }

    // --- WIFI DETAILS ---
    async getWifiDetails(hospitalId) {
        return await this.request(`/api/wifi/${hospitalId}`);
    }

    async createWifiDetails(wifiData) {
        return await this.request("/api/wifi", {
            method: "POST",
            body: wifiData
        });
    }

    async updateWifiDetails(id, wifiData) {
        return await this.request(`/api/wifi/${id}`, {
            method: "PUT",
            body: wifiData
        });
    }

    async deleteWifiDetails(id) {
        return await this.request(`/api/wifi/${id}`, {
            method: "DELETE"
        });
    }

    // --- USER MANAGEMENT ---
    async getUsers() {
        return await this.request("/api/users");
    }

    async updateUserPassword(id, password) {
        return await this.request(`/api/users/${id}/password`, {
            method: "PUT",
            body: { password }
        });
    }

    async deleteUser(id) {
        return await this.request(`/api/users/${id}`, {
            method: "DELETE"
        });
    }
}

export const api = new ApiClient();
