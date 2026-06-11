import { useState, useEffect, useCallback } from 'react';
import { StockItem, StockTransaction, Invoice, User } from '../types';
import { defaultUsers } from '../data/paintTypes';
import { supabase } from '../lib/supabase';

const STOCK_TABLE = 'stock_items';
const TXN_TABLE = 'transactions';
const INVOICES_TABLE = 'invoices';
const USERS_TABLE = 'users';
const LOCAL_AUTH_KEY = 'qaisrani_user';

// ============================================================
export async function initDatabase() {
  try {
    const { error } = await supabase.from(STOCK_TABLE).select('id').limit(1);
    return !error || error.code === '42P01';
  } catch {
    return false;
  }
}

// ============================================================
export function useStore() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(LOCAL_AUTH_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [users, setUsers] = useState<User[]>(defaultUsers);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  // =====================
  //  LOAD ALL DATA
  // =====================
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Stock
      const { data: stockData } = await supabase.from(STOCK_TABLE).select('*').order('created_at');
      if (stockData) {
        setStock(stockData.map((r: any) => ({
          id: r.id,
          typeId: r.type_id,
          colorCode: r.color_code,
          sizeName: r.size_name,
          quantity: r.quantity,
          purchasePrice: r.purchase_price,
          salePrice: r.sale_price,
          minStock: r.min_stock,
        })));
      }

      // Transactions
      const { data: txnData } = await supabase.from(TXN_TABLE).select('*').order('created_at', { ascending: false });
      if (txnData) {
        setTransactions(txnData.map((r: any) => ({
          id: r.id,
          stockItemId: r.stock_item_id,
          type: r.txn_type,
          quantity: r.quantity,
          date: (r.created_at || '').split('T')[0],
          note: r.note || '',
          customerName: r.customer_name || '',
        })));
      }

      // Invoices
      const { data: invData } = await supabase.from(INVOICES_TABLE).select('*').order('created_at', { ascending: false });
      if (invData) {
        setInvoices(invData.map((r: any) => ({
          id: r.id,
          invoiceNumber: r.invoice_number,
          date: (r.created_at || '').split('T')[0],
          customerName: r.customer_name,
          customerPhone: r.customer_phone,
          customerAddress: r.customer_address,
          items: JSON.parse(r.items || '[]'),
          subtotal: r.subtotal,
          discount: r.discount ?? 0,
          total: r.total,
          createdBy: r.created_by,
        })));
      }
    } catch (err) {
      console.error('Supabase load error:', err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  // ===== AUTH =====
  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) { setCurrentUser(user); return true; }
    try {
      const { data } = await supabase.from(USERS_TABLE).select('*').eq('username', username).single();
      if (data && data.password_hash === password) {
        setCurrentUser({ username: data.username, password: data.password_hash, role: data.role, name: data.display_name });
        return true;
      }
    } catch {}
    return false;
  }, [users]);

  const logout = useCallback(() => { setCurrentUser(null); }, []);

  const updateUser = useCallback(async (username: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.username === username ? ({ ...u, ...updates }) : u));
    if (currentUser?.username === username) { setCurrentUser(p => p ? ({ ...p, ...updates }) : null); }
    try { await supabase.from(USERS_TABLE).update({
      ...(updates.name && { display_name: updates.name }),
      ...(updates.password && { password_hash: updates.password }),
    }).eq('username', username); } catch {}
  }, [currentUser]);

  const addUser = useCallback((u: User) => setUsers(prev => [...prev, u]), []);

  // ===== STOCK =====
  const addOrUpdateStock = useCallback(async (item: Omit<StockItem, 'id'>) => {
    const existing = stock.find(s => s.typeId === item.typeId && s.colorCode === item.colorCode && s.sizeName === item.sizeName);
    if (existing) {
      await supabase.from(STOCK_TABLE).update({ quantity: item.quantity, purchase_price: item.purchasePrice, sale_price: item.salePrice, min_stock: item.minStock }).eq('id', existing.id);
    } else {
      await supabase.from(STOCK_TABLE).insert({ type_id: item.typeId, color_code: item.colorCode, size_name: item.sizeName, quantity: item.quantity, purchase_price: item.purchasePrice, sale_price: item.salePrice, min_stock: item.minStock });
    }
    await loadData();
  }, [stock, loadData]);

  const deleteStockItem = useCallback(async (id: string) => {
    await supabase.from(STOCK_TABLE).delete().eq('id', id);
    await loadData();
  }, [loadData]);

  const updateStockQuantity = useCallback(async (id: string, qty: number) => {
    await supabase.from(STOCK_TABLE).update({ quantity: qty }).eq('id', id);
    await loadData();
  }, [loadData]);

  // ===== TRANSACTIONS =====
  const addTransaction = useCallback(async (tx: Omit<StockTransaction, 'id' | 'date'>) => {
    await supabase.from(TXN_TABLE).insert({
      stock_item_id: tx.stockItemId, txn_type: tx.type, quantity: tx.quantity, note: tx.note, customer_name: tx.customerName,
    });

    const sItem = stock.find(s => s.id === tx.stockItemId);
    if (sItem) {
      const newQty = tx.type === 'in' ? sItem.quantity + tx.quantity : Math.max(0, sItem.quantity - tx.quantity);
      await updateStockQuantity(tx.stockItemId, newQty);
    }
    return;
  }, [stock, updateStockQuantity]);

  const getStockTransactions = useCallback((id: string) => transactions.filter(t => t.stockItemId === id), [transactions]);

  // ===== INVOICES =====
  const createInvoice = useCallback(async (inv: Omit<Invoice, 'id' | 'invoiceNumber' | 'date'>) => {
    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;

    for (const item of inv.items) {
      const si = stock.find(s => s.typeId === item.typeId && s.colorCode === item.colorCode && s.sizeName === item.sizeName);
      if (si) {
        await supabase.from(TXN_TABLE).insert({ stock_item_id: si.id, txn_type: 'sale', quantity: item.quantity, note: `Invoice: ${invoiceNumber}`, customer_name: inv.customerName });
        const nQ = Math.max(0, si.quantity - item.quantity);
        await supabase.from(STOCK_TABLE).update({ quantity: nQ }).eq('id', si.id);
      }
    }

    const { data } = await supabase.from(INVOICES_TABLE).insert({
      invoice_number: invoiceNumber, date: new Date().toISOString(), customer_name: inv.customerName,
      customer_phone: inv.customerPhone, customer_address: inv.customerAddress, items: JSON.stringify(inv.items),
      subtotal: inv.subtotal, discount: inv.discount ?? 0, total: inv.total, created_by: inv.createdBy,
    }).select().single();

    await loadData();
    return data as Invoice;
  }, [stock, loadData]);

  const getInvoice = useCallback((id: string) => invoices.find(i => i.id === id), [invoices]);

  // ===== STATS =====
  const getTotalStockValue = useCallback(() => stock.reduce((s, i) => s + i.salePrice * i.quantity, 0), [stock]);
  const getTotalPurchaseValue = useCallback(() => stock.reduce((s, i) => s + i.purchasePrice * i.quantity, 0), [stock]);
  const getLowStockItems = useCallback(() => stock.filter(s => s.quantity > 0 && s.quantity <= s.minStock), [stock]);
  const getStockByType = useCallback((t: string) => stock.filter(s => s.typeId === t), [stock]);

  return {
    currentUser, users, login, logout, updateUser, addUser,
    loading, stock, transactions, invoices,
    addOrUpdateStock, deleteStockItem, updateStockQuantity,
    addTransaction, getStockTransactions,
    createInvoice, getInvoice,
    getTotalStockValue, getTotalPurchaseValue, getLowStockItems, getStockByType,
    refresh: loadData,
  };
}
