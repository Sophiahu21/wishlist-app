'use client';

import { useEffect, useState } from 'react';

const API = '/api/wishlist/wish';

export default function WishlistPage() {
    const [items, setItems] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [statsError, setStatsError] = useState('');
    const [filter, setFilter] = useState('all');
    const [showForm, setShowForm] = useState(false);

    function formatPrice(price) {
        if (price == null) return '—';
        return '$' + Number(price).toFixed(2);
    }

    // GET — Retrieve wishlist and calculations
    async function loadWishlist() {
        setLoading(true);
        setError('');
        setStatsError('');

        try {
            const response = await fetch(API, {
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error('Failed to load wishlist');
            }

            const data = await response.json();
            setItems(data.row);

            try {
                const statsResponse = await fetch(
                    '/api/wishlist/calculations',
                    { cache: 'no-store' }
                );

                if (!statsResponse.ok) {
                    throw new Error('Calculations unavailable');
                }

                setStats(await statsResponse.json());
            } catch (err) {
                setStats(null);
                setStatsError(err.message);
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadWishlist();
    }, []);

    // Helper function for POST, PATCH and DELETE
    async function sendRequest(url, method, body) {
        setBusy(true);
        setError('');

        try {
            const options = { method };

            if (body !== undefined) {
                options.headers = {
                    'Content-Type': 'application/json'
                };

                options.body = JSON.stringify(body);
            }

            const response = await fetch(url, options);

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.error || `Request failed: ${response.status}`
                );
            }

            await loadWishlist();
            return true;

        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setBusy(false);
        }
    }

    // POST — Add an item
    async function addItem(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);

        const item = {
            name: formData.get('name'),
            price: Number(formData.get('price')),
            date_added: formData.get('date_added'),
            desired_date: formData.get('desired_date'),
            desire_level: Number(formData.get('desire_level')),
            category: formData.get('category') || null,
            product_link: formData.get('product_link') || null,
            notes: formData.get('notes') || null,
            purchased: formData.get('purchased') === 'on'
        };

        const success = await sendRequest(API, 'POST', item);

        if (success) {
            form.reset();
            setShowForm(false);
        }
    }

    // PATCH — Update desire level
    async function updateLevel(id, level) {
        await sendRequest(`${API}/${id}`, 'PATCH', {
            desire_level: Number(level)
        });
    }

    // DELETE — Remove an item
    async function deleteItem(id, name) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${name}?`
        );

        if (!confirmed) return;

        await sendRequest(`${API}/${id}`, 'DELETE');
    }

    const purchasedCount = items.filter(
        item => item.purchased === true
    ).length;

    const visibleItems = items.filter(item => {
        if (filter === 'purchased') {
            return item.purchased === true;
        }

        if (filter === 'pending') {
            return item.purchased !== true;
        }

        return true;
    });

    return (
        <main className="wishlist">
            <div className="shell">

                <header className="header">
                    <div>
                        <h1>My Wishlist</h1>
                        <p className="subtitle">
                            Keep track of the things you love.
                        </p>
                    </div>

                    <div className="actions">
                        <button
                            onClick={loadWishlist}
                            disabled={loading || busy}
                        >
                            Refresh
                        </button>

                        <button
                            className="primary"
                            onClick={() => setShowForm(!showForm)}
                            disabled={busy}
                        >
                            {showForm ? 'Cancel' : '+ Add Item'}
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="notice" role="alert">
                        {error}
                    </div>
                )}

                {/* Statistics */}

                <section className="stats">
                    <div className="stat">
                        <span>Total Items</span>
                        <strong>{items.length}</strong>
                    </div>

                    <div className="stat">
                        <span>Average Price</span>
                        <strong>{formatPrice(stats?.average)}</strong>
                    </div>

                    <div className="stat">
                        <span>Purchased</span>
                        <strong>
                            {purchasedCount} / {items.length}
                        </strong>
                    </div>

                    <div className="stat">
                        <span>All Purchased?</span>
                        <strong>
                            {items.length > 0
                                ? purchasedCount === items.length
                                    ? 'Yes'
                                    : 'No'
                                : '—'}
                        </strong>
                    </div>
                </section>

                {statsError && (
                    <p className="notice">{statsError}</p>
                )}

                {/* Add Item Form */}

                {showForm && (
                    <form className="add-form" onSubmit={addItem}>
                        <h2>Add a New Item</h2>

                        <div className="form-grid">

                            <label>
                                Item Name
                                <input
                                    name="name"
                                    placeholder="e.g. Headphones"
                                    required
                                />
                            </label>

                            <label>
                                Price ($)
                                <input
                                    name="price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    required
                                />
                            </label>

                            <label>
                                Date Added
                                <input
                                    name="date_added"
                                    type="date"
                                    required
                                />
                            </label>

                            <label>
                                Desired Date
                                <input
                                    name="desired_date"
                                    type="date"
                                    required
                                />
                            </label>

                            <label>
                                Desire Level
                                <select
                                    name="desire_level"
                                    defaultValue="3"
                                >
                                    <option value="1">1 — Low</option>
                                    <option value="2">2</option>
                                    <option value="3">3 — Medium</option>
                                    <option value="4">4</option>
                                    <option value="5">5 — High</option>
                                </select>
                            </label>

                            <label>
                                Category
                                <input
                                    name="category"
                                    placeholder="e.g. Clothing"
                                />
                            </label>

                            <label className="full">
                                Product Link
                                <input
                                    name="product_link"
                                    type="url"
                                    placeholder="https://..."
                                />
                            </label>

                            <label className="full">
                                Notes
                                <textarea
                                    name="notes"
                                    placeholder="Additional details"
                                    rows="3"
                                />
                            </label>

                            <label className="checkbox">
                                <input
                                    name="purchased"
                                    type="checkbox"
                                />
                                Already purchased
                            </label>

                        </div>

                        <button
                            type="submit"
                            className="primary"
                            disabled={busy || loading}
                        >
                            {busy ? 'Saving...' : 'Save Item'}
                        </button>
                    </form>
                )}

                {/* Wishlist Filters */}

                <div className="list-header">
                    <h2>Your Items</h2>

                    <div className="filters">
                        {[
                            ['all', 'All'],
                            ['pending', 'To Buy'],
                            ['purchased', 'Purchased']
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                className={
                                    filter === value ? 'active' : ''
                                }
                                onClick={() => setFilter(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Wishlist Items */}

                {loading ? (
                    <p>Loading your wishlist...</p>
                ) : visibleItems.length === 0 ? (
                    <div className="empty">
                        No items to show.
                    </div>
                ) : (
                    <section className="items">

                        {visibleItems.map(item => (
                            <article className="item" key={item.id}>

                                <div className="item-top">
                                    <span className="category">
                                        {item.category || 'Uncategorized'}
                                    </span>

                                    <span className={
                                        item.purchased
                                            ? 'status bought'
                                            : 'status'
                                    }>
                                        {item.purchased
                                            ? 'Purchased'
                                            : 'To Buy'}
                                    </span>
                                </div>

                                <h3>{item.name}</h3>

                                <div className="price">
                                    {formatPrice(item.price)}
                                </div>

                                <div className="hearts">
                                    {Array.from(
                                        { length: 5 },
                                        (_, index) => (
                                            <span
                                                key={index}
                                                className={
                                                    index < item.desire_level
                                                        ? 'filled'
                                                        : 'unfilled'
                                                }
                                            >
                                                ♥
                                            </span>
                                        )
                                    )}
                                </div>

                                <p className="detail">
                                    Date added: {
                                        item.date_added?.slice(0, 10)
                                    }
                                </p>

                                <p className="detail">
                                    Desired date: {
                                        item.desired_date?.slice(0, 10)
                                    }
                                </p>

                                {item.notes && (
                                    <p className="notes">{item.notes}</p>
                                )}

                                {item.product_link &&
                                    /^https?:\/\//i.test(item.product_link) && (
                                    <a
                                        href={item.product_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        View Product ↗
                                    </a>
                                )}

                                <div className="item-actions">

                                    {/* PATCH */}

                                    <label>
                                        Desire Level
                                        <select
                                            value={item.desire_level}
                                            disabled={busy}
                                            onChange={event =>
                                                updateLevel(
                                                    item.id,
                                                    event.target.value
                                                )
                                            }
                                        >
                                            {[1, 2, 3, 4, 5].map(level => (
                                                <option
                                                    key={level}
                                                    value={level}
                                                >
                                                    {level}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    {/* DELETE */}

                                    <button
                                        className="delete"
                                        disabled={busy}
                                        onClick={() =>
                                            deleteItem(item.id, item.name)
                                        }
                                    >
                                        Delete
                                    </button>

                                </div>
                            </article>
                        ))}

                    </section>
                )}

            </div>

            <style>{`
                * {
                    box-sizing: border-box;
                }

                .wishlist {
                    min-height: 100vh;
                    background: #f8f5f0;
                    color: #292824;
                    padding: 60px 24px;
                    font-family: system-ui, sans-serif;
                }

                .shell {
                    max-width: 1100px;
                    margin: 0 auto;
                }

                .header, .list-header, .item-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 16px;
                }

                .header {
                    margin-bottom: 36px;
                }

                h1 {
                    font-family: Georgia, serif;
                    font-size: clamp(36px, 6vw, 58px);
                    font-weight: 500;
                    letter-spacing: -2px;
                    margin: 0 0 8px;
                }

                h2 {
                    font-size: 22px;
                    margin: 0 0 16px;
                }

                .subtitle {
                    color: #777269;
                    margin: 0;
                }

                .actions, .filters {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                }

                button {
                    border: 1px solid #ddd5cb;
                    background: #fffdf9;
                    color: #292824;
                    padding: 11px 18px;
                    border-radius: 9px;
                    cursor: pointer;
                    font: inherit;
                    transition: 0.2s;
                }

                button:hover {
                    background: #eae8e0;
                }

                button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                button.primary, button.active {
                    background: #344b3b;
                    color: white;
                    border-color: #344b3b;
                }

                .stats {
                    display: grid;
                    grid-template-columns:
                        repeat(auto-fit, minmax(160px, 1fr));
                    gap: 14px;
                    margin-bottom: 36px;
                }

                .stat {
                    background: #e8ece3;
                    padding: 22px;
                    border-radius: 14px;
                    display: grid;
                    gap: 10px;
                }

                .stat span {
                    color: #596657;
                    font-size: 14px;
                }

                .stat strong {
                    font-size: 27px;
                    font-weight: 600;
                }

                .add-form {
                    background: #fffdf9;
                    border: 1px solid #e5ded3;
                    border-radius: 16px;
                    padding: 28px;
                    margin-bottom: 36px;
                }

                .form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    margin-bottom: 20px;
                }

                label {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                    font-size: 14px;
                    color: #665f56;
                }

                input, select, textarea {
                    width: 100%;
                    font: inherit;
                    padding: 11px;
                    border: 1px solid #ddd5cb;
                    background: #fffdf9;
                    color: #292824;
                    border-radius: 8px;
                }

                input:focus, select:focus, textarea:focus {
                    outline: 2px solid #78917c;
                    outline-offset: 1px;
                }

                .full {
                    grid-column: 1 / -1;
                }

                .checkbox {
                    flex-direction: row;
                    align-items: center;
                }

                .checkbox input {
                    width: auto;
                }

                .list-header {
                    margin-bottom: 18px;
                }

                .list-header h2 {
                    margin: 0;
                }

                .items {
                    display: grid;
                    grid-template-columns:
                        repeat(auto-fit, minmax(min(100%, 280px), 1fr));
                    gap: 18px;
                }

                .item {
                    background: #fffdf9;
                    border: 1px solid #e5ded3;
                    border-radius: 17px;
                    padding: 24px;
                    overflow-wrap: anywhere;
                }

                .category {
                    color: #85776b;
                    font-size: 13px;
                }

                .status {
                    background: #f4e5d1;
                    color: #785326;
                    border-radius: 30px;
                    padding: 5px 10px;
                    font-size: 12px;
                }

                .status.bought {
                    background: #e0ecdc;
                    color: #39573c;
                }

                .item h3 {
                    font-size: 23px;
                    margin: 24px 0 8px;
                    font-weight: 600;
                }

                .price {
                    font-size: 27px;
                    margin-bottom: 10px;
                }

                .hearts {
                    font-size: 23px;
                    letter-spacing: 4px;
                    margin-bottom: 16px;
                }

                .filled {
                    color: #c9798b;
                }

                .unfilled {
                    color: #e2dcd5;
                }

                .detail {
                    color: #777269;
                    font-size: 13px;
                    margin: 6px 0;
                }

                .notes {
                    color: #665f56;
                    font-size: 14px;
                    background: #f5f2ec;
                    padding: 12px;
                    border-radius: 8px;
                }

                a {
                    display: inline-block;
                    color: #526d58;
                    font-size: 14px;
                    margin-top: 12px;
                }

                .item-actions {
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 12px;
                    border-top: 1px solid #eee8df;
                    margin-top: 20px;
                    padding-top: 18px;
                }

                .item-actions label {
                    flex: 1;
                }

                button.delete {
                    color: #ac4d4d;
                    background: #fff4f1;
                    border-color: #efd8d3;
                }

                button.delete:hover {
                    background: #f7dfda;
                }

                .notice {
                    background: #fce9e0;
                    color: #8e3726;
                    padding: 16px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                }

                .empty {
                    text-align: center;
                    color: #777269;
                    padding: 40px;
                    border: 1px dashed #d9cfc2;
                    border-radius: 16px;
                }

                @media (max-width: 600px) {
                    .wishlist {
                        padding: 30px 16px;
                    }

                    .form-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </main>
    );
}