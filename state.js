/**
 * TVET Learning Resource Authoring System
 * State Management Module
 * 
 * Centralized state management with pub/sub pattern for reactive updates.
 * Handles application state, auto-save, and undo/redo functionality.
 * 
 * @version 1.0.0
 * @license MIT
 */

import db from './db.js';

// ============================================================================
// DEFAULT STATE
// ============================================================================

/**
 * Default application state structure
 */
const DEFAULT_STATE = {
  // Current project
  currentProject: null,
  currentProjectId: null,
  
  // UI state
  ui: {
    sidebarOpen: true,
    propertiesPanelOpen: true,
    activeTab: 'properties', // 'properties' | 'ai-assistant' | 'references'
    selectedNodeId: null,
    expandedNodes: new Set(),
    isLoading: false,
    loadingMessage: '',
    modalOpen: null,
    searchQuery: ''
  },
  
  // Editor state
  editor: {
    isDirty: false,
    lastSaved: null,
    autoSaveEnabled: true,
    autoSaveInterval: 30000, // 30 seconds
    wordCount: 0,
    charCount: 0
  },
  
  // Recent projects cache
  recentProjects: [],
  
  // Settings
  settings: {
    institutionName: '',
    institutionLogo: null,
    authorName: '',
    defaultProgramType: 'BTLEd',
    theme: 'light',
    fontSize: 'medium',
    spellCheck: true
  }
};

// ============================================================================
// STATE MANAGER CLASS
// ============================================================================

class StateManager {
  constructor() {
    this.state = this.deepClone(DEFAULT_STATE);
    this.listeners = new Map();
    this.history = [];
    this.historyIndex = -1;
    this.maxHistorySize = 50;
    this.autoSaveTimer = null;
    this.saveInProgress = false;
  }

  // ==========================================================================
  // CORE STATE OPERATIONS
  // ==========================================================================

  /**
   * Get current state or a specific path
   * @param {string} [path] - Dot-notation path to state property
   * @returns {*}
   */
  get(path = null) {
    if (!path) return this.state;
    
    return path.split('.').reduce((obj, key) => {
      return obj && obj[key] !== undefined ? obj[key] : undefined;
    }, this.state);
  }

  /**
   * Set state at a specific path
   * @param {string} path - Dot-notation path to state property
   * @param {*} value - Value to set
   * @param {Object} options - Options
   */
  set(path, value, options = {}) {
    const { silent = false, addToHistory = false } = options;
    
    // Save to history if needed
    if (addToHistory && !silent) {
      this.pushHistory();
    }

    // Navigate to the parent and set the value
    const keys = path.split('.');
    const lastKey = keys.pop();
    let current = this.state;
    
    for (const key of keys) {
      if (current[key] === undefined) {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[lastKey] = value;

    // Notify listeners
    if (!silent) {
      this.notify(path, value);
    }
  }

  /**
   * Update multiple state properties at once
   * @param {Object} updates - Object with paths as keys and values
   * @param {Object} options - Options
   */
  update(updates, options = {}) {
    const { silent = false, addToHistory = false } = options;

    if (addToHistory && !silent) {
      this.pushHistory();
    }

    for (const [path, value] of Object.entries(updates)) {
      this.set(path, value, { silent: true });
    }

    if (!silent) {
      this.notify('*', this.state);
    }
  }

  /**
   * Reset state to defaults
   */
  reset() {
    this.state = this.deepClone(DEFAULT_STATE);
    this.history = [];
    this.historyIndex = -1;
    this.notify('*', this.state);
  }

  // ==========================================================================
  // SUBSCRIPTION SYSTEM
  // ==========================================================================

  /**
   * Subscribe to state changes
   * @param {string} path - Path to watch (use '*' for all changes)
   * @param {Function} callback - Callback function
   * @returns {Function} Unsubscribe function
   */
  subscribe(path, callback) {
    if (!this.listeners.has(path)) {
      this.listeners.set(path, new Set());
    }
    this.listeners.get(path).add(callback);

    // Return unsubscribe function
    return () => {
      const pathListeners = this.listeners.get(path);
      if (pathListeners) {
        pathListeners.delete(callback);
        if (pathListeners.size === 0) {
          this.listeners.delete(path);
        }
      }
    };
  }

  /**
   * Notify listeners of state change
   * @param {string} changedPath - Path that changed
   * @param {*} value - New value
   */
  notify(changedPath, value) {
    // Notify specific path listeners
    const pathListeners = this.listeners.get(changedPath);
    if (pathListeners) {
      pathListeners.forEach(callback => {
        try {
          callback(value, changedPath);
        } catch (error) {
          console.error('State listener error:', error);
        }
      });
    }

    // Notify wildcard listeners
    const wildcardListeners = this.listeners.get('*');
    if (wildcardListeners) {
      wildcardListeners.forEach(callback => {
        try {
          callback(this.state, changedPath);
        } catch (error) {
          console.error('State listener error:', error);
        }
      });
    }

    // Notify parent path listeners
    const pathParts = changedPath.split('.');
    while (pathParts.length > 1) {
      pathParts.pop();
      const parentPath = pathParts.join('.');
      const parentListeners = this.listeners.get(parentPath);
      if (parentListeners) {
        parentListeners.forEach(callback => {
          try {
            callback(this.get(parentPath), parentPath);
          } catch (error) {
            console.error('State listener error:', error);
          }
        });
      }
    }
  }

  // ==========================================================================
  // HISTORY / UNDO-REDO
  // ==========================================================================

  /**
   * Push current state to history
   */
  pushHistory() {
    // Remove any future history if we're in the middle
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    // Add current state to history
    this.history.push(this.deepClone(this.state.currentProject));
    this.historyIndex = this.history.length - 1;

    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  /**
   * Undo to previous state
   * @returns {boolean} Whether undo was successful
   */
  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.state.currentProject = this.deepClone(this.history[this.historyIndex]);
      this.notify('currentProject', this.state.currentProject);
      this.markDirty();
      return true;
    }
    return false;
  }

  /**
   * Redo to next state
   * @returns {boolean} Whether redo was successful
   */
  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.state.currentProject = this.deepClone(this.history[this.historyIndex]);
      this.notify('currentProject', this.state.currentProject);
      this.markDirty();
      return true;
    }
    return false;
  }

  /**
   * Check if undo is available
   * @returns {boolean}
   */
  canUndo() {
    return this.historyIndex > 0;
  }

  /**
   * Check if redo is available
   * @returns {boolean}
   */
  canRedo() {
    return this.historyIndex < this.history.length - 1;
  }

  /**
   * Clear history
   */
  clearHistory() {
    this.history = [];
    this.historyIndex = -1;
    if (this.state.currentProject) {
      this.pushHistory();
    }
  }

  // ==========================================================================
  // PROJECT OPERATIONS
  // ==========================================================================

  /**
   * Load a project by ID
   * @param {number} projectId - The project ID
   * @returns {Promise<Object>}
   */
  async loadProject(projectId) {
    this.set('ui.isLoading', true);
    this.set('ui.loadingMessage', 'Loading project...');

    try {
      const project = await db.getProject(projectId);
      if (!project) {
        throw new Error('Project not found');
      }

      this.state.currentProject = project;
      this.state.currentProjectId = projectId;
      this.clearHistory();
      
      // Reset UI state for new project
      this.set('ui.selectedNodeId', null);
      this.set('ui.expandedNodes', new Set(['root']));
      this.set('editor.isDirty', false);
      this.set('editor.lastSaved', new Date().toISOString());

      this.notify('currentProject', project);
      this.notify('currentProjectId', projectId);

      // Start auto-save
      this.startAutoSave();

      return project;
    } catch (error) {
      console.error('Failed to load project:', error);
      throw error;
    } finally {
      this.set('ui.isLoading', false);
      this.set('ui.loadingMessage', '');
    }
  }

  /**
   * Save current project to database
   * @returns {Promise<void>}
   */
  async saveProject() {
    if (!this.state.currentProject || !this.state.currentProjectId) {
      throw new Error('No project loaded');
    }

    if (this.saveInProgress) {
      console.log('Save already in progress, skipping...');
      return;
    }

    this.saveInProgress = true;

    try {
      await db.updateProject(this.state.currentProjectId, this.state.currentProject);
      this.set('editor.isDirty', false);
      this.set('editor.lastSaved', new Date().toISOString());
      console.log('Project saved successfully');
    } catch (error) {
      console.error('Failed to save project:', error);
      throw error;
    } finally {
      this.saveInProgress = false;
    }
  }

  /**
   * Create a new project
   * @param {Object} projectData - The project data
   * @returns {Promise<number>}
   */
  async createProject(projectData) {
    this.set('ui.isLoading', true);
    this.set('ui.loadingMessage', 'Creating project...');

    try {
      const projectId = await db.createProject(projectData);
      await this.loadProject(projectId);
      return projectId;
    } finally {
      this.set('ui.isLoading', false);
      this.set('ui.loadingMessage', '');
    }
  }

  /**
   * Close current project
   */
  async closeProject() {
    // Save if dirty
    if (this.state.editor.isDirty && this.state.currentProjectId) {
      await this.saveProject();
    }

    // Stop auto-save
    this.stopAutoSave();

    // Reset project state
    this.state.currentProject = null;
    this.state.currentProjectId = null;
    this.clearHistory();
    
    this.set('ui.selectedNodeId', null);
    this.set('editor.isDirty', false);

    this.notify('currentProject', null);
    this.notify('currentProjectId', null);
  }

  /**
   * Mark project as dirty (has unsaved changes)
   */
  markDirty() {
    if (!this.state.editor.isDirty) {
      this.set('editor.isDirty', true);
    }
  }

  // ==========================================================================
  // AUTO-SAVE
  // ==========================================================================

  /**
   * Start auto-save timer
   */
  startAutoSave() {
    this.stopAutoSave();

    if (!this.state.editor.autoSaveEnabled) return;

    this.autoSaveTimer = setInterval(async () => {
      if (this.state.editor.isDirty && this.state.currentProjectId) {
        try {
          await this.saveProject();
          console.log('Auto-saved at', new Date().toLocaleTimeString());
        } catch (error) {
          console.error('Auto-save failed:', error);
        }
      }
    }, this.state.editor.autoSaveInterval);
  }

  /**
   * Stop auto-save timer
   */
  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  /**
   * Toggle auto-save
   * @param {boolean} enabled
   */
  setAutoSave(enabled) {
    this.set('editor.autoSaveEnabled', enabled);
    if (enabled) {
      this.startAutoSave();
    } else {
      this.stopAutoSave();
    }
  }

  // ==========================================================================
  // UI STATE HELPERS
  // ==========================================================================

  /**
   * Toggle sidebar visibility
   */
  toggleSidebar() {
    this.set('ui.sidebarOpen', !this.state.ui.sidebarOpen);
  }

  /**
   * Toggle properties panel visibility
   */
  togglePropertiesPanel() {
    this.set('ui.propertiesPanelOpen', !this.state.ui.propertiesPanelOpen);
  }

  /**
   * Set active properties tab
   * @param {string} tab
   */
  setActiveTab(tab) {
    this.set('ui.activeTab', tab);
  }

  /**
   * Select a node in the document tree
   * @param {string} nodeId
   */
  selectNode(nodeId) {
    this.set('ui.selectedNodeId', nodeId);
  }

  /**
   * Toggle node expansion
   * @param {string} nodeId
   */
  toggleNodeExpanded(nodeId) {
    const expanded = new Set(this.state.ui.expandedNodes);
    if (expanded.has(nodeId)) {
      expanded.delete(nodeId);
    } else {
      expanded.add(nodeId);
    }
    this.set('ui.expandedNodes', expanded);
  }

  /**
   * Expand node
   * @param {string} nodeId
   */
  expandNode(nodeId) {
    const expanded = new Set(this.state.ui.expandedNodes);
    expanded.add(nodeId);
    this.set('ui.expandedNodes', expanded);
  }

  /**
   * Show loading overlay
   * @param {string} message
   */
  showLoading(message = 'Loading...') {
    this.set('ui.isLoading', true);
    this.set('ui.loadingMessage', message);
  }

  /**
   * Hide loading overlay
   */
  hideLoading() {
    this.set('ui.isLoading', false);
    this.set('ui.loadingMessage', '');
  }

  /**
   * Open a modal
   * @param {string} modalId
   */
  openModal(modalId) {
    this.set('ui.modalOpen', modalId);
  }

  /**
   * Close modal
   */
  closeModal() {
    this.set('ui.modalOpen', null);
  }

  // ==========================================================================
  // SETTINGS
  // ==========================================================================

  /**
   * Load settings from database
   */
  async loadSettings() {
    try {
      const settings = await db.getAllSettings();
      this.state.settings = { ...DEFAULT_STATE.settings, ...settings };
      this.notify('settings', this.state.settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  /**
   * Save a setting
   * @param {string} key
   * @param {*} value
   */
  async saveSetting(key, value) {
    try {
      await db.setSetting(key, value);
      this.set(`settings.${key}`, value);
    } catch (error) {
      console.error('Failed to save setting:', error);
      throw error;
    }
  }

  /**
   * Load recent projects
   */
  async loadRecentProjects() {
    try {
      const projects = await db.getAllProjects({ limit: 10 });
      this.set('recentProjects', projects);
    } catch (error) {
      console.error('Failed to load recent projects:', error);
    }
  }

  // ==========================================================================
  // DOCUMENT STRUCTURE HELPERS
  // ==========================================================================

  /**
   * Get a node from the document structure by ID
   * @param {string} nodeId
   * @returns {Object|null}
   */
  getNode(nodeId) {
    if (!this.state.currentProject?.structure) return null;
    return this.findNodeById(this.state.currentProject.structure, nodeId);
  }

  /**
   * Find a node by ID recursively
   * @param {Object} node
   * @param {string} targetId
   * @returns {Object|null}
   */
  findNodeById(node, targetId) {
    if (node.id === targetId) return node;
    
    if (node.children) {
      for (const child of node.children) {
        const found = this.findNodeById(child, targetId);
        if (found) return found;
      }
    }
    
    return null;
  }

  /**
   * Update a node's content
   * @param {string} nodeId
   * @param {Object} updates
   */
  updateNodeContent(nodeId, updates) {
    const node = this.getNode(nodeId);
    if (node) {
      this.pushHistory();
      Object.assign(node, updates);
      this.notify('currentProject', this.state.currentProject);
      this.markDirty();
    }
  }

  /**
   * Get the selected node
   * @returns {Object|null}
   */
  getSelectedNode() {
    const nodeId = this.state.ui.selectedNodeId;
    return nodeId ? this.getNode(nodeId) : null;
  }

  // ==========================================================================
  // UTILITY METHODS
  // ==========================================================================

  /**
   * Deep clone an object
   * @param {*} obj
   * @returns {*}
   */
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (obj instanceof Set) {
      return new Set([...obj]);
    }

    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.deepClone(item));
    }

    const cloned = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        cloned[key] = this.deepClone(obj[key]);
      }
    }
    return cloned;
  }

  /**
   * Generate unique ID
   * @returns {string}
   */
  generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const state = new StateManager();

// ============================================================================
// INITIALIZE ON LOAD
// ============================================================================

// Handle before unload to save unsaved changes
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', async (e) => {
    if (state.get('editor.isDirty')) {
      e.preventDefault();
      e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      
      // Try to save
      try {
        await state.saveProject();
      } catch (error) {
        console.error('Failed to save on unload:', error);
      }
    }
  });
}

// ============================================================================
// EXPORTS
// ============================================================================

export { state, StateManager, DEFAULT_STATE };
export default state;
