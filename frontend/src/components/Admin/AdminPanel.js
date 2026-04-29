import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';

const socket = io();

const AdminPanel = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchEmergencies();
    
    socket.on('emergency_updated', (updated) => {
      setEmergencies(prev => prev.map(e => e._id === updated._id ? updated : e));
    });
    
    socket.on('new_emergency', (newEmergency) => {
      setEmergencies(prev => [newEmergency, ...prev]);
    });
    
    return () => {
      socket.off('emergency_updated');
      socket.off('new_emergency');
    };
  }, [filter]);

  const fetchEmergencies = async () => {
    try {
      const url = filter === 'all' ? '/api/emergencies' : `/api/emergencies?status=${filter}`;
      const res = await axios.get(url);
      setEmergencies(res.data.emergencies);
    } catch (error) {
      console.error('Error fetching emergencies:', error);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/api/emergencies/${id}/status`, { status });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const deleteEmergency = async (id) => {
    if (window.confirm('Are you sure you want to delete this emergency?')) {
      try {
        await axios.delete(`/api/emergencies/${id}`);
        setEmergencies(prev => prev.filter(e => e._id !== id));
      } catch (error) {
        console.error('Error deleting emergency:', error);
      }
    }
  };

  const bulkUpdate = async (status) => {
    if (selectedIds.length === 0) {
      alert('Please select at least one emergency');
      return;
    }
    
    try {
      await axios.post('/api/admin/bulk-update', { ids: selectedIds, status });
      fetchEmergencies();
      setSelectedIds([]);
    } catch (error) {
      console.error('Error in bulk update:', error);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Admin Panel - Emergency Management</h2>
      
      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('Pending')}
              className={`px-4 py-2 rounded ${filter === 'Pending' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('In Progress')}
              className={`px-4 py-2 rounded ${filter === 'In Progress' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              In Progress
            </button>
            <button
              onClick={() => setFilter('Resolved')}
              className={`px-4 py-2 rounded ${filter === 'Resolved' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              Resolved
            </button>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => bulkUpdate('In Progress')}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Mark Selected as In Progress
            </button>
            <button
              onClick={() => bulkUpdate('Resolved')}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Mark Selected as Resolved
            </button>
          </div>
        </div>
      </div>
      
      {/* Emergencies Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(emergencies.map(e => e._id));
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                    checked={selectedIds.length === emergencies.length && emergencies.length > 0}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {emergencies.map(emergency => (
                <tr key={emergency._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(emergency._id)}
                      onChange={() => toggleSelect(emergency._id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{emergency.title}</div>
                    <div className="text-xs text-gray-500">{emergency.description.substring(0, 50)}...</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={emergency.status}
                      onChange={(e) => updateStatus(emergency._id, e.target.value)}
                      className={`px-2 py-1 text-xs rounded ${getStatusBadgeClass(emergency.status)}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm ${
                      emergency.severity === 'Critical' ? 'text-red-600 font-bold' :
                      emergency.severity === 'High' ? 'text-orange-600' :
                      emergency.severity === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {emergency.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {emergency.reporterName}<br/>
                    <span className="text-xs">{emergency.reporterContact}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {emergency.location?.address || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => deleteEmergency(emergency._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                   </td>
                 </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;