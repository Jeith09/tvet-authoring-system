/**
 * TVET Learning Resource Authoring System
 * Main Application Module
 * 
 * Entry point that initializes all modules and handles UI interactions.
 * 
 * @version 1.0.0
 * @license MIT
 */

import db from './db.js';
import state from './state.js';
import { DocumentTree } from './document-tree.js';
import { Editor } from './editor.js';
import projectManager from './project-manager.js';
import { downloadDocx, downloadJSON } from './export-docx.js';
import aiAssistant from './ai-assistant.js';
import referenceManager from './reference-manager.js';
import imageManager from './image-manager.js';

// ============================================================================
// APPLICATION CLASS
// ============================================================================

class App {
  constructor() {
    this.documentTree = null;
    this.editor = null;
    this.initialized = false;
  }

  /**
   * Initialize the application
   */
  async init() {
    if (this.initialized) return;
    
    try {
      // Show loading
      this.showLoading('Initializing...');
      
      // Initialize database
      await db.init();
      
      // Load settings
      await state.loadSettings();
      
      // Load recent projects
      await state.loadRecentProjects();
      
      // Initialize UI components
      this.initializeComponents();
      
      // Set up event listeners
      this.setupEventListeners();
      
      // Apply settings
      this.applySettings();
      
      // Show welcome screen or load last project
      await this.showInitialScreen();
      
      this.initialized = true;
      this.hideLoading();
      
      console.log('TVET Authoring System initialized successfully');
    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.hideLoading();
      this.showToast('error', 'Initialization Error', error.message);
    }
  }

  /**
   * Initialize UI components
   */
  initializeComponents() {
    // Document Tree
    this.documentTree = new DocumentTree('documentTree');
    
    // Editor
    this.editor = new Editor('editorContent', 'editorToolbar');
  }

  /**
   * Set up event listeners
   */
  setupEventListeners() {
    // Header buttons
    document.getElementById('btnUndo')?.addEventListener('click', () => state.undo());
    document.getElementById('btnRedo')?.addEventListener('click', () => state.redo());
    document.getElementById('btnSave')?.addEventListener('click', () => this.saveProject());
    document.getElementById('btnExport')?.addEventListener('click', () => this.openModal('modalExport'));
    document.getElementById('btnNewProject')?.addEventListener('click', () => this.openModal('modalNewProject'));
    document.getElementById('btnSettings')?.addEventListener('click', () => this.openModal('modalSettings'));
    
    // Welcome screen buttons
    document.getElementById('btnCreateProject')?.addEventListener('click', () => this.openModal('modalNewProject'));
    document.getElementById('btnOpenProject')?.addEventListener('click', () => this.openProjectModal());
    document.getElementById('btnImportProject')?.addEventListener('click', () => this.importProject());
    
    // Sidebar buttons
    document.getElementById('btnAddUnit')?.addEventListener('click', () => this.addUnit());
    document.getElementById('btnExpandAll')?.addEventListener('click', () => this.documentTree?.expandAll());
    document.getElementById('btnCollapseAll')?.addEventListener('click', () => this.documentTree?.collapseAll());
    
    // Properties panel
    document.getElementById('btnCloseProperties')?.addEventListener('click', () => state.togglePropertiesPanel());
    this.setupPropertiesPanel();
    
    // Tab switching
    document.querySelectorAll('.properties-panel__tabs .tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
    });
    
    // Modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) this.closeModal(modal.id);
      });
    });
    
    // Modal backdrop clicks
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) this.closeModal(overlay.id);
      });
    });
    
    // New Project Form
    document.getElementById('newProjectForm')?.addEventListener('submit', (e) => this.handleNewProjectSubmit(e));
    document.getElementById('programTypeSelect')?.addEventListener('change', (e) => this.handleProgramTypeChange(e));
    
    // Export modal
    document.getElementById('btnDoExport')?.addEventListener('click', () => this.handleExport());
    
    // Settings modal
    document.getElementById('btnSaveSettings')?.addEventListener('click', () => this.saveSettings());
    document.getElementById('btnExportAllData')?.addEventListener('click', () => this.exportAllData());
    document.getElementById('btnClearAllData')?.addEventListener('click', () => this.clearAllData());
    
    // AI Assistant
    document.getElementById('btnGenerateAI')?.addEventListener('click', () => this.generateAIPrompt());
    document.getElementById('btnCopyPrompt')?.addEventListener('click', () => this.copyAIPrompt());
    
    // References
    document.getElementById('btnAddReference')?.addEventListener('click', () => this.openModal('modalAddReference'));
    document.getElementById('addReferenceForm')?.addEventListener('submit', (e) => this.handleAddReference(e));
    
    // Images
    document.getElementById('btnAddImage')?.addEventListener('click', () => this.addImage());
    document.getElementById('imageFileInput')?.addEventListener('change', (e) => this.handleImageUpload(e));
    
    // Import file input
    document.getElementById('importFileInput')?.addEventListener('change', (e) => this.handleImportFile(e));
    
    // Panel resizers
    this.setupResizers();
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    
    // State subscriptions
    state.subscribe('editor.isDirty', (isDirty) => this.updateSaveStatus(isDirty));
    state.subscribe('currentProject', () => this.updateUI());
    
    // Custom events
    window.addEventListener('showToast', (e) => {
      const { type, title, message } = e.detail;
      this.showToast(type, title, message);
    });
    
    // Before unload warning
    window.addEventListener('beforeunload', (e) => {
      if (state.get('editor.isDirty')) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  /**
   * Set up properties panel event listeners
   */
  setupPropertiesPanel() {
    const sectionTitle = document.getElementById('sectionTitle');
    const sectionType = document.getElementById('sectionType');
    const sectionStatus = document.getElementById('sectionStatus');
    
    sectionTitle?.addEventListener('change', (e) => {
      const nodeId = state.get('ui.selectedNodeId');
      if (nodeId) {
        state.updateNodeContent(nodeId, { title: e.target.value });
        this.documentTree?.render();
      }
    });
    
    sectionType?.addEventListener('change', (e) => {
      const nodeId = state.get('ui.selectedNodeId');
      if (nodeId) {
        state.updateNodeContent(nodeId, { type: e.target.value });
        this.documentTree?.render();
      }
    });
    
    sectionStatus?.addEventListener('change', (e) => {
      const nodeId = state.get('ui.selectedNodeId');
      if (nodeId) {
        state.updateNodeContent(nodeId, { status: e.target.value });
        this.documentTree?.render();
        this.updateCompletionProgress();
      }
    });
  }

  /**
   * Set up panel resizers
   */
  setupResizers() {
    const sidebarResizer = document.getElementById('sidebarResizer');
    const propertiesResizer = document.getElementById('propertiesResizer');
    
    if (sidebarResizer) {
      this.makeResizable(sidebarResizer, 'sidebar', 'width', 200, 400);
    }
    
    if (propertiesResizer) {
      this.makeResizable(propertiesResizer, 'propertiesPanel', 'width', 280, 450, true);
    }
  }

  /**
   * Make an element resizable
   */
  makeResizable(resizer, targetId, dimension, min, max, reverse = false) {
    const target = document.getElementById(targetId);
    if (!target) return;
    
    let startPos, startSize;
    
    const onMouseMove = (e) => {
      const diff = reverse 
        ? startPos - e.clientX 
        : e.clientX - startPos;
      const newSize = Math.min(max, Math.max(min, startSize + diff));
      target.style[dimension] = `${newSize}px`;
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    
    resizer.addEventListener('mousedown', (e) => {
      e.preventDefault();
      startPos = e.clientX;
      startSize = target.getBoundingClientRect()[dimension];
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
  }

  /**
   * Handle keyboard shortcuts
   */
  handleKeyboardShortcuts(e) {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;
    
    if (ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 's':
          e.preventDefault();
          this.saveProject();
          break;
        case 'n':
          if (e.shiftKey) {
            e.preventDefault();
            this.openModal('modalNewProject');
          }
          break;
        case 'o':
          e.preventDefault();
          this.openProjectModal();
          break;
        case 'e':
          if (e.shiftKey) {
            e.preventDefault();
            this.openModal('modalExport');
          }
          break;
      }
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
      const openModal = document.querySelector('.modal-overlay[style*="flex"]');
      if (openModal) {
        this.closeModal(openModal.id);
      }
    }
  }

  /**
   * Show initial screen
   */
  async showInitialScreen() {
    const recentProjects = state.get('recentProjects') || [];
    
    if (recentProjects.length > 0) {
      this.renderRecentProjects(recentProjects);
    }
    
    // Show welcome screen
    this.showWelcomeScreen();
  }

  /**
   * Show welcome screen
   */
  showWelcomeScreen() {
    document.getElementById('welcomeScreen').style.display = 'flex';
    document.getElementById('editorInterface').style.display = 'none';
  }

  /**
   * Show editor interface
   */
  showEditorInterface() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('editorInterface').style.display = 'flex';
  }

  /**
   * Render recent projects list
   */
  renderRecentProjects(projects) {
    const section = document.getElementById('recentProjectsSection');
    const list = document.getElementById('recentProjectsList');
    
    if (!projects.length) {
      section.style.display = 'none';
      return;
    }
    
    section.style.display = 'block';
    list.innerHTML = projects.slice(0, 5).map(project => `
      <div class="card card--clickable" data-project-id="${project.id}" style="margin-bottom: 8px;">
        <div class="card__body" style="padding: 12px;">
          <div style="font-weight: 500;">${this.escapeHtml(project.title)}</div>
          <div style="font-size: 12px; color: var(--color-neutral-500); margin-top: 4px;">
            ${project.programType || 'CBLM'} • ${this.formatDate(project.dateModified)}
          </div>
        </div>
      </div>
    `).join('');
    
    // Add click handlers
    list.querySelectorAll('[data-project-id]').forEach(card => {
      card.addEventListener('click', () => {
        const projectId = parseInt(card.dataset.projectId);
        this.loadProject(projectId);
      });
    });
  }

  /**
   * Open project modal
   */
  async openProjectModal() {
    const projects = await projectManager.getAllProjects();
    const list = document.getElementById('projectList');
    
    if (projects.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__title">No projects found</div>
          <div class="empty-state__text">Create a new project to get started.</div>
        </div>
      `;
    } else {
      list.innerHTML = projects.map(project => `
        <div class="card card--clickable" data-project-id="${project.id}" style="margin-bottom: 8px;">
          <div class="card__body" style="padding: 12px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="font-weight: 500;">${this.escapeHtml(project.title)}</div>
              <div style="font-size: 12px; color: var(--color-neutral-500); margin-top: 4px;">
                ${project.programType || 'CBLM'} • ${project.specialization || ''} • ${this.formatDate(project.dateModified)}
              </div>
            </div>
            <button class="btn btn--ghost btn--icon btn--sm delete-project" data-id="${project.id}" title="Delete">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
      `).join('');
      
      // Add click handlers
      list.querySelectorAll('[data-project-id]').forEach(card => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('.delete-project')) return;
          const projectId = parseInt(card.dataset.projectId);
          this.loadProject(projectId);
          this.closeModal('modalOpenProject');
        });
      });
      
      // Delete handlers
      list.querySelectorAll('.delete-project').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const projectId = parseInt(btn.dataset.id);
          if (confirm('Are you sure you want to delete this project?')) {
            await projectManager.deleteProject(projectId);
            this.openProjectModal(); // Refresh list
          }
        });
      });
    }
    
    this.openModal('modalOpenProject');
  }

  /**
   * Handle new project form submission
   */
  async handleNewProjectSubmit(e) {
    e.preventDefault();
    
    const formData = {
      title: document.getElementById('projectTitleInput').value,
      programType: document.getElementById('programTypeSelect').value,
      specialization: document.getElementById('specializationSelect').value,
      qualification: document.getElementById('qualificationInput').value,
      ncLevel: document.getElementById('ncLevelSelect').value,
      totalHours: document.getElementById('totalHoursInput').value,
      totalUnits: document.getElementById('totalUnitsInput').value,
      author: document.getElementById('authorInput').value,
      institution: document.getElementById('institutionInput').value,
      tmIntegration: document.getElementById('tmIntegrationCheck')?.checked,
      nttcLevel: document.getElementById('nttcLevelSelect')?.value
    };
    
    try {
      this.showLoading('Creating project...');
      await projectManager.createProject(formData);
      this.closeModal('modalNewProject');
      this.showEditorInterface();
      this.updateUI();
      this.showToast('success', 'Project Created', 'Your new project is ready.');
      
      // Reset form
      e.target.reset();
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to create project: ' + error.message);
    } finally {
      this.hideLoading();
    }
  }

  /**
   * Handle program type change
   */
  handleProgramTypeChange(e) {
    const btvtedFields = document.getElementById('btvtedFields');
    if (btvtedFields) {
      btvtedFields.style.display = e.target.value === 'BTVTEd' ? 'block' : 'none';
    }
  }

  /**
   * Load a project
   */
  async loadProject(projectId) {
    try {
      this.showLoading('Loading project...');
      await state.loadProject(projectId);
      this.showEditorInterface();
      this.updateUI();
      
      // Select root node
      const project = state.get('currentProject');
      if (project?.structure) {
        state.selectNode(project.structure.id);
        state.expandNode(project.structure.id);
      }
      
      this.showToast('success', 'Project Loaded', 'Project loaded successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to load project: ' + error.message);
    } finally {
      this.hideLoading();
    }
  }

  /**
   * Save current project
   */
  async saveProject() {
    try {
      await state.saveProject();
      this.showToast('success', 'Saved', 'Project saved successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to save: ' + error.message);
    }
  }

  /**
   * Import project from JSON file
   */
  importProject() {
    document.getElementById('importFileInput').click();
  }

  /**
   * Handle import file selection
   */
  async handleImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      this.showLoading('Importing project...');
      const projectId = await projectManager.importFromJSON(file);
      await this.loadProject(projectId);
      this.showToast('success', 'Imported', 'Project imported successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to import: ' + error.message);
    } finally {
      this.hideLoading();
      e.target.value = '';
    }
  }

  /**
   * Handle export
   */
  async handleExport() {
    const format = document.querySelector('input[name="exportFormat"]:checked')?.value || 'docx';
    const includeImages = document.getElementById('exportIncludeImages')?.checked;
    const includeRefs = document.getElementById('exportIncludeRefs')?.checked;
    
    try {
      this.showLoading('Exporting...');
      
      if (format === 'docx') {
        await downloadDocx({ includeImages, includeRefs });
      } else {
        await downloadJSON();
      }
      
      this.closeModal('modalExport');
      this.showToast('success', 'Exported', 'Document exported successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Export failed: ' + error.message);
    } finally {
      this.hideLoading();
    }
  }

  /**
   * Add a unit to the project
   */
  addUnit() {
    try {
      this.documentTree?.addUnit();
      this.showToast('success', 'Unit Added', 'New unit added to the project.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to add unit: ' + error.message);
    }
  }

  /**
   * Switch properties panel tab
   */
  switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.properties-panel__tabs .tab').forEach(tab => {
      tab.classList.toggle('tab--active', tab.dataset.tab === tabName);
    });
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.style.display = content.id === `tab${tabName.charAt(0).toUpperCase() + tabName.slice(1).replace(/-./g, x => x[1].toUpperCase())}` ? 'block' : 'none';
    });
    
    // Map tab names to content IDs
    const contentMap = {
      'properties': 'tabProperties',
      'ai-assistant': 'tabAiAssistant',
      'references': 'tabReferences'
    };
    
    document.querySelectorAll('.tab-content').forEach(content => {
      content.style.display = content.id === contentMap[tabName] ? 'block' : 'none';
    });
    
    state.setActiveTab(tabName);
  }

  /**
   * Generate AI prompt
   */
  generateAIPrompt() {
    const templateKey = document.getElementById('aiPromptSelect').value;
    const customInstructions = document.getElementById('aiCustomPrompt').value;
    
    if (!templateKey && !customInstructions) {
      this.showToast('warning', 'No Template', 'Please select a prompt template or enter custom instructions.');
      return;
    }
    
    const selectedContent = this.editor?.getContent() || '';
    const prompt = aiAssistant.generatePrompt(templateKey || 'custom', {
      selectedContent,
      customInstructions
    });
    
    document.getElementById('generatedPrompt').textContent = prompt;
  }

  /**
   * Copy AI prompt to clipboard
   */
  async copyAIPrompt() {
    const prompt = document.getElementById('generatedPrompt').textContent;
    const success = await aiAssistant.copyToClipboard(prompt);
    
    if (success) {
      this.showToast('success', 'Copied', 'Prompt copied to clipboard.');
    } else {
      this.showToast('error', 'Error', 'Failed to copy to clipboard.');
    }
  }

  /**
   * Handle add reference form submission
   */
  handleAddReference(e) {
    e.preventDefault();
    
    const referenceData = {
      type: document.getElementById('refType').value,
      authors: document.getElementById('refAuthors').value,
      year: document.getElementById('refYear').value,
      title: document.getElementById('refTitle').value,
      publisher: document.getElementById('refPublisher').value,
      url: document.getElementById('refUrl').value
    };
    
    try {
      referenceManager.addReference(referenceData);
      this.closeModal('modalAddReference');
      this.renderReferences();
      this.showToast('success', 'Reference Added', 'Reference added to project.');
      e.target.reset();
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to add reference: ' + error.message);
    }
  }

  /**
   * Render references list
   */
  renderReferences() {
    const list = document.getElementById('referencesList');
    if (!list) return;
    
    const references = referenceManager.getAllReferences();
    
    if (references.length === 0) {
      list.innerHTML = '<div class="empty-state__text">No references added yet.</div>';
      return;
    }
    
    list.innerHTML = references.map(ref => `
      <div class="file-item" data-ref-id="${ref.id}">
        <div class="file-item__icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
        </div>
        <div class="file-item__info">
          <div class="file-item__name">${this.escapeHtml(ref.authors)} (${ref.year})</div>
          <div class="file-item__meta">${this.escapeHtml(ref.title)}</div>
        </div>
        <button class="btn btn--ghost btn--icon btn--sm delete-ref" data-id="${ref.id}">×</button>
      </div>
    `).join('');
    
    // Delete handlers
    list.querySelectorAll('.delete-ref').forEach(btn => {
      btn.addEventListener('click', () => {
        referenceManager.deleteReference(btn.dataset.id);
        this.renderReferences();
      });
    });
  }

  /**
   * Add image
   */
  addImage() {
    document.getElementById('imageFileInput').click();
  }

  /**
   * Handle image upload
   */
  async handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      if (this.editor) {
        this.editor.insertImageFromFile(file);
      }
      this.renderImages();
      this.showToast('success', 'Image Added', 'Image added to document.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to add image: ' + error.message);
    }
    
    e.target.value = '';
  }

  /**
   * Render images list
   */
  renderImages() {
    const list = document.getElementById('imagesList');
    if (!list) return;
    
    const project = state.get('currentProject');
    const images = project?.images || [];
    
    if (images.length === 0) {
      list.innerHTML = '<div class="empty-state__text">No images added yet.</div>';
      return;
    }
    
    list.innerHTML = images.map(img => `
      <div class="file-item" data-img-id="${img.id}">
        <div class="file-item__icon">
          <img src="${img.data}" style="width: 32px; height: 32px; object-fit: cover; border-radius: 4px;">
        </div>
        <div class="file-item__info">
          <div class="file-item__name">${this.escapeHtml(img.name)}</div>
        </div>
      </div>
    `).join('');
  }

  /**
   * Save settings
   */
  async saveSettings() {
    const settings = {
      institution: document.getElementById('settingsInstitution').value,
      author: document.getElementById('settingsAuthor').value,
      autoSave: document.getElementById('settingsAutoSave').checked,
      spellCheck: document.getElementById('settingsSpellCheck').checked
    };
    
    try {
      for (const [key, value] of Object.entries(settings)) {
        await state.saveSetting(key, value);
      }
      
      this.applySettings();
      this.closeModal('modalSettings');
      this.showToast('success', 'Saved', 'Settings saved successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to save settings: ' + error.message);
    }
  }

  /**
   * Apply settings to UI
   */
  applySettings() {
    const settings = state.get('settings');
    
    // Auto-save
    if (settings.autoSave !== false) {
      state.startAutoSave();
    } else {
      state.stopAutoSave();
    }
    
    // Spell check
    const editor = document.getElementById('editorContent');
    if (editor) {
      editor.spellcheck = settings.spellCheck !== false;
    }
    
    // Populate settings form
    if (document.getElementById('settingsInstitution')) {
      document.getElementById('settingsInstitution').value = settings.institution || '';
      document.getElementById('settingsAuthor').value = settings.author || '';
      document.getElementById('settingsAutoSave').checked = settings.autoSave !== false;
      document.getElementById('settingsSpellCheck').checked = settings.spellCheck !== false;
    }
  }

  /**
   * Export all data
   */
  async exportAllData() {
    try {
      const projects = await projectManager.getAllProjects();
      const data = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        projects
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tvet-authoring-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      this.showToast('success', 'Exported', 'All data exported successfully.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to export data: ' + error.message);
    }
  }

  /**
   * Clear all data
   */
  async clearAllData() {
    if (!confirm('Are you sure you want to delete ALL projects and settings? This cannot be undone.')) {
      return;
    }
    
    if (!confirm('This will permanently delete everything. Are you absolutely sure?')) {
      return;
    }
    
    try {
      await db.clearAllData();
      state.reset();
      this.showWelcomeScreen();
      this.closeModal('modalSettings');
      this.showToast('success', 'Cleared', 'All data has been cleared.');
    } catch (error) {
      this.showToast('error', 'Error', 'Failed to clear data: ' + error.message);
    }
  }

  /**
   * Update UI after state changes
   */
  updateUI() {
    const project = state.get('currentProject');
    
    // Update header title
    const projectTitle = document.getElementById('projectTitle');
    if (projectTitle) {
      projectTitle.textContent = project?.metadata?.title ? `— ${project.metadata.title}` : '';
    }
    
    // Update completion progress
    this.updateCompletionProgress();
    
    // Render references and images
    this.renderReferences();
    this.renderImages();
    
    // Update undo/redo buttons
    const btnUndo = document.getElementById('btnUndo');
    const btnRedo = document.getElementById('btnRedo');
    if (btnUndo) btnUndo.disabled = !state.canUndo();
    if (btnRedo) btnRedo.disabled = !state.canRedo();
  }

  /**
   * Update save status indicator
   */
  updateSaveStatus(isDirty) {
    const status = document.getElementById('saveStatus');
    if (!status) return;
    
    const dot = status.querySelector('.status-indicator__dot');
    const text = status.querySelector('.status-indicator__text');
    
    if (isDirty) {
      dot.style.background = 'var(--color-warning)';
      text.textContent = 'Unsaved changes';
    } else {
      dot.style.background = 'var(--color-success)';
      text.textContent = 'Saved';
    }
  }

  /**
   * Update completion progress
   */
  updateCompletionProgress() {
    const completion = projectManager.calculateCompletion();
    
    const progressBar = document.getElementById('completionProgress');
    const progressText = document.getElementById('completionText');
    
    if (progressBar) progressBar.style.width = `${completion}%`;
    if (progressText) progressText.textContent = `${completion}% complete`;
  }

  /**
   * Open a modal
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'flex';
    }
  }

  /**
   * Close a modal
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'none';
    }
  }

  /**
   * Show loading overlay
   */
  showLoading(text = 'Loading...') {
    const overlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    if (overlay) overlay.style.display = 'flex';
    if (loadingText) loadingText.textContent = text;
  }

  /**
   * Hide loading overlay
   */
  hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
  }

  /**
   * Show toast notification
   */
  showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <div class="toast__icon">${this.getToastIcon(type)}</div>
      <div class="toast__content">
        <div class="toast__title">${this.escapeHtml(title)}</div>
        <div class="toast__message">${this.escapeHtml(message)}</div>
      </div>
      <button class="toast__close">×</button>
    `;
    
    container.appendChild(toast);
    
    // Close button
    toast.querySelector('.toast__close').addEventListener('click', () => {
      toast.remove();
    });
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      toast.classList.add('toast--hiding');
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  /**
   * Get toast icon
   */
  getToastIcon(type) {
    const icons = {
      success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };
    return icons[type] || icons.info;
  }

  /**
   * Format date
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  }

  /**
   * Escape HTML
   */
  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ============================================================================
// INITIALIZE APPLICATION
// ============================================================================

const app = new App();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}

// Export for debugging
window.TVETApp = app;
window.TVETState = state;

export default app;
