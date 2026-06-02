const CartReducer = (currentState, action) => {
    switch (action.type) {
        case "ADD_TO_CART":
            let cart = { ...currentState };
            let payload = action.payload; // the dish object

            if (cart[payload.id]) {
                cart[payload.id].quantity += 1;
            } else {
                cart[payload.id] = {
                    id: payload.id,
                    name: payload.name,
                    price: payload.price,
                    image: payload.image,
                    quantity: 1
                };
            }
            return cart;

        case "UPDATE_CART":
            let updatedCart = { ...currentState };
            let item = action.payload; // { id: 1, quantity: 2 }
            if (updatedCart[item.id]) {
                if (item.quantity > 0) {
                    updatedCart[item.id].quantity = item.quantity;
                } else {
                    delete updatedCart[item.id];
                }
            }
            return updatedCart;

        case "REMOVE_FROM_CART":
            let filteredCart = { ...currentState };
            delete filteredCart[action.payload.id];
            return filteredCart;

        case "CLEAR_CART":
            return {};

        default:
            return currentState;
    }
};

export default CartReducer;
