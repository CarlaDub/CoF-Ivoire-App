import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  // Ajouter un produit
  const addToCart = (item, quantity = 1) => {
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (product) => product.id === item.id
      );

      if (existingItem) {
        return previousCart.map((product) =>
          product.id === item.id
            ? {
                ...product,
                quantity: product.quantity + quantity,
              }
            : product
        );
      }

      return [...previousCart, { ...item, quantity }];
    });
  };

  // Supprimer un produit
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Augmenter la quantité
  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Diminuer la quantité
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Vider le panier
  const clearCart = () => {
    setCart([]);
  };

  // Calculer le prix total
  const total = cart.reduce(
    (sum, item) => sum + item.prix * item.quantity,
    0
  );

  // Calculer le nombre de produits
  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        total,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}