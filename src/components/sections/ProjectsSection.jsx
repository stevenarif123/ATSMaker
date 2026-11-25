'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useResumeStore } from '../../store/resumeStore';
import ConfirmModal from '../ui/ConfirmModal';

function ProjectForm({ project, onSave, onCancel }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: project
      ? {
          ...project,
          technologies: project.technologies?.join(', ') || '',
        }
      : {
          name: '',
          description: '',
          technologies: '',
          url: '',
        },
  });

  const onSubmit = (data) => {
    const processedData = {
      ...data,
      technologies: data.technologies
        ? data.technologies
            .split(',')
            .map((tech) => tech.trim())
            .filter((tech) => tech)
        : [],
    };
    onSave(processedData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 animate-fade-in">
      <div className="bg-[#F6F7F9] border border-[#E2E5EA] rounded-lg px-4 py-3">
        <h3 className="text-sm font-semibold text-[#14171F]">
          {project ? 'Edit Project' : 'Add Project'}
        </h3>
        <p className="text-xs text-[#4B5563] mt-0.5">
          Highlight independent builds, open-source packages, or shipped case studies
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="proj-name" className="form-label form-label-required">
          Project Name
        </label>
        <input
          id="proj-name"
          type="text"
          className={`form-input ${errors.name ? 'form-input-error' : ''}`}
          placeholder="e.g., InvoiceFlow CLI"
          {...register('name', { required: 'Project name is required' })}
        />
        {errors.name && <p className="form-error">{errors.name.message}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="proj-description" className="form-label form-label-required">
          Description
        </label>
        <textarea
          id="proj-description"
          className={`form-textarea h-24 ${errors.description ? 'form-input-error' : ''}`}
          placeholder="Describe what the project does, your contribution, and the measurable result."
          {...register('description', { required: 'Description is required' })}
        />
        {errors.description && <p className="form-error">{errors.description.message}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="proj-technologies" className="form-label">
          Technologies Used
        </label>
        <input
          id="proj-technologies"
          type="text"
          className="form-input"
          placeholder="e.g., React, Node.js, PostgreSQL"
          {...register('technologies')}
        />
        <p className="form-hint">Separate items with commas</p>
      </div>

      <div className="form-group">
        <label htmlFor="proj-url" className="form-label">
          Project URL (Optional)
        </label>
        <input
          id="proj-url"
          type="url"
          className="form-input"
          placeholder="https://github.com/username/project"
          {...register('url')}
        />
      </div>

      <div className="flex gap-3 pt-4 border-t border-[#E2E5EA]">
        <button type="submit" className="btn btn-primary">
          {project ? 'Update Project' : 'Save Project'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProjectItem({ project, onEdit, onDelete }) {
  return (
    <div className="item-card group">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[#14171F]">{project.name}</h3>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[#9A2F13] hover:text-[#C6411E] underline"
                aria-label={`Open ${project.name} link`}
              >
                Link
              </a>
            )}
          </div>
          <p className="text-sm text-[#4B5563] mt-1 line-clamp-2">{project.description}</p>
          {project.technologies && project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {project.technologies.map((tech, index) => (
                <span key={index} className="badge badge-secondary">
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => onEdit(project)}
            className="btn btn-ghost btn-sm btn-icon"
            title="Edit"
            aria-label={`Edit ${project.name}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onDelete(project.id)}
            className="btn btn-ghost btn-sm btn-icon text-[#B91C1C] hover:bg-[#FEF2F2]"
            title="Delete"
            aria-label={`Delete ${project.name}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsSection({ projects }) {
  const addProject = useResumeStore((s) => s.addProject);
  const updateProject = useResumeStore((s) => s.updateProject);
  const deleteProject = useResumeStore((s) => s.deleteProject);

  const [editingProject, setEditingProject] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const handleSave = (data) => {
    if (editingProject) {
      updateProject(editingProject.id, data);
    } else {
      addProject(data);
    }
    setEditingProject(null);
    setShowForm(false);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingProject(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E5EA]">
        <div>
          <h2 className="text-lg font-semibold text-[#14171F]">Projects</h2>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Showcase relevant technical or academic projects
          </p>
        </div>
        {!showForm && (
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-dark btn-sm flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Project
          </button>
        )}
      </div>

      {showForm ? (
        <ProjectForm project={editingProject} onSave={handleSave} onCancel={handleCancel} />
      ) : (
        <div>
          {projects.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="empty-state-title">No projects added</h3>
              <p className="empty-state-description">
                Add key projects that demonstrate practical skills and problem solving.
              </p>
              <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary btn-sm">
                Add Project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  onEdit={handleEdit}
                  onDelete={setDeleteTargetId}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Project"
        message="Are you sure you want to delete this project? This cannot be undone."
        onConfirm={() => {
          if (deleteTargetId) deleteProject(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
