import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';
import type { FulfillmentType, Localized } from '@/lib/productTypes';

export type CartProductInput = {
    slug: string;
    name: Localized;
    brand: string;
    sku: string;
    image: string;
    imageAlt: Localized;
    unitPrice: number;
};

export type CartItem = CartProductInput & {
    qty: number;
    fulfillment: FulfillmentType;
};

type ShopContextValue = {
    cart: CartItem[];
    cartCount: number;
    subtotal: number;
    wishlist: string[];
    isCartOpen: boolean;
    openCart: () => void;
    closeCart: () => void;
    addItem: (
        product: CartProductInput,
        qty: number,
        fulfillment: FulfillmentType,
    ) => void;
    addBundle: (
        products: CartProductInput[],
        fulfillment: FulfillmentType,
    ) => void;
    setQty: (slug: string, qty: number) => void;
    removeItem: (slug: string) => void;
    clearCart: () => void;
    toggleWishlist: (slug: string) => void;
    isWishlisted: (slug: string) => boolean;
};

const CART_KEY = 'carvice:shop:cart';
const WISHLIST_KEY = 'carvice:shop:wishlist';
const MAX_QTY = 99;

const ShopContext = createContext<ShopContextValue | null>(null);

function readStoredCart(): CartItem[] {
    try {
        const raw = window.localStorage.getItem(CART_KEY);

        if (!raw) {
            return [];
        }

        const parsed: unknown = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.filter(
            (item): item is CartItem =>
                typeof item === 'object' &&
                item !== null &&
                typeof (item as CartItem).slug === 'string' &&
                typeof (item as CartItem).qty === 'number',
        );
    } catch {
        return [];
    }
}

function readStoredWishlist(): string[] {
    try {
        const raw = window.localStorage.getItem(WISHLIST_KEY);

        if (!raw) {
            return [];
        }

        const parsed: unknown = JSON.parse(raw);

        return Array.isArray(parsed)
            ? parsed.filter((item): item is string => typeof item === 'string')
            : [];
    } catch {
        return [];
    }
}

export function ShopProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [hydrated, setHydrated] = useState(false);

    // Load persisted cart/wishlist after mount so SSR markup stays deterministic.
    useEffect(() => {
        setCart(readStoredCart());
        setWishlist(readStoredWishlist());
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (!hydrated) {
            return;
        }

        try {
            window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch {
            // Storage can be unavailable in private mode; the cart still works for this visit.
        }
    }, [cart, hydrated]);

    useEffect(() => {
        if (!hydrated) {
            return;
        }

        try {
            window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
        } catch {
            // Ignore storage failures.
        }
    }, [wishlist, hydrated]);

    const value = useMemo<ShopContextValue>(() => {
        const addItem = (
            product: CartProductInput,
            qty: number,
            fulfillment: FulfillmentType,
        ) => {
            const safeQty = Math.min(Math.max(1, Math.floor(qty)), MAX_QTY);

            setCart((current) => {
                const existing = current.find(
                    (item) => item.slug === product.slug,
                );

                if (existing) {
                    return current.map((item) =>
                        item.slug === product.slug
                            ? {
                                  ...item,
                                  ...product,
                                  qty: Math.min(item.qty + safeQty, MAX_QTY),
                                  fulfillment,
                              }
                            : item,
                    );
                }

                return [...current, { ...product, qty: safeQty, fulfillment }];
            });
        };

        return {
            cart,
            cartCount: cart.reduce((total, item) => total + item.qty, 0),
            subtotal: cart.reduce(
                (total, item) => total + item.unitPrice * item.qty,
                0,
            ),
            wishlist,
            isCartOpen,
            openCart: () => setIsCartOpen(true),
            closeCart: () => setIsCartOpen(false),
            addItem,
            addBundle: (products, fulfillment) => {
                products.forEach((product) => addItem(product, 1, fulfillment));
            },
            setQty: (slug, qty) => {
                const safeQty = Math.min(Math.max(1, Math.floor(qty)), MAX_QTY);

                setCart((current) =>
                    current.map((item) =>
                        item.slug === slug ? { ...item, qty: safeQty } : item,
                    ),
                );
            },
            removeItem: (slug) =>
                setCart((current) =>
                    current.filter((item) => item.slug !== slug),
                ),
            clearCart: () => setCart([]),
            toggleWishlist: (slug) =>
                setWishlist((current) =>
                    current.includes(slug)
                        ? current.filter((item) => item !== slug)
                        : [...current, slug],
                ),
            isWishlisted: (slug) => wishlist.includes(slug),
        };
    }, [cart, wishlist, isCartOpen]);

    return (
        <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
    );
}

export function useShop(): ShopContextValue {
    const context = useContext(ShopContext);

    if (!context) {
        throw new Error('useShop must be used inside a ShopProvider.');
    }

    return context;
}
