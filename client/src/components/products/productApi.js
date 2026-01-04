import axiosClient from "../../api/axios";



export const getProductsByShop = (shopId) => axiosClient.get(`/shops/${shopId}/menu`);
export const createProduct = (data) => axiosClient.post('/products/', data);
export const updateProduct = (id, data) => axiosClient.put(`/products/${id}`, data);
export const deleteProduct = (id) => axiosClient.delete(`/products/${id}`);

export default axiosClient;