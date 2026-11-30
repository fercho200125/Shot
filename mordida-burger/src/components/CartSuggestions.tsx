import { cartSuggestionIds, getProduct, type Product } from '../data/menu';
import { useCart } from '../hooks/CartContext';
import { formatPrice } from '../lib/money';
import { PlusIcon } from './Icons';
import { ProductVisual } from './ProductVisual';
import './CartSuggestions.css';

/**
 * "¿Le sumas algo?" en el carrito: bebidas y adicionales para agregar con un toque.
 * No sugiere lo que ya está en el pedido, ni bebidas si el pedido ya tiene una.
 */
export function CartSuggestions() {
  const { lines, dispatch } = useCart();
  const inCart = new Set(lines.map((l) => l.productId));
  const hasDrink = lines.some((l) => l.product.category === 'bebidas');
  const items = cartSuggestionIds
    .map(getProduct)
    .filter(
      (p): p is Product => Boolean(p?.published) && !inCart.has(p!.id) && !(hasDrink && p!.category === 'bebidas'),
    );

  if (items.length === 0) return null;

  return (
    <section className="suggest" aria-labelledby="suggest-title">
      <div className="suggest__head">
        <h3 id="suggest-title">¿Le sumas algo?</h3>
        <span>Toca + para agregar</span>
      </div>
      <ul className="suggest__list">
        {items.map((p) => (
          <li key={p.id} className="suggest__item">
            <ProductVisual product={p} variant="thumb" />
            <b>{p.name}</b>
            <span>{formatPrice(p.price)}</span>
            <button
              type="button"
              className="suggest__add"
              onClick={() => dispatch({ type: 'add', productId: p.id })}
              aria-label={`Agregar ${p.name} al pedido`}
            >
              <PlusIcon size={16} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
