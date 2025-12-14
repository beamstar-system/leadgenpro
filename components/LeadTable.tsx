import React from 'react';
import { Lead, LeadStatus } from '../types';
import { Phone, CheckCircle, XCircle, DollarSign, Clock } from 'lucide-react';

interface LeadTableProps {
  leads: Lead[];
  onUpdateStatus: (id: string, status: LeadStatus) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({ leads, onUpdateStatus }) => {
  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-800';
      case LeadStatus.VERIFIED: return 'bg-green-100 text-green-800';
      case LeadStatus.SOLD: return 'bg-purple-100 text-purple-800';
      case LeadStatus.INVALID: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="p-4 text-xs font-semibold tracking-wide text-gray-500 uppercase">Contact Name</th>
            <th className="p-4 text-xs font-semibold tracking-wide text-gray-500 uppercase">Phone & Resort</th>
            <th className="p-4 text-xs font-semibold tracking-wide text-gray-500 uppercase">Est. Value</th>
            <th className="p-4 text-xs font-semibold tracking-wide text-gray-500 uppercase">Status</th>
            <th className="p-4 text-xs font-semibold tracking-wide text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-gray-400">
                No leads generated yet. Use the generator to fetch new data.
              </td>
            </tr>
          ) : (
            leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <div className="font-medium text-gray-900">{lead.firstName} {lead.lastName}</div>
                  <div className="text-xs text-gray-500">{lead.email || 'No email'}</div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Phone className="w-3 h-3 text-gray-400" />
                    {lead.phone}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{lead.resortInterest}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold text-gray-900">${lead.estimatedValue}</div>
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {lead.status === LeadStatus.NEW && (
                        <>
                            <button 
                                onClick={() => onUpdateStatus(lead.id, LeadStatus.VERIFIED)}
                                className="p-1 hover:bg-green-100 text-green-600 rounded transition"
                                title="Verify Lead"
                            >
                                <CheckCircle className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => onUpdateStatus(lead.id, LeadStatus.INVALID)}
                                className="p-1 hover:bg-red-100 text-red-600 rounded transition"
                                title="Mark Invalid"
                            >
                                <XCircle className="w-4 h-4" />
                            </button>
                        </>
                    )}
                    {lead.status === LeadStatus.VERIFIED && (
                         <button 
                         onClick={() => onUpdateStatus(lead.id, LeadStatus.SOLD)}
                         className="p-1 hover:bg-purple-100 text-purple-600 rounded transition"
                         title="Mark as Sold"
                     >
                         <DollarSign className="w-4 h-4" />
                     </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};