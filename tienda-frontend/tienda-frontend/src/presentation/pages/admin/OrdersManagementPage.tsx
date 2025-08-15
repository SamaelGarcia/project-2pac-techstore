import React, { useState, useEffect } from 'react';
import { useOrders } from '../../hooks/useOrders.tsx';
import { useProducts } from '../../hooks/useProducts.tsx';
import { useServices } from '../../hooks/useServices.tsx';
import { useUsersManagement } from '../../hooks/useUsersManagement.tsx'; // Importa el hook de gestión de usuarios
import { useAuthStore } from '../../stores/authStore.ts';
import { Role } from '../../../infrastructure/enums/role.enum.ts';
import type { OrderCreateModel, OrderEditModel, OrderDetailCreateModel } from '../../../core/models/order.model.ts';
import type { UserResponse } from '../../../infrastructure/interfaces/user.response.ts';
import { formatMoney } from '../../../utils/currency.ts';

export const OrdersManagementPage = () => {
    const { orders, loading, error, fetchOrders, createOrder, updateOrder, deleteOrder } = useOrders();
    const { products, fetchProducts } = useProducts();
    const { services, fetchServices } = useServices();
    const { authenticated, roles } = useAuthStore();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const isAdmin = roles?.includes(Role.ADMINISTRADOR);
    const isVendor = roles?.includes(Role.VENDEDOR);
    const isClient = roles?.includes(Role.CLIENTE);
    const isTechnician = roles?.includes(Role.TECNICO);

    useEffect(() => {
        // Solo hacer las peticiones si el usuario está autenticado y tiene los roles correctos
        if (authenticated && (isAdmin || isVendor || isClient || isTechnician)) {
            fetchOrders();
            fetchProducts();
            fetchServices();
        }
    }, [authenticated, isAdmin, isVendor, isClient, isTechnician]);

    const handleCreateOrder = async (orderData: OrderCreateModel) => {
        const success = await createOrder(orderData);
        if (success) {
            setShowCreateModal(false);
        }
    };

    const handleUpdateOrder = async (id: number, orderData: OrderEditModel) => {
        const success = await updateOrder(id, orderData);
        if (success) {
            setShowEditModal(false);
            setSelectedOrder(null);
        }
    };

    const handleDeleteOrder = async (id: number) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar esta orden?')) {
            await deleteOrder(id);
        }
    };

    const handleEdit = (order: any) => {
        setSelectedOrder(order);
        setShowEditModal(true);
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pendiente':
                return 'bg-yellow-100 text-yellow-800';
            case 'en_proceso':
                return 'bg-blue-100 text-blue-800';
            case 'completada':
                return 'bg-green-100 text-green-800';
            case 'cancelada':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Si no está autenticado, mostrar mensaje de carga
    if (!authenticated) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!isAdmin && !isVendor && !isClient && !isTechnician) {
        return (
            <div className="text-center py-12">
                <h1 className="text-2xl font-bold text-red-600 mb-4">
                    Acceso Denegado
                </h1>
                <p className="text-gray-600">
                    No tienes permisos para acceder a esta página.
                </p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Gestión de Órdenes</h1>
                {(isAdmin || isClient) && (
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition-colors"
                    >
                        Crear Orden
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <input
                        type="text"
                        placeholder="Buscar órdenes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Usuario
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Detalles
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {orders
                                .filter(order => 
                                    order.id.toString().includes(searchTerm) ||
                                    order.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    order.status.toLowerCase().includes(searchTerm.toLowerCase())
                                )
                                .map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        #{order.id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {order.userId}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatMoney(order.totalAmount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {order.orderDetails?.length || 0} items
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleEdit(order)}
                                                className="text-indigo-600 hover:text-indigo-900"
                                            >
                                                Editar
                                            </button>
                                            {(isAdmin || isClient) && (
                                                <button
                                                    onClick={() => handleDeleteOrder(order.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showCreateModal && (
                <CreateOrderModal
                    products={products}
                    services={services}
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={handleCreateOrder}
                />
            )}

            {showEditModal && selectedOrder && (
                <EditOrderModal
                    order={selectedOrder}
                    products={products}
                    services={services}
                    onClose={() => setShowEditModal(false)}
                    onSubmit={handleUpdateOrder}
                />
            )}
        </div>
    );
};

// Componente Modal para Crear Orden
const CreateOrderModal = ({ products, services, onClose, onSubmit }: { 
    products: any[];
    services: any[];
    onClose: () => void; 
    onSubmit: (order: OrderCreateModel) => void 
}) => {
    const { users, fetchUsers } = useUsersManagement();
    const { roles, token } = useAuthStore();
    const [userSearchTerm, setUserSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState<UserResponse[]>([]);
    const [showUserSuggestions, setShowUserSuggestions] = useState(false);

    const isClient = roles?.includes(Role.CLIENTE);

    // Función para obtener el UserId del token JWT
    const getUserIdFromToken = () => {
        if (!token) return '';
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.UserId || '';
        } catch {
            return '';
        }
    };

    const [formData, setFormData] = useState({
        userId: isClient ? getUserIdFromToken() : '',
        totalAmount: 0,
        status: 'PENDIENTE',
        orderDetails: [] as OrderDetailCreateModel[]
    });

    const [newDetail, setNewDetail] = useState({
        productId: undefined as number | undefined,
        serviceId: undefined as number | undefined,
        quantity: 1,
        unitPrice: 0
    });

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (userSearchTerm.length > 2 && !isClient) {
                fetchUsers(userSearchTerm);
            } else {
                setFilteredUsers([]);
            }
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [userSearchTerm, fetchUsers, isClient]);

    useEffect(() => {
        setFilteredUsers(users);
    }, [users]);

    const handleUserSelect = (user: UserResponse) => {
        setFormData({...formData, userId: user.id});
        setUserSearchTerm(`${user.firstName} ${user.lastName}`);
        setShowUserSuggestions(false);
    };

    const handleAddDetail = () => {
        if ((newDetail.productId || newDetail.serviceId) && newDetail.quantity > 0 && newDetail.unitPrice > 0) {
            setFormData({
                ...formData,
                orderDetails: [...formData.orderDetails, { ...newDetail }]
            });
            setNewDetail({
                productId: undefined,
                serviceId: undefined,
                quantity: 1,
                unitPrice: 0
            });
        }
    };

    const handleRemoveDetail = (index: number) => {
        setFormData({
            ...formData,
            orderDetails: formData.orderDetails.filter((_: any, i: number) => i !== index)
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.orderDetails.length > 0) {
            // Asegurar que el userId esté establecido para clientes
            const orderData = {
                ...formData,
                userId: isClient ? getUserIdFromToken() : formData.userId
            };
            onSubmit(orderData);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div className="mt-3">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Crear Orden</h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {!isClient && (
                                <div className="relative">
                                    <label className="block text-sm font-medium text-gray-700">Usuario</label>
                                    <input
                                        type="text"
                                        required
                                        value={userSearchTerm}
                                        onChange={(e) => {
                                            setUserSearchTerm(e.target.value);
                                            setFormData({...formData, userId: ''}); // Clear userId on search change
                                            setShowUserSuggestions(true);
                                        }}
                                        onFocus={() => setShowUserSuggestions(true)}
                                        onBlur={() => setTimeout(() => setShowUserSuggestions(false), 200)}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                    {showUserSuggestions && filteredUsers.length > 0 && (
                                        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto mt-1">
                                            {filteredUsers.map((user) => (
                                                <li
                                                    key={user.id}
                                                    onClick={() => handleUserSelect(user)}
                                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-200 last:border-b-0"
                                                >
                                                    {user.firstName} {user.lastName} ({user.email})
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                            {isClient && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Usuario</label>
                                    <input
                                        type="text"
                                        value="Tú mismo"
                                        disabled
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-gray-500"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Total</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={formData.totalAmount}
                                    onChange={(e) => setFormData({...formData, totalAmount: parseFloat(e.target.value)})}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Estado</label>
                                <select
                                    required
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="PENDIENTE">Pendiente</option>
                                    <option value="EN_PROCESO">En Proceso</option>
                                    <option value="COMPLETADA">Completada</option>
                                    <option value="CANCELADA">Cancelada</option>
                                </select>
                            </div>
                        </div>

                        {/* Order Details */}
                        <div>
                            <h4 className="text-md font-medium text-gray-900 mb-3">Detalles de la Orden</h4>
                            
                            {/* Add new detail */}
                            <div className="bg-gray-50 p-4 rounded-md mb-4">
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Producto</label>
                                        <select
                                            value={newDetail.productId || ''}
                                            onChange={(e) => setNewDetail({
                                                ...newDetail, 
                                                productId: e.target.value ? parseInt(e.target.value) : undefined,
                                                serviceId: undefined
                                            })}
                                            disabled={!!newDetail.serviceId} // Disable if service is selected
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200"
                                        >
                                            <option value="">Seleccionar producto</option>
                                            {products.map((product) => (
                                                <option key={product.id} value={product.id}>
                                                    {product.name} - {formatMoney(product.price)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Servicio</label>
                                        <select
                                            value={newDetail.serviceId || ''}
                                            onChange={(e) => setNewDetail({
                                                ...newDetail, 
                                                serviceId: e.target.value ? parseInt(e.target.value) : undefined,
                                                productId: undefined
                                            })}
                                            disabled={!!newDetail.productId} // Disable if product is selected
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200"
                                        >
                                            <option value="">Seleccionar servicio</option>
                                            {services.map((service) => (
                                                <option key={service.id} value={service.id}>
                                                    {service.name} - {formatMoney(service.price)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Cantidad</label>
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={newDetail.quantity}
                                            onChange={(e) => setNewDetail({...newDetail, quantity: parseInt(e.target.value)})}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Precio Unitario</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            required
                                            value={newDetail.unitPrice}
                                            onChange={(e) => setNewDetail({...newDetail, unitPrice: parseFloat(e.target.value)})}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            type="button"
                                            onClick={handleAddDetail}
                                            disabled={!(newDetail.productId || newDetail.serviceId) || newDetail.quantity <= 0 || newDetail.unitPrice <= 0}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Agregar
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Order details list */}
                            <div className="space-y-2">
                                {formData.orderDetails.map((detail: any, index: number) => {
                                    const product = products.find(p => p.id === detail.productId);
                                    const service = services.find(s => s.id === detail.serviceId);
                                    const itemName = product?.name || service?.name || 'N/A';
                                    
                                    return (
                                        <div key={index} className="flex justify-between items-center bg-gray-100 p-3 rounded-md">
                                            <span className="text-sm">
                                                {itemName} - Cantidad: {detail.quantity} - Precio: {formatMoney(detail.unitPrice)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveDetail(index)}
                                                className="text-red-600 hover:text-red-900 text-sm"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={formData.orderDetails.length === 0 || !formData.userId}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Crear Orden
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

// Componente Modal para Editar Orden
const EditOrderModal = ({ order, products, services, onClose, onSubmit }: {
    order: any;
    products: any[];
    services: any[];
    onClose: () => void;
    onSubmit: (id: number, order: OrderEditModel) => void;
}) => {
    const { users, fetchUsers } = useUsersManagement();
    const [userSearchTerm, setUserSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState<UserResponse[]>([]);
    const [showUserSuggestions, setShowUserSuggestions] = useState(false);

    useEffect(() => {
        const loadUserName = async () => {
            if (order.userId) {
                // Buscar el usuario por ID para obtener el nombre completo
                // Usar fetchUsers para buscar el usuario específico
                await fetchUsers(order.userId);
                // El nombre se establecerá cuando users se actualice
            }
        };
        loadUserName();
    }, [order.userId, fetchUsers]); // Dependencias: order.userId y fetchUsers

    useEffect(() => {
        // Cuando users se actualiza, buscar el usuario actual y establecer su nombre
        if (users.length > 0 && order.userId) {
            const currentUser = users.find(u => u.id === order.userId);
            if (currentUser) {
                setUserSearchTerm(`${currentUser.firstName} ${currentUser.lastName}`);
            } else {
                setUserSearchTerm(order.userId); // Fallback a ID si no se encuentra el nombre
            }
        }
    }, [users, order.userId]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (userSearchTerm.length > 2) {
                fetchUsers(userSearchTerm);
            } else {
                setFilteredUsers([]);
            }
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [userSearchTerm, fetchUsers]);

    useEffect(() => {
        setFilteredUsers(users);
    }, [users]);

    const handleUserSelect = (user: UserResponse) => {
        setFormData({ ...formData, userId: user.id });
        setUserSearchTerm(`${user.firstName} ${user.lastName}`);
        setShowUserSuggestions(false);
    };

    const [formData, setFormData] = useState({
        userId: order.userId,
        totalAmount: order.totalAmount,
        status: order.status,
        orderDetails: order.orderDetails || []
    });

    const [newDetail, setNewDetail] = useState({
        productId: undefined as number | undefined,
        serviceId: undefined as number | undefined,
        quantity: 1,
        unitPrice: 0
    });

    const handleAddDetail = () => {
        if ((newDetail.productId || newDetail.serviceId) && newDetail.quantity > 0 && newDetail.unitPrice > 0) {
            setFormData({
                ...formData,
                orderDetails: [...formData.orderDetails, { ...newDetail }]
            });
            setNewDetail({
                productId: undefined,
                serviceId: undefined,
                quantity: 1,
                unitPrice: 0
            });
        }
    };

    const handleRemoveDetail = (index: number) => {
        setFormData({
            ...formData,
            orderDetails: formData.orderDetails.filter((_: any, i: number) => i !== index)
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.orderDetails.length > 0) {
            onSubmit(order.id, formData);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                <div className="mt-3">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Editar Orden</h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700">Usuario</label>
                                <input
                                    type="text"
                                    required
                                    value={userSearchTerm}
                                    onChange={(e) => {
                                        setUserSearchTerm(e.target.value);
                                        setFormData({...formData, userId: ''}); // Clear userId on search change
                                        setShowUserSuggestions(true);
                                    }}
                                    onFocus={() => setShowUserSuggestions(true)}
                                    onBlur={() => setTimeout(() => setShowUserSuggestions(false), 200)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                />
                                {showUserSuggestions && filteredUsers.length > 0 && (
                                    <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto mt-1">
                                        {filteredUsers.map((user) => (
                                            <li
                                                key={user.id}
                                                onMouseDown={() => handleUserSelect(user)}
                                                className="px-3 py-2 cursor-pointer hover:bg-gray-100"
                                            >
                                                {user.firstName} {user.lastName} ({user.email})
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {!formData.userId && userSearchTerm.length > 0 && <p className="text-sm text-red-500">Selecciona un usuario de la lista.</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Total</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    required
                                    value={formData.totalAmount}
                                    onChange={(e) => setFormData({...formData, totalAmount: parseFloat(e.target.value)})}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Estado</label>
                                <select
                                    required
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="PENDIENTE">Pendiente</option>
                                    <option value="EN_PROCESO">En Proceso</option>
                                    <option value="COMPLETADA">Completada</option>
                                    <option value="CANCELADA">Cancelada</option>
                                </select>
                            </div>
                        </div>

                        {/* Order Details */}
                        <div>
                            <h4 className="text-md font-medium text-gray-900 mb-3">Detalles de la Orden</h4>
                            
                            {/* Add new detail */}
                            <div className="bg-gray-50 p-4 rounded-md mb-4">
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Producto</label>
                                        <select
                                            value={newDetail.productId || ''}
                                            onChange={(e) => setNewDetail({
                                                ...newDetail, 
                                                productId: e.target.value ? parseInt(e.target.value) : undefined,
                                                serviceId: undefined
                                            })}
                                            disabled={!!newDetail.serviceId} // Disable if service is selected
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200"
                                        >
                                            <option value="">Seleccionar producto</option>
                                            {products.map((product) => (
                                                <option key={product.id} value={product.id}>
                                                    {product.name} - {formatMoney(product.price)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Servicio</label>
                                        <select
                                            value={newDetail.serviceId || ''}
                                            onChange={(e) => setNewDetail({
                                                ...newDetail, 
                                                serviceId: e.target.value ? parseInt(e.target.value) : undefined,
                                                productId: undefined
                                            })}
                                            disabled={!!newDetail.productId} // Disable if product is selected
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-200"
                                        >
                                            <option value="">Seleccionar servicio</option>
                                            {services.map((service) => (
                                                <option key={service.id} value={service.id}>
                                                    {service.name} - {formatMoney(service.price)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Cantidad</label>
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={newDetail.quantity}
                                            onChange={(e) => setNewDetail({...newDetail, quantity: parseInt(e.target.value)})}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Precio Unitario</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            required
                                            value={newDetail.unitPrice}
                                            onChange={(e) => setNewDetail({...newDetail, unitPrice: parseFloat(e.target.value)})}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            type="button"
                                            onClick={handleAddDetail}
                                            disabled={!(newDetail.productId || newDetail.serviceId) || newDetail.quantity <= 0 || newDetail.unitPrice <= 0}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Agregar
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Order details list */}
                            <div className="space-y-2">
                                {formData.orderDetails.map((detail: any, index: number) => {
                                    const product = products.find(p => p.id === detail.productId);
                                    const service = services.find(s => s.id === detail.serviceId);
                                    const itemName = product?.name || service?.name || 'N/A';
                                    
                                    return (
                                        <div key={index} className="flex justify-between items-center bg-gray-100 p-3 rounded-md">
                                            <span className="text-sm">
                                                {itemName} - Cantidad: {detail.quantity} - Precio: {formatMoney(detail.unitPrice)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveDetail(index)}
                                                className="text-red-600 hover:text-red-900 text-sm"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={formData.orderDetails.length === 0 || !formData.userId}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Actualizar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}; 