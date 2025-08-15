import { useState } from 'react';
import type { ServiceResponse } from '../../infrastructure/interfaces/service.response';
import type { ServiceCreateModel, ServiceEditModel } from '../../core/models/service.model';
import { getServicesAction, getServiceByIdAction, createServiceAction, updateServiceAction, deleteServiceAction, getMyServicesAction, getRepairServicesAction } from '../../core/actions/services/services.action';

export const useServices = () => {
    const [services, setServices] = useState<ServiceResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchServices = async (searchTerm = "", page = 1, pageSize = 0) => {
        setLoading(true);
        setError(null);
        try {
            const response = await getServicesAction(searchTerm, page, pageSize);
            if (response.status && response.data) {
                setServices(response.data);
            } else {
                setError(response.message || 'Error desconocido');
            }
        } catch (err) {
            setError('Error al cargar servicios');
        } finally {
            setLoading(false);
        }
    };

    const fetchRepairServices = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getRepairServicesAction();
            if (response.status && response.data) {
                setServices(response.data);
            } else {
                setError(response.message || 'Error desconocido');
            }
        } catch (err) {
            setError('Error al cargar servicios de reparación');
        } finally {
            setLoading(false);
        }
    };

    const fetchMyServices = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getMyServicesAction();
            if (response.status && response.data) {
                setServices(response.data);
            } else {
                setError(response.message || 'Error desconocido');
            }
        } catch (err) {
            setError('Error al cargar mis servicios');
        } finally {
            setLoading(false);
        }
    };

    const fetchServiceById = async (id: number) => {
        setLoading(true);
        setError(null);
        try {
            const response = await getServiceByIdAction(id);
            if (response.status && response.data) {
                return response.data;
            } else {
                setError(response.message || 'Error desconocido');
                return null;
            }
        } catch (err) {
            setError('Error al cargar servicio');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const createService = async (service: ServiceCreateModel) => {
        setLoading(true);
        setError(null);
        try {
            const response = await createServiceAction(service);
            if (response.status) {
                // No recargar automáticamente, el componente debe decidir qué función usar
                return true;
            } else {
                setError(response.message || 'Error desconocido');
                return false;
            }
        } catch (err) {
            setError('Error al crear servicio');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateService = async (id: number, service: ServiceEditModel) => {
        setLoading(true);
        setError(null);
        try {
            const response = await updateServiceAction(id, service);
            if (response.status) {
                // No recargar automáticamente, el componente debe decidir qué función usar
                return true;
            } else {
                setError(response.message || 'Error desconocido');
                return false;
            }
        } catch (err) {
            setError('Error al actualizar servicio');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const deleteService = async (id: number) => {
        setLoading(true);
        setError(null);
        try {
            const response = await deleteServiceAction(id);
            if (response.status || response.statusCode === 200 || response.statusCode === 204) {
                setServices(prevServices => prevServices.filter(service => service.id !== id));
                return true;
            } else {
                setError(response.message || 'Error al eliminar servicio');
                return false;
            }
        } catch (err) {
            setError('Error al eliminar servicio');
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        services,
        loading,
        error,
        fetchServices,
        fetchMyServices,
        fetchRepairServices,
        fetchServiceById,
        createService,
        updateService,
        deleteService
    };
}; 