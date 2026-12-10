import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  History,
  Settings,
  Plus,
  Pencil,
  Eye,
  EyeOff,
  Trash2,
  X,
  Send,
  RotateCcw,
} from 'lucide-react';
import { CATEGORIES, MEAL_GROUPS } from './data/menu';
import {
  loadCart,
  loadDishes,
  loadFavourites,
  loadHistory,
  loadSettings,
  saveCart,
  saveDishes,
  saveFavourites,
  saveHistory,
  saveSettings,
} from './utils/storage';
import { buildWhatsAppUrl, formatOrderMessage } from './utils/whatsapp';

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export default function App() {
  const [dishes, setDishes] = useState(loadDishes);
  const [favourites, setFavourites] = useState(loadFavourites);
  const [history, setHistory] = useState(loadHistory);
  const [settings, setSettings] = useState(loadSettings);
  const [cart, setCart] = useState(loadCart);

  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('all'); // 'all' | 'breakfast' | 'lunch-dinner' | 'evening-snacks' | 'favourites'
  const [activeCategory, setActiveCategory] = useState('');
  const [openCategory, setOpenCategory] = useState(null);
  const [showUnavailable, setShowUnavailable] = useState(false);

  // Order details
  const [mealType, setMealType] = useState('Dinner');
  const [headcount, setHeadcount] = useState(() => loadSettings().defaultHeadcount || 2);
  const [readyBy, setReadyBy] = useState('8:30 PM');
  const [orderNote, setOrderNote] = useState('');

  // Modals
  const [modal, setModal] = useState(null); // 'cart' | 'history' | 'settings' | 'dish-form' | null
  const [editingDish, setEditingDish] = useState(null);
  const [dishForm, setDishForm] = useState({ name: '', categoryId: CATEGORIES[0].id });

  useEffect(() => saveDishes(dishes), [dishes]);
  useEffect(() => saveFavourites(favourites), [favourites]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveCart(cart), [cart]);

  // Dishes ordered in the last 3 days
  const recentlyCookedSet = useMemo(() => {
    const cutoff = Date.now() - THREE_DAYS_MS;
    const set = new Set();
    history.forEach((order) => {
      if (order.createdAt >= cutoff) {
        order.items.forEach((item) => set.add(item.dishId));
      }
    });
    return set;
  }, [history]);

  const favSet = useMemo(() => new Set(favourites), [favourites]);

  const cartMap = useMemo(() => {
    const map = new Map();
    cart.forEach((item) => map.set(item.dishId, item));
    return map;
  }, [cart]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  // Filter categories & dishes
  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATEGORIES.filter((cat) => {
      if (mealFilter !== 'all' && mealFilter !== 'favourites' && cat.mealGroup !== mealFilter) {
        return false;
      }
      return true;
    })
      .map((cat) => {
        const catDishes = dishes.filter((d) => {
          if (d.categoryId !== cat.id) return false;
          if (!showUnavailable && !d.available) return false;
          if (mealFilter === 'favourites' && !favSet.has(d.id)) return false;
          if (q && !d.name.toLowerCase().includes(q)) return false;
          return true;
        });
        return { ...cat, dishes: catDishes };
      })
      .filter((cat) => cat.dishes.length > 0);
  }, [dishes, search, mealFilter, showUnavailable, favSet]);

  // Cart helpers
  const addToCart = (dish) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.dishId === dish.id);
      if (existing) {
        return prev.map((i) => (i.dishId === dish.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { dishId: dish.id, name: dish.name, qty: 1, note: '' }];
    });
  };

  const updateCartQty = (dishId, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.dishId === dishId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const updateCartNote = (dishId, note) => {
    setCart((prev) => prev.map((i) => (i.dishId === dishId ? { ...i, note } : i)));
  };

  const toggleFavourite = (dishId) => {
    setFavourites((prev) =>
      prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId]
    );
  };

  const toggleAvailable = (dishId) => {
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, available: !d.available } : d))
    );
  };

  const deleteDish = (dishId) => {
    setDishes((prev) => prev.filter((d) => d.id !== dishId));
    setCart((prev) => prev.filter((i) => i.dishId !== dishId));
  };

  const openAddDish = () => {
    setEditingDish(null);
    setDishForm({ name: '', categoryId: CATEGORIES[0].id });
    setModal('dish-form');
  };

  const openEditDish = (dish) => {
    setEditingDish(dish);
    setDishForm({ name: dish.name, categoryId: dish.categoryId });
    setModal('dish-form');
  };

  const saveDishForm = (e) => {
    e.preventDefault();
    const trimmed = dishForm.name.trim();
    if (!trimmed) return;

    if (editingDish) {
      setDishes((prev) =>
        prev.map((d) =>
          d.id === editingDish.id
            ? { ...d, name: trimmed, categoryId: dishForm.categoryId }
            : d
        )
      );
      setCart((prev) =>
        prev.map((i) => (i.dishId === editingDish.id ? { ...i, name: trimmed } : i))
      );
    } else {
      const newDish = {
        id: `custom__${Date.now()}`,
        name: trimmed,
        categoryId: dishForm.categoryId,
        available: true,
        isCustom: true,
      };
      setDishes((prev) => [newDish, ...prev]);
    }
    setModal(null);
  };

  const orderMessage = useMemo(
    () =>
      formatOrderMessage({
        mealType,
        headcount: Math.max(1, Number(headcount) || 1),
        readyBy,
        items: cart,
        orderNote,
      }),
    [mealType, headcount, readyBy, cart, orderNote]
  );

  const handleSendToCook = () => {
    if (cart.length === 0) return;
    const safeHeadcount = Math.max(1, Number(headcount) || 1);
    const newOrder = {
      id: `ord_${Date.now()}`,
      createdAt: Date.now(),
      mealType,
      headcount: safeHeadcount,
      readyBy,
      orderNote,
      items: cart,
    };
    setHistory((prev) => [newOrder, ...prev].slice(0, 50));

    const url = buildWhatsAppUrl({
      countryCode: settings.countryCode,
      phone: settings.cookPhone,
      message: orderMessage,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleRepeatOrder = (order) => {
    setCart(order.items.map((i) => ({ ...i })));
    setMealType(order.mealType || 'Dinner');
    setHeadcount(order.headcount || 2);
    setReadyBy(order.readyBy || '');
    setOrderNote(order.orderNote || '');
    setModal('cart');
  };

  const scrollToCategory = (catId) => {
    setActiveCategory(catId);
    setOpenCategory(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="top-header">
        <div className="brand-wrap">
          <span className="brand-kicker">Pure Vegetarian</span>
          <h1 className="brand-title">Home Menu</h1>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={openAddDish}
            title="Add new dish"
          >
            <Plus size={16} />
            <span>Add Dish</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setModal('history')}
            title="Order history"
          >
            <History size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setModal('settings')}
            title="Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Search & Meal Filter */}
      <section className="controls-bar">
        <div className="search-row">
          <div className="search-box">
            <Search size={16} color="#6e6558" />
            <input
              type="text"
              placeholder="Search dishes (e.g. Paneer, Dal, Poha)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="mini-icon-btn"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            className={`icon-btn ${showUnavailable ? 'active' : ''}`}
            onClick={() => setShowUnavailable((v) => !v)}
            title="Show hidden dishes"
          >
            {showUnavailable ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>

        <div className="meal-pills">
          <button
            type="button"
            className={`pill-btn ${mealFilter === 'all' ? 'active' : ''}`}
            onClick={() => setMealFilter('all')}
          >
            All Menu
          </button>
          {MEAL_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`pill-btn ${mealFilter === g.id ? 'active' : ''}`}
              onClick={() => setMealFilter(g.id)}
            >
              {g.label}
            </button>
          ))}
          <button
            type="button"
            className={`pill-btn ${mealFilter === 'favourites' ? 'active' : ''}`}
            onClick={() => setMealFilter('favourites')}
          >
            Favourites ({favourites.length})
          </button>
        </div>
      </section>

      {/* Sticky Category Navigation */}
      {visibleCategories.length > 0 && (
        <nav className="sticky-cats" aria-label="Categories">
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`cat-chip ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => scrollToCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </nav>
      )}

      {/* Menu Sections */}
      <main className="menu-sections">
        {visibleCategories.length === 0 ? (
          <div className="empty-state">
            <p>No dishes match your current filter.</p>
          </div>
        ) : (
          visibleCategories.map((cat) => {
            const isOpen = search.trim().length > 0 || openCategory === cat.id;
            return (
            <section key={cat.id} id={`cat-${cat.id}`} className="category-block">
              <div
                className="category-header"
                onClick={() => setOpenCategory((prev) => (prev === cat.id ? null : cat.id))}
              >
                <h2 className="category-title">{cat.name}</h2>
                <div className="category-header-right">
                  <span className="category-count">{cat.dishes.length} items</span>
                  <span className={`category-arrow ${isOpen ? 'open' : ''}`}>▾</span>
                </div>
              </div>

              {isOpen && (
              <div className="dish-grid">
                {cat.dishes.map((dish) => {
                  const inCart = cartMap.get(dish.id);
                  const isFav = favSet.has(dish.id);
                  const isRecent = recentlyCookedSet.has(dish.id);

                  return (
                    <div
                      key={dish.id}
                      className={`dish-card ${inCart ? 'in-cart' : ''} ${
                        !dish.available ? 'unavailable' : ''
                      }`}
                    >
                      <div className="dish-info">
                        <div className="dish-name-row">
                          <span className="dish-name">{dish.name}</span>
                          {isRecent && <span className="gold-tag">Recently cooked</span>}
                          {!dish.available && (
                            <span className="muted-tag">Not available today</span>
                          )}
                        </div>
                      </div>

                      <div className="dish-actions">
                        <button
                          type="button"
                          className={`mini-icon-btn ${isFav ? 'fav-active' : ''}`}
                          onClick={() => toggleFavourite(dish.id)}
                          title="Toggle favourite"
                        >
                          <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="mini-icon-btn"
                          onClick={() => toggleAvailable(dish.id)}
                          title={dish.available ? 'Hide (not available today)' : 'Mark available'}
                        >
                          {dish.available ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>

                        {dish.available &&
                          (inCart ? (
                            <div className="qty-stepper">
                              <button
                                type="button"
                                onClick={() => updateCartQty(dish.id, -1)}
                                aria-label="Decrease quantity"
                              >
                                -
                              </button>
                              <span>{inCart.qty}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(dish.id, 1)}
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="add-btn"
                              onClick={() => addToCart(dish)}
                            >
                              Add
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </section>
            );
          })
        )}
      </main>

      {/* Floating Cart Button */}
      {totalCartItems > 0 && (
        <button
          type="button"
          className="floating-cart-btn"
          onClick={() => setModal('cart')}
        >
          <ShoppingBag size={18} />
          <span>Review Order</span>
          <span className="floating-cart-badge">{totalCartItems}</span>
        </button>
      )}

      {/* Cart / Order Modal */}
      {modal === 'cart' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Your Order</h2>
              <button
                type="button"
                className="mini-icon-btn"
                onClick={() => setModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <p>Your order is empty. Add dishes from the menu.</p>
              </div>
            ) : (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Meal Type</label>
                    <select
                      className="input-field"
                      value={mealType}
                      onChange={(e) => setMealType(e.target.value)}
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Evening Snacks">Evening Snacks</option>
                      <option value="Dinner">Dinner</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Cooking For</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      className="input-field"
                      value={headcount}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHeadcount(val === '' ? '' : Math.max(1, Number(val) || 1));
                      }}
                      onBlur={() => {
                        if (headcount === '' || Number(headcount) < 1) setHeadcount(1);
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Ready By</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. 8:30 PM"
                    value={readyBy}
                    onChange={(e) => setReadyBy(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dishes ({totalCartItems})</label>
                  {cart.map((item) => (
                    <div key={item.dishId} className="cart-item-row">
                      <div className="cart-item-top">
                        <strong>{item.name}</strong>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.dishId, -1)}
                          >
                            -
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.dishId, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        className="input-field"
                        placeholder="Note for this dish (optional, e.g. less oil)"
                        value={item.note}
                        onChange={(e) => updateCartNote(item.dishId, e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">Order Note</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. less spicy"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">WhatsApp Message Preview</label>
                  <div className="preview-box">{orderMessage}</div>
                </div>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleSendToCook}
                >
                  <Send size={16} />
                  <span>
                    Send to {settings.cookName || 'Cook'} on WhatsApp
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* History Modal */}
      {modal === 'history' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Order History</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {history.length > 0 && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => setHistory([])}
                  >
                    Clear History
                  </button>
                )}
                <button
                  type="button"
                  className="mini-icon-btn"
                  onClick={() => setModal(null)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <p>No orders sent yet.</p>
              </div>
            ) : (
              history.map((order) => (
                <div key={order.id} className="cart-item-row">
                  <div className="cart-item-top">
                    <div>
                      <strong>
                        {order.mealType} for {order.headcount}
                      </strong>
                      <div style={{ fontSize: 12, color: '#6e6558' }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleRepeatOrder(order)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      >
                        <RotateCcw size={13} />
                        <span>Repeat order</span>
                      </button>
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => setHistory((prev) => prev.filter((h) => h.id !== order.id))}
                        title="Remove this order"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: '#1a1815' }}>
                    {order.items.map((i) => `${i.name} x${i.qty}`).join(', ')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {modal === 'settings' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Settings</h2>
              <button
                type="button"
                className="mini-icon-btn"
                onClick={() => setModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Cook's Name</label>
              <input
                type="text"
                className="input-field"
                value={settings.cookName}
                onChange={(e) => setSettings({ ...settings, cookName: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Country Code</label>
                <input
                  type="text"
                  className="input-field"
                  value={settings.countryCode}
                  onChange={(e) =>
                    setSettings({ ...settings, countryCode: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Cook's WhatsApp Number</label>
                <input
                  type="tel"
                  className="input-field"
                  placeholder="9876543210"
                  value={settings.cookPhone}
                  onChange={(e) =>
                    setSettings({ ...settings, cookPhone: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Default "Cooking For"</label>
              <input
                type="number"
                min="1"
                max="30"
                className="input-field"
                value={settings.defaultHeadcount}
                onChange={(e) => {
                  const val = e.target.value;
                  setSettings({
                    ...settings,
                    defaultHeadcount: val === '' ? '' : Math.max(1, Number(val) || 1),
                  });
                }}
                onBlur={() => {
                  if (settings.defaultHeadcount === '' || Number(settings.defaultHeadcount) < 1) {
                    setSettings({ ...settings, defaultHeadcount: 2 });
                  }
                }}
              />
            </div>

            <button
              type="button"
              className="primary-btn"
              onClick={() => setModal(null)}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {modal === 'dish-form' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingDish ? 'Edit Dish' : 'Add New Dish'}
              </h2>
              <button
                type="button"
                className="mini-icon-btn"
                onClick={() => setModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveDishForm}>
              <div className="form-group">
                <label className="form-label">Dish Name</label>
                <input
                  type="text"
                  className="input-field"
                  required
                  value={dishForm.name}
                  onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="input-field"
                  value={dishForm.categoryId}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, categoryId: e.target.value })
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {editingDish && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => {
                      deleteDish(editingDish.id);
                      setModal(null);
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                )}
                <button type="submit" className="primary-btn">
                  {editingDish ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
