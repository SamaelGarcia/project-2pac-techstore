import { AxiosError } from "axios";
import type { ApiResponse } from "../../../infrastructure/interfaces/api.response";
import type { ProductResponse } from "../../../infrastructure/interfaces/product.response";
import type { ProductCreateModel, ProductEditModel } from "../../models/product.model";
import type { ApiErrorResponse } from "../../../infrastructure/interfaces/api-error.response";
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getProductCatalog, getMyProducts } from "../../api/products.api";

export const getProductsAction = async (searchTerm = "", page = 1, pageSize = 0): Promise<ApiResponse<ProductResponse[]>> => {
    try {
        return await getProducts(searchTerm, page, pageSize);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener productos",
        };
    }
};

export const getProductCatalogAction = async (): Promise<ApiResponse<ProductResponse[]>> => {
    try {
        return await getProductCatalog();
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener catálogo de productos",
        };
    }
};

export const getMyProductsAction = async (): Promise<ApiResponse<ProductResponse[]>> => {
    try {
        return await getMyProducts();
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener mis productos",
        };
    }
};

export const getProductByIdAction = async (id: number): Promise<ApiResponse<ProductResponse>> => {
    try {
        return await getProductById(id);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al obtener producto",
        };
    }
};

export const createProductAction = async (product: ProductCreateModel): Promise<ApiResponse<object>> => {
    try {
        return await createProduct(product);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al crear producto",
        };
    }
};

export const updateProductAction = async (id: number, product: ProductEditModel): Promise<ApiResponse<object>> => {
    try {
        return await updateProduct(id, product);
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al actualizar producto",
        };
    }
};

export const deleteProductAction = async (id: number): Promise<ApiResponse<object>> => {
    try {
        const response = await deleteProduct(id);
        // Si la respuesta es 204 (No Content), consideramos que fue exitosa
        if (response.statusCode === 204) {
            return {
                status: true,
                statusCode: 204,
                message: "Producto eliminado exitosamente"
            };
        }
        return response;
    } catch (error) {
        const apiError = error as AxiosError<ApiErrorResponse>;
        return {
            status: false,
            message: apiError.response?.data?.message || "Error al eliminar producto",
        };
    }
}; 