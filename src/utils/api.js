

const API_BASE_URL = 'https://dropa.backend.almubarakcosmetics.com.ng/';

// Get auth token from session storage 
const getAuthToken = () => {
    try {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        return user.token || '';
    } catch (error) {
        console.error('Error parsing user from sessionStorage:', error);
        return '';
    }
};

// Create headers with auth token
const getHeaders = () => {
    const headers = {
        'Content-Type': 'application/json',
    };

    const token = getAuthToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
};

// Generic API call function
const apiCall = async (endpoint, options = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                ...getHeaders(),
                ...options.headers,
            },
        });

        // Check if response is ok before trying to parse JSON
        if (!response.ok) {
            let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
            try {
                const textRaw = await response.text();
                try {
                    const errorData = JSON.parse(textRaw);
                    errorMessage = errorData.message || errorMessage;
                } catch {
                    errorMessage = textRaw || errorMessage;
                }
            } catch (e) {
                // Ignore string reading errors
            }
            throw new Error(errorMessage);
        }

        // Parse JSON response - read text first to avoid stream errors
        const textRaw = await response.text();

        // Handle empty responses (204 No Content)
        if (!textRaw && response.status === 204) {
            return null;
        }

        // Parse the text as JSON
        try {
            return JSON.parse(textRaw);
        } catch (e) {
            console.error('Failed to parse JSON response:', e, textRaw);
            throw new Error('Invalid response from server');
        }
    } catch (error) {
        // Handle network errors
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            console.error(`API Error (${endpoint}): Network error - Backend server may be down or unreachable`);
            throw new Error('Cannot connect to server. Please check if the backend is running.');
        }

        console.error(`API Error (${endpoint}):`, error);
        throw error;
    }
};

// ============================================
// AUTHENTICATION APIS
// ============================================

export const authAPI = {
    // Login
    login: async (email, password) => {
        return apiCall('/auth/admin/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    // Get current user
    getCurrentUser: async () => {
        return apiCall('/auth/me');
    },
};

// ============================================
// PROJECT APIS
// ============================================

export const projectAPI = {
    // Get all projects with optional filters
    getAll: async (filters = {}) => {
        const queryParams = new URLSearchParams();

        if (filters.status) queryParams.append('status', filters.status);
        if (filters.type) queryParams.append('type', filters.type);
        if (filters.search) queryParams.append('search', filters.search);
        if (filters.sort) queryParams.append('sort', filters.sort);
        if (filters.order) queryParams.append('order', filters.order);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/projects?${queryString}` : '/projects';

        return apiCall(endpoint);
    },

    // Get single project by ID
    getById: async (id) => {
        return apiCall(`/projects/${id}`);
    },

    // Create new project
    create: async (projectData) => {
        return apiCall('/projects', {
            method: 'POST',
            body: JSON.stringify(projectData),
        });
    },

    // Update project
    update: async (id, projectData) => {
        return apiCall(`/projects/${id}`, {
            method: 'PUT',
            body: JSON.stringify(projectData),
        });
    },

    // Delete project
    delete: async (id) => {
        return apiCall(`/projects/${id}`, {
            method: 'DELETE',
        });
    },
};

// ============================================
// DASHBOARD APIS
// ============================================

export const dashboardAPI = {
    // Get dashboard statistics
    getStats: async () => {
        return apiCall('/dashboard/stats');
    },
};

// ============================================
// RIDER APIS
// ============================================

export const riderAPI = {
    // Get all riders
    getAll: async () => {
        return apiCall('/riders');
    },

    // Get single rider by ID
    getById: async (id) => {
        return apiCall(`/riders/${id}`);
    },

    // Toggle freeze status
    toggleFreeze: async (id) => {
        return apiCall(`/riders/${id}/freeze`, {
            method: 'PATCH'
        });
    },

    // Update account status
    updateStatus: async (id, status) => {
        return apiCall(`/riders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    },
};

export const customerAPI = {
    getAll: async () => {
        return apiCall('/customers');
    },
    getById: async (id) => {
        return apiCall(`/customers/${id}`);
    },
    toggleFreeze: async (id) => {
        return apiCall(`/customers/${id}/freeze`, {
            method: 'PATCH'
        });
    }
};

export const deliveryAPI = {
    getAll: async () => {
        return apiCall('/delivery');
    },
    getById: async (id) => {
        return apiCall(`/delivery/${id}`);
    },
    updateStatus: async (id, status) => {
        return apiCall(`/delivery/status/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }
};

export const transactionAPI = {
    getAll: async () => {
        return apiCall('/transactions');
    },
    updateStatus: async (id, status) => {
        return apiCall(`/transactions/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    },
    manual: async (data) => {
        return apiCall('/transactions/manual', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

export const earningAPI = {
    getAll: async () => {
        return apiCall('/earning');
    },
    getByRiderId: async (id) => {
        return apiCall(`/earning/rider/${id}`);
    }
};

// ============================================
// STAFF APIS
// ============================================

export const staffAPI = {
    // Get all staff (super-admin only)
    getAll: async () => {
        return apiCall('/staff');
    },

    // Get single staff member
    getById: async (id) => {
        return apiCall(`/staff/${id}`);
    },

    // Create new staff member (super-admin only)
    create: async (staffData) => {
        return apiCall('/staff', {
            method: 'POST',
            body: JSON.stringify(staffData),
        });
    },

    // Update staff member
    update: async (id, staffData) => {
        return apiCall(`/staff/${id}`, {
            method: 'PUT',
            body: JSON.stringify(staffData),
        });
    },

    // Delete staff member (super-admin only)
    delete: async (id) => {
        return apiCall(`/staff/${id}`, {
            method: 'DELETE',
        });
    },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

// Format currency to Nigerian Naira
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

// Format date
export const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

// Get status class for styling
export const getStatusClass = (status) => {
    const statusMap = {
        'Completed': 'status-completed',
        'In Progress': 'status-progress',
        'Planning': 'status-planning',
        'On Hold': 'status-hold',
        'Cancelled': 'status-cancelled',
    };
    return statusMap[status] || '';
};

// Project types
export const projectTypes = ['Residential', 'Commercial', 'Infrastructure', 'Industrial'];

// Project statuses
export const projectStatuses = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];

// Staff roles
export const staffRoles = ['admin', 'super-admin'];

// Generic API object
export const api = {
    get: (endpoint, options) => apiCall(endpoint, { ...options, method: 'GET' }),
    post: (endpoint, body, options) => apiCall(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
    put: (endpoint, body, options) => apiCall(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
    delete: (endpoint, options) => apiCall(endpoint, { ...options, method: 'DELETE' }),
};

export default {
    api,
    authAPI,
    projectAPI,
    dashboardAPI,
    riderAPI,
    customerAPI,
    deliveryAPI,
    transactionAPI,
    earningAPI,
    staffAPI,
    formatCurrency,
    formatDate,
    getStatusClass,
    projectTypes,
    projectStatuses,
    staffRoles,
};
