import axios from "axios";
import cookies from 'react-cookies';

export const endpoints = {
    'categories': '/categories',
    'dishes': '/dishes',
    'register': '/users',
    'login': '/login',
    'profile': '/secure/profile',
    'dish-details': (dishId) => `/secure/dishes/${dishId}`,
    'dish-details-get': (dishId) => `/secure/dishes/${dishId}/details`,
    'update-user': (userId) => `/secure/users/${userId}`,
    'chef-details': (chefId) => `/chefs/${chefId}`,
    'chefs': '/chefs',
    'secure-dishes': '/secure/dishes',
    'orders': '/secure/order',
    'ingredients': '/secure/ingredients',
    'stats-revenue': '/secure/stats/revenue-dishes',
    'stats-count': '/secure/stats/count-ordered-dishes',
    'interactions': (dishId) => `/dishes/${dishId}/interactions`,
    'secure-interactions': (dishId) => `/secure/dishes/${dishId}/interactions`,
    'reservation': '/secure/reservations',
    'checkout': (orderId) => `/secure/checkout/${orderId}`,
    'my-orders': '/secure/orders',
    'dish-ingredients': (dishId) => `/secure/dishes/${dishId}/ingredients`,
    'order-details': (orderId) => `/secure/orders/${orderId}/details`
}

export const authApis = () => {
    return axios.create({
        baseURL: "http://localhost:8080/RestaurantManagementApp/api/",
        headers: {
            'Authorization': `Bearer ${cookies.load('token')}`
        }
    })
}

export default axios.create({
    baseURL: "http://localhost:8080/RestaurantManagementApp/api/"
});
