import React, { useState, useEffect } from 'react';
import './App.css';
import sarpanchPhoto from './assets/photo.jpg';

function App() {
  const [activeTab, setActiveTab] = useState('activities');
  const [activities, setActivities] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [imageType, setImageType] = useState('before');

  // Production Backend URL
  const API_BASE_URL = 'https://naveen-sarpanch-backend.onrender.com';

  // కార్యకలాపాలు పొందడం
  const fetchActivities = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/activities`);
      const data = await response.json();
      setActivities(data);
    } catch (error) {
      console.error('కార్యకలాపాలు పొందడంలో లోపం:', error);
    }
    setLoading(false);
  };

  // ఫిర్యాదులు పొందడం
  const fetchComplaints = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/complaints`);
      const data = await response.json();
      setComplaints(data);
    } catch (error) {
      console.error('ఫిర్యాదులు పొందడంలో లోపం:', error);
    }
  };

  // కార్యకలాపం సృష్టించు/మార్చు
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId 
      ? `${API_BASE_URL}/api/activities/${editingId}`
      : `${API_BASE_URL}/api/activities`;

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, date: new Date().toISOString() })
      });

      if (response.ok) {
        fetchActivities();
        setFormData({ title: '', description: '' });
        setEditingId(null);
        alert(editingId ? '✅ కార్యకలాపం సక్సెస్‌గా మారింది!' : '✅ కొత్త కార్యకలాపం జోడించబడింది!');
      }
    } catch (err) {
      alert('❌ కార్యకలాపం సేవ్ చేయడంలో విఫలమైంది');
    }
    setLoading(false);
  };

  // కార్యకలాపం ఎడిట్ చేయడం
  const handleEdit = (activity) => {
    setFormData({ title: activity.title, description: activity.description });
    setEditingId(activity._id);
  };

  // కార్యకలాపం తొలగించు
  const handleDelete = async (id) => {
    if (!window.confirm('ఈ కార్యకలాపాన్ని తొలగించాలా?')) return;

    try {
      await fetch(`${API_BASE_URL}/api/activities/${id}`, { method: 'DELETE' });
      fetchActivities();
      alert('✅ కార్యకలాపం సక్సెస్‌గా తొలగించబడింది!');
    } catch (err) {
      alert('❌ తొలగించడంలో విఫలమైంది');
    }
  };

  // ఫిర్యాదుల స్థితి నవీకరణ
  const updateComplaintStatus = async (complaintId, status) => {
    setSelectedComplaint({ id: complaintId, status });
    setNewStatus(status);
    setShowConfirmDialog(true);
  };

  const confirmStatusUpdate = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/complaints/${selectedComplaint.id}/status`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        // Update the complaint in state
        setComplaints(complaints.map(complaint => 
          complaint && complaint._id === selectedComplaint.id
            ? { ...complaint, status: newStatus }
            : complaint
        ));
        alert('✅ స్థితి సక్సెస్‌గా మారింది!');
      } else {
        alert('❌ స్థితి మార్చడంలో విఫలమైంది');
      }
    } catch (error) {
      console.error('Update లోపం:', error);
      alert('❌ నెట్‌వర్క్ లోపం');
    }
    
    setShowConfirmDialog(false);
    setSelectedComplaint(null);
    setNewStatus('');
  };

  // ఇమేజ్ అప్‌లోడ్ చేయడం
  const handleImageUpload = async (complaintId, type) => {
    if (!selectedImage) {
      alert('దయచేసి ఫోటోను ఎంచుకోండి');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/complaints/${complaintId}/upload-${type}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (response.ok) {
        const updatedComplaint = await response.json();
        // Update complaint in state
        setComplaints(complaints.map(complaint => 
          complaint && complaint._id === complaintId
            ? { ...complaint, [`image${type.charAt(0).toUpperCase() + type.slice(1)}`]: updatedComplaint[`image${type}`] }
            : complaint
        ));
        alert(`✅ ${type === 'before' ? 'ముందు' : 'తర్వాత'} ఫోటో అప్‌లోడ్ అయ్యింది!`);
        setSelectedImage(null);
        setShowImageDialog(false);
      } else {
        alert('❌ ఫోటో అప్‌లోడ్ చేయడంలో విఫలమైంది');
      }
    } catch (error) {
      console.error('Image upload error:', error);
      alert('❌ నెట్‌వర్క్ లోపం');
    }
  };

  // Show image dialog
  const showUploadImageDialog = (complaintId, type) => {
    setSelectedComplaint({ id: complaintId });
    setImageType(type);
    setShowImageDialog(true);
  };

  // Close image dialog
  const closeImageDialog = () => {
    setShowImageDialog(false);
    setSelectedImage(null);
    setSelectedComplaint(null);
  };

  useEffect(() => {
    fetchActivities();
    fetchComplaints();
  }, []);

  const refreshData = () => {
    fetchActivities();
    fetchComplaints();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'in-progress': return 'status-inprogress';
      case 'completed': return 'status-completed';
      default: return 'status-default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'ప్రతీక్షలో';
      case 'in-progress': return 'డేటా ప్రక్రియలో';
      case 'completed': return 'పూర్తయింది';
      default: return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('te-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="app-container">
      <div className="app-content">
        {/* హెడ్డర్ */}
        <div className="header">
          <div className="header-photo">
            <img src={sarpanchPhoto} alt="సర్పంచ్" className="sarpanch-photo" />
          </div>
          <div className="header-title">
            <h1 className="main-title">నవీన్ సర్పంచ్ డ్యాష్‌బోర్డు</h1>
            <p className="subtitle">కార్యకలాపాలు & ఫిర్యాదులను నిర్వహించండి</p>
          </div>
        </div>

        {/* టాబ్‌లు */}
        <div className="tabs-wrapper">
          <div className="tabs-container">
            <button
              onClick={() => setActiveTab('activities')}
              className={`tab-btn ${activeTab === 'activities' ? 'active' : ''}`}
            >
              <span className="tab-icon">📋</span>
              కార్యకలాపాలు ({activities.length})
            </button>
            <button
              onClick={() => setActiveTab('complaints')}
              className={`tab-btn ${activeTab === 'complaints' ? 'active' : ''}`}
            >
              <span className="tab-icon">📱</span>
              ఫిర్యాదులు ({complaints.length})
            </button>
          </div>
        </div>

        {/* కార్యకలాపాలు టాబ్ */}
        {activeTab === 'activities' && (
          <>
            {/* కార్యకలాపం ఫారం */}
            <div className="form-card">
              <h2 className="form-title">
                {editingId ? '✏️ కార్యకలాపం సవరించు' : '➕ కొత్త కార్యకలాపం జోడించండి'}
              </h2>

              <form onSubmit={handleSubmit} className="activity-form">
                <div className="form-group">
                  <label className="form-label">కార్యకలాపం శీర్షిక</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="form-input"
                    placeholder="కార్యకలాపం శీర్షికను నమోదు చేయండి"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">వివరణ</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="form-textarea"
                    placeholder="కార్యకలాపం వివరాలను నమోదు చేయండి"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="submit-btn"
                >
                  {loading ? '⏳ సేవ్ అవుతోంది...' : (editingId ? '📝 కార్యకలాపం నవీకరణ' : '➕ కార్యకలాపం జోడించు')}
                </button>
              </form>
            </div>

            {/* కార్యకలాపాలు జాబితా */}
            <div className="content-card">
              <div className="card-header">
                <h2 className="card-title">
                  <span className="card-title-icon">📋</span>
                  కార్యకలాపాల జాబితా ({activities.length})
                </h2>
                <button
                  onClick={refreshData}
                  disabled={loading}
                  className="refresh-btn"
                >
                  🔄 రిఫ్రెష్
                </button>
              </div>

              {loading ? (
                <div className="loading-spinner-container">
                  <div className="loading-spinner"></div>
                  <p>కార్యకలాపాలు లోడ్ అవుతున్నాయి...</p>
                </div>
              ) : activities.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <span className="emoji">📋</span>
                  </div>
                  <h3 className="empty-title">ఇంకా కార్యకలాపాలు లేవు</h3>
                  <p className="empty-message">పై ఫారమ్ ఉపయోగించి మొదటి కార్యకలాపం సృష్టించండి</p>
                </div>
              ) : (
                <div className="activities-list">
                  {activities.map(activity => (
                    <div key={activity._id} className="activity-card">
                      <div className="activity-card-border"></div>
                      <div className="activity-header">
                        <h3 className="activity-title">{activity.title}</h3>
                        <span className="activity-date">
                          📅 {new Date(activity.date).toLocaleDateString('te-IN')}
                        </span>
                      </div>
                      <p className="activity-description">{activity.description}</p>
                      <div className="activity-actions">
                        <button
                          onClick={() => handleEdit(activity)}
                          className="edit-btn"
                          title="కార్యకలాపం సవరించు"
                        >
                          ✏️ సవరించు
                        </button>
                        <button
                          onClick={() => handleDelete(activity._id)}
                          className="delete-btn"
                          title="కార్యకలాపం తొలగించు"
                        >
                          🗑️ తొలగించు
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ఫిర్యాదులు టాబ్ */}
        {activeTab === 'complaints' && (
          <div className="content-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="card-title-icon">📱</span>
                ఫిర్యాదులు ({complaints.length})
              </h2>
              <button
                onClick={refreshData}
                disabled={loading}
                className="refresh-btn"
              >
                🔄 రిఫ్రెష్
              </button>
            </div>
            
            {loading ? (
              <div className="loading-spinner-container">
                <div className="loading-spinner"></div>
                <p>ఫిర్యాదులు లోడ్ అవుతున్నాయి...</p>
              </div>
            ) : complaints.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <span className="emoji">📱</span>
                </div>
                <h3 className="empty-title">ఇంకా ఫిర్యాదులు లేవు</h3>
                <p className="empty-message">గ్రామస్తుల నుండి ఫిర్యాదులు వేచివున్నాం...</p>
              </div>
            ) : (
              <div className="complaints-list">
                {complaints.map((complaint) => (
                  complaint && complaint._id ? (
                    <div key={complaint._id} className="complaint-card">
                      <div className="complaint-header">
                        <div className="complaint-info">
                          <div className="complaint-category">🏷️ {complaint.category}</div>
                          <div className="complaint-phone">📱 {complaint.phoneNumber}</div>
                          {complaint.location && (
                            <div className="complaint-location">📍 {complaint.location}</div>
                          )}
                        </div>
                        <span className={`status-badge ${getStatusColor(complaint.status)}`}>
                          {getStatusLabel(complaint.status)}
                        </span>
                      </div>
                      
                      {/* BEFORE IMAGE */}
                      {complaint.imageBefore && (
                        <div className="complaint-image-section">
                          <h4>సమస్య ఫోటో (ముందు):</h4>
                          <div className="image-container">
                            <img 
                              src={`${API_BASE_URL}${complaint.imageBefore}`}
                              alt="Before"
                              className="complaint-image"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'block';
                              }}
                            />
                            <div className="image-fallback" style={{display: 'none'}}>
                              <span className="fallback-icon">📷</span>
                              <p>ఫోటో లోడ్ కాలేదు</p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="complaint-body">
                        <div className="complaint-quote">"</div>
                        <p className="complaint-description">{complaint.description}</p>
                        <div className="complaint-quote">"</div>
                      </div>
                      
                      {/* AFTER IMAGE */}
                      {complaint.imageAfter && (
                        <div className="complaint-image-section">
                          <h4>పరిష్కార ఫోటో (తర్వాత):</h4>
                          <div className="image-container">
                            <img 
                              src={`${API_BASE_URL}${complaint.imageAfter}`}
                              alt="After"
                              className="complaint-image"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'block';
                              }}
                            />
                            <div className="image-fallback" style={{display: 'none'}}>
                              <span className="fallback-icon">✅</span>
                              <p>పరిష్కార ఫోటో లోడ్ కాలేదు</p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="complaint-footer">
                        <div className="complaint-meta">
                          <span className="complaint-timestamp">
                            📅 {formatDate(complaint.createdAt)}
                          </span>
                          {complaint.resolvedAt && (
                            <span className="complaint-resolved">
                              ✅ {formatDate(complaint.resolvedAt)}
                            </span>
                          )}
                        </div>
                        
                        {/* Image Upload Buttons */}
                        <div className="image-upload-controls">
                          {!complaint.imageBefore && (
                            <button
                              onClick={() => showUploadImageDialog(complaint._id, 'before')}
                              className="upload-btn before-btn"
                            >
                              📸 ముందు ఫోటో అప్‌లోడ్
                            </button>
                          )}
                          {!complaint.imageAfter && complaint.status === 'completed' && (
                            <button
                              onClick={() => showUploadImageDialog(complaint._id, 'after')}
                              className="upload-btn after-btn"
                            >
                              ✅ తర్వాత ఫోటో అప్‌లోడ్
                            </button>
                          )}
                        </div>
                        
                        <div className="status-control">
                          <span className="status-label">స్థితి మార్చండి:</span>
                          <select
                            value={complaint.status}
                            onChange={(e) => updateComplaintStatus(complaint._id, e.target.value)}
                            className="status-select"
                          >
                            <option value="pending">⏳ ప్రతీక్షలో</option>
                            <option value="in-progress">🚧 ప్రక్రియలో</option>
                            <option value="completed">✅ పూర్తయింది</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : null
                ))}
              </div>
            )}
          </div>
        )}

        {/* స్థితి మార్పు ధృవీకరణ డైలాగ్ */}
        {showConfirmDialog && (
          <div className="dialog-overlay">
            <div className="dialog-container">
              <div className="dialog-icon">
                <div className="warning-icon">⚠️</div>
              </div>
              <h3 className="dialog-title">స్థితి మార్చడాన్ని ధృవీకరించండి</h3>
              <p className="dialog-message">
                ఫిర్యాదుల స్థితిని <span className="dialog-status">"{getStatusLabel(newStatus)}"</span> కి మార్చాలా?
              </p>
              
              <div className="dialog-actions">
                <button
                  onClick={confirmStatusUpdate}
                  className="dialog-btn confirm-btn"
                >
                  ✅ ధృవీకరించు
                </button>
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  className="dialog-btn cancel-btn"
                >
                  ❌ రద్దు
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ఇమేజ్ అప్‌లోడ్ డైలాగ్ */}
        {showImageDialog && (
          <div className="dialog-overlay">
            <div className="dialog-container">
              <div className="dialog-icon">
                <div className="image-icon">📷</div>
              </div>
              <h3 className="dialog-title">
                {imageType === 'before' ? 'ముందు ఫోటో' : 'తర్వాత ఫోటో'} అప్‌లోడ్
              </h3>
              
              <div className="image-upload-form">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedImage(e.target.files[0])}
                  className="file-input"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="file-label">
                  {selectedImage ? selectedImage.name : 'ఫోటోను ఎంచుకోండి'}
                </label>
                
                {selectedImage && (
                  <div className="image-preview">
                    <img 
                      src={URL.createObjectURL(selectedImage)} 
                      alt="Preview" 
                      className="preview-image"
                    />
                  </div>
                )}
              </div>
              
              <div className="dialog-actions">
                <button
                  onClick={() => handleImageUpload(selectedComplaint.id, imageType)}
                  className="dialog-btn confirm-btn"
                  disabled={!selectedImage}
                >
                  📤 అప్‌లోడ్
                </button>
                <button
                  onClick={closeImageDialog}
                  className="dialog-btn cancel-btn"
                >
                  ❌ రద్దు
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;