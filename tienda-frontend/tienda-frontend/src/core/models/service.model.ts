export interface ServiceCreateModel {
    name: string;
    description: string;
    price: number;
    categoryId: number;
    technicianId: string;
}

export interface ServiceEditModel {
    name: string;
    description: string;
    price: number;
    categoryId: number;
    technicianId: string;
} 