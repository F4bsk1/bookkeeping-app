'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { PurchaseOrder, PurchaseOrderItem } from '@/types';
import { Plus, Edit, Trash2, Search, CheckCircle, Clock, XCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Transaction } from '@/types';

export default function PurchaseOrders() {
  const { state, dispatch } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    vendorId: '',
    date: '',
    expectedDelivery: '',
    status: 'draft' as 'draft' | 'sent' | 'received' | 'paid' | 'cancelled',
    items: [] as PurchaseOrderItem[],
  });

  const filteredPOs = state.purchaseOrders.filter(po =>
    po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'received':
        return <CheckCircle className="h-4 w-4 text-yellow-500" />;
      case 'sent':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'received':
        return 'bg-yellow-100 text-yellow-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTotals = (items: PurchaseOrderItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subtotal, tax, total } = calculateTotals(formData.items);
    const vendor = state.vendors.find(v => v.id === formData.vendorId);
    
    const poData = {
      ...formData,
      id: editingPO?.id || uuidv4(),
      poNumber: editingPO?.poNumber || `PO-${Date.now()}`,
      vendorName: vendor?.name || '',
      subtotal,
      tax,
      total,
    };

    if (editingPO) {
      dispatch({ type: 'UPDATE_PURCHASE_ORDER', payload: { id: editingPO.id, data: poData } });
    } else {
      dispatch({ type: 'ADD_PURCHASE_ORDER', payload: poData });
    }

    resetForm();
  };

  const handleEdit = (po: PurchaseOrder) => {
    setEditingPO(po);
    setFormData({
      vendorId: po.vendorId,
      date: po.date,
      expectedDelivery: po.expectedDelivery,
      status: po.status,
      items: po.items,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this purchase order?')) {
      dispatch({ type: 'DELETE_PURCHASE_ORDER', payload: id });
    }
  };

  const addItem = () => {
    const newItem: PurchaseOrderItem = {
      id: uuidv4(),
      inventoryItemId: '',
      inventoryItemName: '',
      quantity: 1,
      unitCost: 0,
      total: 0,
    };
    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });
  };

  const updateItem = (index: number, field: keyof PurchaseOrderItem, value: string | number) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitCost') {
      updatedItems[index].total = updatedItems[index].quantity * updatedItems[index].unitCost;
    }
    
    if (field === 'inventoryItemId') {
      const item = state.inventory.find(i => i.id === value);
      if (item) {
        updatedItems[index].inventoryItemName = item.name;
        updatedItems[index].unitCost = item.cost;
        updatedItems[index].total = updatedItems[index].quantity * item.cost;
      }
    }
    
    setFormData({ ...formData, items: updatedItems });
  };

  const removeItem = (index: number) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: updatedItems });
  };

  const resetForm = () => {
    setFormData({
      vendorId: '',
      date: '',
      expectedDelivery: '',
      status: 'draft',
      items: [],
    });
    setEditingPO(null);
    setIsModalOpen(false);
  };

  const { subtotal, tax, total } = calculateTotals(formData.items);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your purchase orders
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Purchase Order
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search purchase orders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      {/* Purchase Orders Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredPOs.map((po) => (
            <li key={po.id}>
              <div className="px-4 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {getStatusIcon(po.status)}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {po.poNumber}
                    </div>
                    <div className="text-sm text-gray-500">{po.vendorName}</div>
                    <div className="text-sm text-gray-500">
                      Date: {new Date(po.date).toLocaleDateString()} • 
                      Expected: {new Date(po.expectedDelivery).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      ${po.total.toLocaleString()}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(po.status)}`}>
                      {po.status}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(po)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    
                    {/* Status change buttons based on current status */}
                    {po.status === 'draft' && (
                      <button
                        onClick={() => {
                          dispatch({ type: 'UPDATE_PURCHASE_ORDER', payload: { id: po.id, data: { status: 'sent' } } });
                        }}
                        className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1"
                      >
                        Send
                      </button>
                    )}
                    
                    {po.status === 'sent' && (
                      <button
                        onClick={() => {
                          // Mark as received: Create journal entries
                          // 1. Increase Inventory (Asset) - this happens automatically via inventory update
                          // 2. Increase Accounts Payable (Liability)
                          dispatch({ type: 'UPDATE_PURCHASE_ORDER', payload: { id: po.id, data: { status: 'received' } } });
                          
                          // Update inventory quantities (this automatically updates inventory value in balance sheet)
                          po.items.forEach(item => {
                            const currentItem = state.inventory.find(inv => inv.id === item.inventoryItemId);
                            if (currentItem) {
                              dispatch({ 
                                type: 'UPDATE_INVENTORY_ITEM', 
                                payload: { 
                                  id: item.inventoryItemId, 
                                  data: { 
                                    quantityOnHand: currentItem.quantityOnHand + item.quantity
                                  } 
                                } 
                              });
                            }
                          });
                          
                          // Create proper journal entries for double-entry bookkeeping
                          // 1. Debit: Inventory (Asset) - increases inventory value
                          const inventoryTx: Transaction = {
                            id: uuidv4(),
                            type: 'purchase',
                            description: `Inventory received ${po.poNumber}`,
                            amount: po.total,
                            date: new Date().toISOString(),
                            account: 'Inventory',
                            reference: po.poNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: inventoryTx });
                          
                          // 2. Credit: Accounts Payable (Liability) - creates obligation to pay
                          const apTx: Transaction = {
                            id: uuidv4(),
                            type: 'purchase',
                            description: `Received ${po.poNumber}`,
                            amount: po.total,
                            date: new Date().toISOString(),
                            account: 'Accounts Payable',
                            reference: po.poNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: apTx });
                        }}
                        className="text-yellow-600 hover:text-yellow-900 text-xs px-2 py-1"
                      >
                        Mark Received
                      </button>
                    )}
                    
                    {po.status === 'received' && (
                      <button
                        onClick={() => {
                          // Mark as paid: Create journal entries
                          // 1. Decrease Cash (Asset)
                          // 2. Decrease Accounts Payable (Liability)
                          dispatch({ type: 'UPDATE_PURCHASE_ORDER', payload: { id: po.id, data: { status: 'paid' } } });
                          
                          // Create payment transaction (decreases cash and accounts payable)
                          const paymentTx: Transaction = {
                            id: uuidv4(),
                            type: 'payment',
                            description: `Payment for ${po.poNumber}`,
                            amount: po.total,
                            date: new Date().toISOString(),
                            account: 'Cash',
                            reference: po.poNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: paymentTx });
                          
                          // Create accounts payable decrease transaction
                          const apDecreaseTx: Transaction = {
                            id: uuidv4(),
                            type: 'payment',
                            description: `Payment for ${po.poNumber}`,
                            amount: po.total,
                            date: new Date().toISOString(),
                            account: 'Accounts Payable',
                            reference: po.poNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: apDecreaseTx });
                        }}
                        className="text-green-600 hover:text-green-900 text-xs px-2 py-1"
                      >
                        Mark Paid
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDelete(po.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingPO ? 'Edit Purchase Order' : 'Create New Purchase Order'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Vendor</label>
                    <select
                      required
                      value={formData.vendorId}
                      onChange={(e) => setFormData({ ...formData, vendorId: e.target.value })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    >
                      <option value="">Select vendor</option>
                      {state.vendors.map(vendor => (
                        <option key={vendor.id} value={vendor.id}>
                          {vendor.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Expected Delivery</label>
                    <input
                      type="date"
                      required
                      value={formData.expectedDelivery}
                      onChange={(e) => setFormData({ ...formData, expectedDelivery: e.target.value })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'sent' | 'received' | 'cancelled' })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="received">Received</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Items</label>
                    <button
                      type="button"
                      onClick={addItem}
                      className="text-blue-600 hover:text-blue-900 text-sm"
                    >
                      + Add Item
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.items.map((item, index) => (
                      <div key={item.id} className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end">
                        <div className="md:col-span-2">
                          <select
                            value={item.inventoryItemId}
                            onChange={(e) => updateItem(index, 'inventoryItemId', e.target.value)}
                            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                          >
                            <option value="">Select item</option>
                            {state.inventory.map(invItem => (
                              <option key={invItem.id} value={invItem.id}>
                                {invItem.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <input
                            type="number"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Cost"
                            value={item.unitCost}
                            onChange={(e) => updateItem(index, 'unitCost', Number(e.target.value))}
                            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Total"
                            value={item.total}
                            readOnly
                            className="block w-full border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm"
                          />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-end space-x-4">
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Subtotal: ${subtotal.toFixed(2)}</div>
                      <div className="text-sm text-gray-600">Tax: ${tax.toFixed(2)}</div>
                      <div className="text-lg font-medium text-gray-900">Total: ${total.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    {editingPO ? 'Update' : 'Create'} Purchase Order
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
