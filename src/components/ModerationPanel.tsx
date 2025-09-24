'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Flag, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Trash2, 
  Clock,
  AlertTriangle,
  MessageSquare,
  User
} from 'lucide-react';
import { 
  getReports, 
  updateReportStatus, 
  deleteMessage,
  ReportData 
} from '@/lib/firebase/realtimeDatabase';
import { useToastHelpers } from './ToastManager';
import LoadingSpinner from './LoadingSpinner';

const ModerationPanel: React.FC = () => {
  const { success, error: showError, info } = useToastHelpers();
  const [reports, setReports] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed' | 'resolved' | 'dismissed'>('all');

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const allReports = await getReports();
      setReports(allReports);
    } catch (err) {
      console.error('Error loading reports:', err);
      showError('Load Failed', 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (reportId: string, status: string) => {
    try {
      await updateReportStatus(reportId, status as any, adminNotes || undefined);
      success('Status Updated', `Report marked as ${status}`);
      setSelectedReport(null);
      setAdminNotes('');
      loadReports();
    } catch (err) {
      console.error('Error updating report status:', err);
      showError('Update Failed', 'Failed to update report status');
    }
  };

  const handleDeleteMessage = async (report: ReportData) => {
    if (!confirm('Are you sure you want to delete this message? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteMessage(report.roomId, report.messageId);
      await updateReportStatus(report.id, 'resolved', 'Message deleted');
      success('Message Deleted', 'The reported message has been removed');
      setSelectedReport(null);
      loadReports();
    } catch (err) {
      console.error('Error deleting message:', err);
      showError('Delete Failed', 'Failed to delete message');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-400 bg-yellow-500/20';
      case 'reviewed': return 'text-blue-400 bg-blue-500/20';
      case 'resolved': return 'text-green-400 bg-green-500/20';
      case 'dismissed': return 'text-slate-400 bg-slate-500/20';
      default: return 'text-slate-400 bg-slate-500/20';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'spam': return MessageSquare;
      case 'harassment': return AlertTriangle;
      case 'inappropriate': return Shield;
      case 'off_topic': return User;
      default: return Flag;
    }
  };

  const filteredReports = reports.filter(report => 
    filter === 'all' || report.status === filter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Loading reports..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Moderation Panel</h2>
            <p className="text-slate-400">Manage reported content and user reports</p>
          </div>
        </div>
        
        <button
          onClick={loadReports}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'all', label: 'All', count: reports.length },
          { id: 'pending', label: 'Pending', count: reports.filter(r => r.status === 'pending').length },
          { id: 'reviewed', label: 'Reviewed', count: reports.filter(r => r.status === 'reviewed').length },
          { id: 'resolved', label: 'Resolved', count: reports.filter(r => r.status === 'resolved').length },
          { id: 'dismissed', label: 'Dismissed', count: reports.filter(r => r.status === 'dismissed').length }
        ].map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setFilter(id as any)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              filter === id
                ? 'bg-violet-600 text-white'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="text-center py-12">
            <Shield className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No reports found</h3>
            <p className="text-slate-400">No reports match the current filter</p>
          </div>
        ) : (
          filteredReports.map((report) => {
            const TypeIcon = getTypeIcon(report.type);
            return (
              <div
                key={report.id}
                className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                onClick={() => setSelectedReport(report)}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-red-500/20 rounded-lg">
                    <TypeIcon className="w-5 h-5 text-red-400" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-white font-medium capitalize">
                        {report.type.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                    </div>
                    
                    <p className="text-slate-300 text-sm mb-2">
                      Reported by <span className="text-white">{report.reporterName}</span>
                    </p>
                    
                    <p className="text-slate-400 text-sm mb-2">
                      Reason: {report.reason}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(report.timestamp).toLocaleString()}
                      </span>
                      <span>Room: {report.roomId}</span>
                      <span>Message: {report.messageId}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReport(report);
                      }}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <Eye className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedReport(null)}
          />
          
          <div className="relative w-full max-w-2xl bg-slate-900 rounded-2xl border border-white/10 shadow-2xl">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Report Details</h3>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <XCircle className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400">Report Type</label>
                  <p className="text-white capitalize">{selectedReport.type.replace('_', ' ')}</p>
                </div>
                <div>
                  <label className="text-sm text-slate-400">Status</label>
                  <p className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedReport.status)}`}>
                    {selectedReport.status}
                  </p>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-slate-400">Reason</label>
                <p className="text-white">{selectedReport.reason}</p>
              </div>
              
              <div>
                <label className="text-sm text-slate-400">Admin Notes</label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add admin notes..."
                  className="w-full h-20 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 resize-none"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => handleUpdateStatus(selectedReport.id, 'dismissed')}
                  className="flex-1 px-4 py-2 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Dismiss
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedReport.id, 'reviewed')}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Mark Reviewed
                </button>
                <button
                  onClick={() => handleDeleteMessage(selectedReport)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModerationPanel;
