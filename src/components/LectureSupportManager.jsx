import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import '../styles/pages/AdminPage.css';

export default function LectureSupportManager({ lectures, onRefresh }) {
  const [materialsLectureId, setMaterialsLectureId] = useState('');
  const [materialType, setMaterialType] = useState('study_material');
  const [materialTitle, setMaterialTitle] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const documentInput = useRef(null);

  const uploadMaterial = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const file = body.get('document');
    if (!(file instanceof File) || !file.size) {
      setError('Choose a PDF document from your computer before uploading.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('The selected document is larger than 20 MB. Choose a smaller PDF.');
      return;
    }
    body.set('type', materialType);
    body.set('title', materialTitle.trim());
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/admin/lectures/${materialsLectureId}/resources`, {
        method: 'POST',
        body,
      });
      await onRefresh();
      setMaterialTitle('');
      setSelectedFileName('');
      form.reset();
      setNotice('Document uploaded for this lecture.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeSelectedFile = () => {
    if (documentInput.current) documentInput.current.value = '';
    setSelectedFileName('');
    setError('');
  };

  const deleteMaterial = async resource => {
    if (!window.confirm(`Delete "${resource.title}" from this lecture?`)) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/admin/lectures/${materialsLectureId}/resources/${resource._id}`, {
        method: 'DELETE',
      });
      await onRefresh();
      setNotice('Lecture resource removed.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const materialLecture = lectures.find(lecture => lecture._id === materialsLectureId);
  const assignedMaterials = (materialLecture?.resources || [])
    .filter(resource => ['assignment', 'study_material', 'notes'].includes(resource.type));
  const hasSelectedFile = Boolean(selectedFileName);

  return (
    <div className="lecture-support-manager">
      {error && <div className="form-error" role="alert">{error}</div>}
      {notice && <div className="form-success" role="status">{notice}</div>}

      <section className="admin-panel">
        <div className="admin-panel-title"><h2>Lecture study materials & assignments</h2></div>
        <div className="lecture-resource-manager">
          <label>
            Lecture
            <select value={materialsLectureId} onChange={event => setMaterialsLectureId(event.target.value)}>
              <option value="">Select a lecture</option>
              {lectures.map(lecture => <option key={lecture._id} value={lecture._id}>{lecture.title} · {lecture.status}</option>)}
            </select>
          </label>
          {materialLecture?.status === 'published' && materialLecture.slug && (
            <p className="lecture-discussion-link">
              Reply to student questions in the video discussion.{' '}
              <Link to={`/lectures/${materialLecture.slug}`}>Open lecture comments ↗</Link>
            </p>
          )}
          <form className="admin-form lecture-material-upload-form" onSubmit={uploadMaterial}>
                <label>
                  Upload as
                  <select value={materialType} onChange={event => setMaterialType(event.target.value)}>
                    <option value="study_material">Study material</option>
                    <option value="assignment">Assignment</option>
                  </select>
                </label>
                <label>
                  Document title
                  <input required maxLength="120" value={materialTitle} onChange={event => setMaterialTitle(event.target.value)} placeholder="Enter a clear title"/>
                </label>
                <label>
                  Choose a PDF from this computer
                  <input ref={documentInput} required type="file" name="document" accept=".pdf,application/pdf" className="lecture-document-input" onChange={event => {
                    const file = event.target.files?.[0];
                    setSelectedFileName(file ? `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)` : '');
                    setError('');
                  }}/>
                </label>
                <div className="lecture-file-picker">
                  <button type="button" className="btn btn-outline" onClick={() => documentInput.current?.click()} disabled={busy}>
                    Browse files
                  </button>
                  <small className="field-help">{selectedFileName || 'No PDF selected · Maximum file size: 20 MB'}</small>
                  {hasSelectedFile && (
                    <button type="button" className="btn btn-outline lecture-file-remove" onClick={removeSelectedFile} disabled={busy} aria-label="Remove selected file" title="Remove selected file">
                      <X size={15}/>
                    </button>
                  )}
                </div>
                <button className="btn btn-gold" disabled={busy || !materialsLectureId || !hasSelectedFile}><Plus size={15}/> {busy ? 'Uploading document…' : 'Upload to this lecture'}</button>
          </form>
          {materialsLectureId && (
            <div className="lecture-resource-admin-list">
              <h3>Files attached to {materialLecture?.title || 'this lecture'}</h3>
              {assignedMaterials.map(resource => (
                <div className="lecture-resource-admin-row" key={resource._id}>
                  <span><b>{resource.title}</b><small>{resource.type === 'assignment' ? 'Assignment' : 'Study material'}</small></span>
                  <button className="lecture-resource-remove-button" type="button" disabled={busy} onClick={() => deleteMaterial(resource)} aria-label={`Remove ${resource.title}`}><Trash2 size={14}/> Remove</button>
                </div>
              ))}
              {!assignedMaterials.length && <p className="muted-copy">No study materials or assignments added to this lecture yet.</p>}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
