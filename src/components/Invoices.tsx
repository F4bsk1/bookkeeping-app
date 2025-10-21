'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Invoice, InvoiceItem } from '@/types';
import { Plus, Edit, Trash2, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Transaction } from '@/types';

export default function Invoices() {
  const { state, dispatch } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    customerId: '',
    date: '',
    dueDate: '',
    status: 'draft' as 'draft' | 'sent' | 'paid' | 'overdue',
    items: [] as InvoiceItem[],
  });

  const filteredInvoices = state.invoices.filter(invoice =>
    invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    invoice.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'sent':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTotals = (items: InvoiceItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subtotal, tax, total } = calculateTotals(formData.items);
    const customer = state.customers.find(c => c.id === formData.customerId);
    
    const invoiceData = {
      ...formData,
      id: editingInvoice?.id || uuidv4(),
      invoiceNumber: editingInvoice?.invoiceNumber || `INV-${Date.now()}`,
      customerName: customer?.name || '',
      subtotal,
      tax,
      total,
    };

    if (editingInvoice) {
      dispatch({ type: 'UPDATE_INVOICE', payload: { id: editingInvoice.id, data: invoiceData } });
    } else {
      dispatch({ type: 'ADD_INVOICE', payload: invoiceData });
    }

    resetForm();
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      customerId: invoice.customerId,
      date: invoice.date,
      dueDate: invoice.dueDate,
      status: invoice.status,
      items: invoice.items,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      dispatch({ type: 'DELETE_INVOICE', payload: id });
    }
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: uuidv4(),
      inventoryItemId: '',
      inventoryItemName: '',
      quantity: 1,
      unitPrice: 0,
      total: 0,
    };
    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice') {
      updatedItems[index].total = updatedItems[index].quantity * updatedItems[index].unitPrice;
    }
    
    if (field === 'inventoryItemId') {
      const item = state.inventory.find(i => i.id === value);
      if (item) {
        updatedItems[index].inventoryItemName = item.name;
        updatedItems[index].unitPrice = item.unitPrice;
        updatedItems[index].total = updatedItems[index].quantity * item.unitPrice;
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
      customerId: '',
      date: '',
      dueDate: '',
      status: 'draft',
      items: [],
    });
    setEditingInvoice(null);
    setIsModalOpen(false);
  };

  const { subtotal, tax, total } = calculateTotals(formData.items);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your customer invoices
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Invoice
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search invoices..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
      </div>

      {/* Invoices Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredInvoices.map((invoice) => (
            <li key={invoice.id}>
              <div className="px-4 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {getStatusIcon(invoice.status)}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {invoice.invoiceNumber}
                    </div>
                    <div className="text-sm text-gray-500">{invoice.customerName}</div>
                    <div className="text-sm text-gray-500">
                      Date: {new Date(invoice.date).toLocaleDateString()} • 
                      Due: {new Date(invoice.dueDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      ${invoice.total.toLocaleString()}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(invoice)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    
                    {/* Status change buttons based on current status */}
                    {invoice.status === 'draft' && (
                      <button
                        onClick={() => {
                          dispatch({ type: 'UPDATE_INVOICE', payload: { id: invoice.id, data: { status: 'sent' } } });
                        }}
                        className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1"
                      >
                        Send
                      </button>
                    )}
                    
                    {invoice.status === 'sent' && (
                      <button
                        onClick={() => {
                          // Mark as paid: Create journal entries
                          // 1. Increase Cash (Asset)
                          // 2. Decrease Accounts Receivable (Asset) - this happens automatically in balance sheet calc
                          // 3. Increase Sales Revenue (Income)
                          dispatch({ type: 'UPDATE_INVOICE', payload: { id: invoice.id, data: { status: 'paid' } } });
                          
                          // Create cash receipt transaction
                          const cashTx: Transaction = {
                            id: uuidv4(),
                            type: 'receipt',
                            description: `Payment for ${invoice.invoiceNumber}`,
                            amount: invoice.total,
                            date: new Date().toISOString(),
                            account: 'Cash',
                            reference: invoice.invoiceNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: cashTx });
                          
                          // Decrease inventory quantities for sold items
                          invoice.items.forEach(item => {
                            const inventoryItem = state.inventory.find(inv => inv.id === item.inventoryItemId);
                            if (inventoryItem) {
                              dispatch({ 
                                type: 'UPDATE_INVENTORY_ITEM', 
                                payload: { 
                                  id: item.inventoryItemId, 
                                  data: { 
                                    quantityOnHand: Math.max(0, inventoryItem.quantityOnHand - item.quantity)
                                  } 
                                } 
                              });
                            }
                          });
                          
                          // Create inventory decrease transaction for proper accounting
                          const inventoryCost = invoice.items.reduce((sum, item) => {
                            const inventoryItem = state.inventory.find(inv => inv.id === item.inventoryItemId);
                            return sum + (item.quantity * (inventoryItem?.cost || 0));
                          }, 0);
                          
                          const inventoryTx: Transaction = {
                            id: uuidv4(),
                            type: 'sale',
                            description: `Inventory sold ${invoice.invoiceNumber}`,
                            amount: inventoryCost,
                            date: new Date().toISOString(),
                            account: 'Inventory',
                            reference: invoice.invoiceNumber,
                          };
                          dispatch({ type: 'ADD_TRANSACTION', payload: inventoryTx });
                        }}
                        className="text-green-600 hover:text-green-900 text-xs px-2 py-1"
                      >
                        Mark Paid
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleDelete(invoice.id)}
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
                {editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Customer</label>
                    <select
                      required
                      value={formData.customerId}
                      onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    >
                      <option value="">Select customer</option>
                      {state.customers.map(customer => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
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
                    <label className="block text-sm font-medium text-gray-700">Due Date</label>
                    <input
                      type="date"
                      required
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'sent' | 'paid' | 'overdue' })}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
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
                            placeholder="Price"
                            value={item.unitPrice}
                            onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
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
                            className="block w-full border-gray-300 rounded-md shadow-sm bg-gray-50 sm:text-sm text-gray-900"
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
                    {editingInvoice ? 'Update' : 'Create'} Invoice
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
