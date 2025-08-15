import { useState, useEffect } from 'react';
import { useProducts } from '../../hooks/useProducts';
import { useServices } from '../../hooks/useServices';
import { Link } from 'react-router-dom';
import { ProductImageGallery } from '../../components/shared/ProductImageGallery';
import { formatMoney } from '../../../utils/currency';

export const PublicCatalogPage = () => {
    const { products, loading: productsLoading, fetchProductCatalog } = useProducts();
    const { services, loading: servicesLoading, fetchRepairServices } = useServices();
    const [activeTab, setActiveTab] = useState<'products' | 'services'>('products');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Cargar productos del catálogo público
        fetchProductCatalog();
        // Cargar servicios de reparación públicos
        fetchRepairServices();
    }, []);

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredServices = services.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (productsLoading || servicesLoading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50">
            {/* Header público */}
            <header className="bg-white shadow-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-900">TechStore</h1>
                        <div className="space-x-4">
                            <Link
                                to="/login"
                                className="text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                                Iniciar Sesión
                            </Link>
                            <Link
                                to="/register"
                                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                            >
                                Registrarse
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Catálogo</h2>
                    <p className="text-gray-600">Explora nuestros productos y servicios</p>
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-blue-800">
                            <strong>¿Quieres hacer un pedido?</strong> 
                            <Link to="/login" className="text-blue-600 hover:text-blue-800 underline ml-1">Inicia sesión</Link> o{' '}
                            <Link to="/register" className="text-blue-600 hover:text-blue-800 underline">créa una cuenta</Link> para comenzar.
                        </p>
                    </div>
                </div>

                {/* Buscador */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Buscar productos o servicios..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>

                {/* Tabs */}
                <div className="mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setActiveTab('products')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'products'
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Productos ({filteredProducts.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('services')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === 'services'
                                        ? 'border-indigo-500 text-indigo-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Servicios ({filteredServices.length})
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Contenido de Productos */}
                {activeTab === 'products' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredProducts.map((product) => (
                            <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                                <ProductImageGallery 
                                    imageUrl={product.imageUrl} 
                                    productName={product.name} 
                                    variant="grid"
                                    className="w-full"
                                />
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-2xl font-bold text-indigo-600">{formatMoney(product.price)}</span>
                                        <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                                            Stock: {product.stock}
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-500 mb-4">
                                        <p className="mb-1">📂 {product.categoryName}</p>
                                    </div>
                                    <div className="text-center">
                                        <Link
                                            to="/login"
                                            className="w-full bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors duration-200 font-medium"
                                        >
                                            Iniciar sesión para comprar
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Contenido de Servicios */}
                {activeTab === 'services' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredServices.map((service) => (
                            <div key={service.id} className="bg-white rounded-lg shadow-md p-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{service.name}</h3>
                                <p className="text-gray-600 mb-3">{service.description}</p>
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-2xl font-bold text-indigo-600">{formatMoney(service.price)}</span>
                                </div>
                                <p className="text-sm text-gray-500 mb-4">Categoría: {service.categoryName}</p>
                                <div className="text-center">
                                    <Link
                                        to="/login"
                                        className="w-full bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 inline-block text-center"
                                    >
                                        Iniciar sesión para solicitar
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Mensaje si no hay resultados */}
                {((activeTab === 'products' && filteredProducts.length === 0) ||
                  (activeTab === 'services' && filteredServices.length === 0)) && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">
                            No se encontraron {activeTab === 'products' ? 'productos' : 'servicios'} que coincidan con tu búsqueda.
                        </p>
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="bg-gray-800 text-white py-8 mt-16">
                <div className="container mx-auto px-4 text-center">
                    <p>&copy; 2024 TechStore. Todos los derechos reservados.</p>
                </div>
            </footer>
        </div>
    );
}; 