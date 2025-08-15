import axios from "axios";
import type { ApiResponse } from "../../infrastructure/interfaces/api.response";
import type { ServiceResponse } from "../../infrastructure/interfaces/service.response";
import type { ServiceCreateModel, ServiceEditModel } from "../models/service.model";

export const servicesApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://localhost:7066/api",
});

// Instancia para peticiones públicas (sin interceptor de autorización)
export const publicServicesApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://localhost:7066/api",
});

// Configurar interceptor para agregar token solo a peticiones autenticadas
servicesApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const getServices = async (searchTerm = "", page = 1, pageSize = 0): Promise<ApiResponse<ServiceResponse[]>> => {
    const { data } = await servicesApi.get<ApiResponse<ServiceResponse[]>>('/services', {
        params: { searchTerm, page, pageSize }
    });
    return data;
};

export const getRepairServices = async (): Promise<ApiResponse<ServiceResponse[]>> => {
    const { data } = await publicServicesApi.get<ApiResponse<ServiceResponse[]>>('/services/repair');
    return data;
};

export const getMyServices = async (): Promise<ApiResponse<ServiceResponse[]>> => {
    const { data } = await servicesApi.get<ApiResponse<ServiceResponse[]>>('/services/my-services');
    return data;
};

export const getServiceById = async (id: number): Promise<ApiResponse<ServiceResponse>> => {
    const { data } = await publicServicesApi.get<ApiResponse<ServiceResponse>>(`/services/${id}`);
    return data;
};

export const createService = async (service: ServiceCreateModel): Promise<ApiResponse<object>> => {
    const { data } = await servicesApi.post<ApiResponse<object>>('/services', service);
    return data;
};

export const updateService = async (id: number, service: ServiceEditModel): Promise<ApiResponse<object>> => {
    const { data } = await servicesApi.put<ApiResponse<object>>(`/services/${id}`, service);
    return data;
};

export const deleteService = async (id: number): Promise<ApiResponse<object>> => {
    const response = await servicesApi.delete(`/services/${id}`);
    
    // Si el status code es 204 (No Content), no hay data en la respuesta
    if (response.status === 204) {
        return {
            status: true,
            statusCode: 204,
            message: "Servicio eliminado exitosamente"
        };
    }
    
    return response.data;
}; 