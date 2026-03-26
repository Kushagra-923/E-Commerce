import { useEffect, useState } from 'react';
import { getProducts } from './services/api';
import { useCart } from './context/CartContext';

// Helper style for the quantity buttons
const qtyBtnStyle = { 
  width: '28px', 
  height: '28px', 
  display: 'flex', 
  alignItems: 'center', 
  justifyContent: 'center', 
  border: '1px solid #ddd', 
  background: '#f8f9fa', 
  cursor: 'pointer', 
  borderRadius: '4px',
  fontSize: '16px',
  fontWeight: 'bold'
};

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [showCart, setShowCart] = useState(false);

  // Pulling all logic from our CartContext
  const { addToCart, cart, removeFromCart, updateQuantity } = useCart();

  useEffect(() => {
    setLoading(true);
    getProducts()
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("API Error:", err);
        setError("Failed to load products. Please check your connection.");
        setLoading(false);
      });
  }, []);

  // Filter products based on search and category
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  // Derived state for totals
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((a, b) => a + b.quantity, 0);

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* --- HEADER SECTION --- */}
      <header style={{ borderBottom: '2px solid #f0f0f0', paddingBottom: '20px', marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '28px', color: '#1a1a1a' }}>My Store</h1>
          <span 
            onClick={() => setShowCart(true)}
            style={{ 
              cursor: 'pointer', 
              fontSize: '18px', 
              fontWeight: '600', 
              color: '#007bff',
              padding: '10px',
              borderRadius: '8px',
              background: '#e7f1ff'
            }}
          >
            Cart ({totalItems})
          </span>
        </div>

        {/* SEARCH & FILTERS */}
        <div style={{ marginTop: '20px', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <input 
            type="text"
            placeholder="Search products..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              padding: '12px', 
              width: '300px', 
              borderRadius: '8px', 
              border: '1px solid #ccc',
              fontSize: '16px'
            }}
          />
          
          <select 
            onChange={(e) => setCategory(e.target.value)}
            style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ccc', cursor: 'pointer', fontSize: '16px' }}
          >
            <option value="all">All Categories</option>
            <option value="electronics">Electronics</option>
            <option value="jewelery">Jewelery</option>
            <option value="men's clothing">Men's Clothing</option>
            <option value="women's clothing">Women's Clothing</option>
          </select>
        </div>
      </header>

      {/* --- CONDITIONAL RENDERING (Loading/Error/Grid) --- */}
      
      {loading && (
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
          <div style={{ fontSize: '24px', color: '#666' }}>⌛ Loading Products...</div>
        </div>
      )}

      {error && (
        <div style={{ 
          textAlign: 'center', marginTop: '50px', padding: '30px', 
          background: '#fff5f5', color: '#c53030', borderRadius: '12px', border: '1px solid #feb2b2' 
        }}>
          <h2>Oops! Something went wrong.</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            style={{ padding: '10px 20px', background: '#c53030', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Reload Page
          </button>
        </div>
      )}

      {!loading && !error && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', 
          gap: '30px' 
        }}>
          {filteredProducts.map((p) => (
            <div key={p.id} style={{ 
              border: '1px solid #eee', padding: '20px', borderRadius: '15px', 
              textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
            }}>
              <img src={p.image} alt={p.title} style={{ height: '150px', objectFit: 'contain', marginBottom: '15px' }} />
              <div>
                <h3 style={{ fontSize: '15px', height: '45px', overflow: 'hidden', margin: '0 0 10px 0' }}>{p.title}</h3>
                <p style={{ fontSize: '20px', fontWeight: 'bold', margin: '10px 0' }}>${p.price}</p>
                <button 
                  onClick={() => addToCart(p)}
                  style={{ 
                    background: '#007bff', color: 'white', border: 'none', 
                    padding: '12px', borderRadius: '8px', width: '100%', cursor: 'pointer', fontWeight: '600'
                  }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredProducts.length === 0 && (
        <p style={{ textAlign: 'center', fontSize: '18px', color: '#999', marginTop: '50px' }}>No products found matching your search.</p>
      )}

      {/* --- CART DRAWER OVERLAY --- */}
      {showCart && (
        <>
          {/* Backdrop */}
          <div 
            onClick={() => setShowCart(false)}
            style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', zIndex: 99 }} 
          />
          
          {/* Drawer */}
          <div style={{ 
            position: 'fixed', right: 0, top: 0, width: '400px', height: '100%', 
            background: 'white', zIndex: 100, display: 'flex', flexDirection: 'column', 
            boxShadow: '-4px 0 15px rgba(0,0,0,0.1)', padding: '25px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Shopping Cart</h2>
              <button onClick={() => setShowCart(false)} style={{ border: 'none', background: 'none', fontSize: '28px', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', marginTop: '20px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', marginTop: '50px', color: '#888' }}>
                  <p>Your cart is empty.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: '15px', padding: '15px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
                    <img src={item.image} style={{ width: '60px', height: '60px', objectFit: 'contain' }} alt={item.title} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{item.title.substring(0, 30)}...</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
                        <button onClick={() => updateQuantity(item.id, -1)} style={qtyBtnStyle}>-</button>
                        <span style={{ fontWeight: 'bold' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} style={qtyBtnStyle}>+</button>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 'bold' }}>${(item.price * item.quantity).toFixed(2)}</div>
                      <button 
                        onClick={() => removeFromCart(item.id)} 
                        style={{ color: '#dc3545', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', marginTop: '8px', padding: 0 }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '22px', fontWeight: 'bold' }}>
                  <span>Total:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <button style={{ 
                  width: '100%', padding: '16px', background: '#28a745', color: 'white', 
                  border: 'none', borderRadius: '10px', marginTop: '20px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' 
                }}>
                  Checkout
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default App;