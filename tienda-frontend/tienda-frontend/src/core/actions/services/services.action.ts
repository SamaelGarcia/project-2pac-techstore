import { AxiosError } from "axios";
import type { ApiResponse } from "../../../infrastructure/interfaces/api.response";
import type { ServiceResponse } from "../../../infrastructure/interfaces/service.response";
import type { ServiceCreateModel, ServiceEditModel } from "../../models/service.model";
import type { ApiErrorResponse } from "../../../infrastructure/interfaces/api-error.response";
import { getServices, getServiceById, createService, updateService, deleteService, getMyServices, getRepairServices } from "../../api/services.api";

export const getServicesAction = async (searchTerm = "", page = 1, pageSize = 0): Promise<ApiResponse<ServiceResponse[]>> => {
    try {
        return await getServices(searchTerm, page, pageSize);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener servicios",
        };
    }
};

export const getMyServicesAction = async (): Promise<ApiResponse<ServiceResponse[]>> => {
    try {
        return await getMyServices();
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener mis servicios",
        };
    }
};

export const getServiceByIdAction = async (id: number): Promise<ApiResponse<ServiceResponse>> => {
    try {
        return await getServiceById(id);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener servicio",
        };
    }
};

export const createServiceAction = async (service: ServiceCreateModel): Promise<ApiResponse<object>> => {
    try {
        return await createService(service);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al crear servicio",
        };
    }
};

export const updateServiceAction = async (id: number, service: ServiceEditModel): Promise<ApiResponse<object>> => {
    try {
        return await updateService(id, service);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al actualizar servicio",
        };
    }
};

export const deleteServiceAction = async (id: number): Promise<ApiResponse<object>> => {
    try {
        return await deleteService(id);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al eliminar servicio",
        };
    }
};

export const getRepairServicesAction = async (): Promise<ApiResponse<ServiceResponse[]>> => {
    try {
        return await getRepairServices();
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener servicios de reparación",
        };
    }
}; 