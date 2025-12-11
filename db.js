/**
 * TVET Learning Resource Authoring System
 * Database Module (IndexedDB with Dexie.js)
 * 
 * Handles all persistent storage operations for projects, templates, and settings.
 * Uses IndexedDB via Dexie.js for robust offline-first storage.
 * 
 * @version 1.0.0
 * @license MIT
 */

// ============================================================================
// DEXIE.JS BUNDLED (v3.2.4) - Minimal inline version for offline reliability
// ============================================================================

// Note: In production, you would import Dexie from CDN or npm package
// For offline reliability, we include a minimal implementation
// Full Dexie can be loaded from: https://unpkg.com/dexie@3.2.4/dist/dexie.min.js

const DB_NAME = 'TVETAuthoringDB';
const DB_VERSION = 1;

// ============================================================================
// DATABASE SCHEMA
// ============================================================================

/**
 * Database schema definition
 * 
 * Tables:
 * - projects: Main project documents (CBLM books)
 * - templates: Reusable section templates
 * - settings: Application preferences
 * - autosave: Auto-save snapshots
 */
const SCHEMA = {
  projects: '++id, metadata.title, metadata.programType, metadata.specialization, metadata.dateModified, metadata.dateCreated',
  templates: '++id, name, type, category, dateModified',
  settings: 'key',
  autosave: '++id, projectId, timestamp'
};

// ============================================================================
// DATABASE CLASS
// ============================================================================

class TVETDatabase {
  constructor() {
    this.db = null;
    this.isReady = false;
    this.initPromise = null;
  }

  /**
   * Initialize the database connection
   * @returns {Promise<IDBDatabase>}
   */
  async init() {
    if (this.isReady) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.error('Database error:', event.target.error);
        reject(new Error('Failed to open database: ' + event.target.error));
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        this.isReady = true;
        console.log('Database opened successfully');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create projects store
        if (!db.objectStoreNames.contains('projects')) {
          const projectStore = db.createObjectStore('projects', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          projectStore.createIndex('title', 'metadata.title', { unique: false });
          projectStore.createIndex('programType', 'metadata.programType', { unique: false });
          projectStore.createIndex('specialization', 'metadata.specialization', { unique: false });
          projectStore.createIndex('dateModified', 'metadata.dateModified', { unique: false });
          projectStore.createIndex('dateCreated', 'metadata.dateCreated', { unique: false });
        }

        // Create templates store
        if (!db.objectStoreNames.contains('templates')) {
          const templateStore = db.createObjectStore('templates', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          templateStore.createIndex('name', 'name', { unique: false });
          templateStore.createIndex('type', 'type', { unique: false });
          templateStore.createIndex('category', 'category', { unique: false });
          templateStore.createIndex('dateModified', 'dateModified', { unique: false });
        }

        // Create settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }

        // Create autosave store
        if (!db.objectStoreNames.contains('autosave')) {
          const autosaveStore = db.createObjectStore('autosave', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          autosaveStore.createIndex('projectId', 'projectId', { unique: false });
          autosaveStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        console.log('Database schema created/upgraded');
      };
    });

    return this.initPromise;
  }

  /**
   * Ensure database is ready before operations
   */
  async ensureReady() {
    if (!this.isReady) {
      await this.init();
    }
    return this.db;
  }

  // ==========================================================================
  // PROJECT OPERATIONS
  // ==========================================================================

  /**
   * Create a new project
   * @param {Object} projectData - The project data
   * @returns {Promise<number>} - The new project ID
   */
  async createProject(projectData) {
    await this.ensureReady();
    
    const now = new Date().toISOString();
    const project = {
      ...projectData,
      metadata: {
        ...projectData.metadata,
        dateCreated: now,
        dateModified: now
      }
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['projects'], 'readwrite');
      const store = transaction.objectStore('projects');
      const request = store.add(project);

      request.onsuccess = () => {
        console.log('Project created with ID:', request.result);
        resolve(request.result);
      };

      request.onerror = () => {
        reject(new Error('Failed to create project: ' + request.error));
      };
    });
  }

  /**
   * Get a project by ID
   * @param {number} id - The project ID
   * @returns {Promise<Object|null>}
   */
  async getProject(id) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['projects'], 'readonly');
      const store = transaction.objectStore('projects');
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result || null);
      };

      request.onerror = () => {
        reject(new Error('Failed to get project: ' + request.error));
      };
    });
  }

  /**
   * Update an existing project
   * @param {number} id - The project ID
   * @param {Object} projectData - The updated project data
   * @returns {Promise<void>}
   */
  async updateProject(id, projectData) {
    await this.ensureReady();

    const project = {
      ...projectData,
      id,
      metadata: {
        ...projectData.metadata,
        dateModified: new Date().toISOString()
      }
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['projects'], 'readwrite');
      const store = transaction.objectStore('projects');
      const request = store.put(project);

      request.onsuccess = () => {
        console.log('Project updated:', id);
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Failed to update project: ' + request.error));
      };
    });
  }

  /**
   * Delete a project
   * @param {number} id - The project ID
   * @returns {Promise<void>}
   */
  async deleteProject(id) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['projects', 'autosave'], 'readwrite');
      
      // Delete the project
      const projectStore = transaction.objectStore('projects');
      projectStore.delete(id);

      // Delete associated autosaves
      const autosaveStore = transaction.objectStore('autosave');
      const autosaveIndex = autosaveStore.index('projectId');
      const autosaveRequest = autosaveIndex.openCursor(IDBKeyRange.only(id));

      autosaveRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };

      transaction.oncomplete = () => {
        console.log('Project deleted:', id);
        resolve();
      };

      transaction.onerror = () => {
        reject(new Error('Failed to delete project: ' + transaction.error));
      };
    });
  }

  /**
   * Get all projects
   * @param {Object} options - Query options
   * @returns {Promise<Array>}
   */
  async getAllProjects(options = {}) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['projects'], 'readonly');
      const store = transaction.objectStore('projects');
      const request = store.getAll();

      request.onsuccess = () => {
        let projects = request.result || [];

        // Sort by date modified (newest first) by default
        projects.sort((a, b) => {
          const dateA = new Date(a.metadata?.dateModified || 0);
          const dateB = new Date(b.metadata?.dateModified || 0);
          return dateB - dateA;
        });

        // Filter by program type if specified
        if (options.programType) {
          projects = projects.filter(p => p.metadata?.programType === options.programType);
        }

        // Filter by specialization if specified
        if (options.specialization) {
          projects = projects.filter(p => p.metadata?.specialization === options.specialization);
        }

        // Limit results if specified
        if (options.limit) {
          projects = projects.slice(0, options.limit);
        }

        resolve(projects);
      };

      request.onerror = () => {
        reject(new Error('Failed to get projects: ' + request.error));
      };
    });
  }

  /**
   * Search projects by title
   * @param {string} query - Search query
   * @returns {Promise<Array>}
   */
  async searchProjects(query) {
    const projects = await this.getAllProjects();
    const searchLower = query.toLowerCase();
    
    return projects.filter(project => {
      const title = (project.metadata?.title || '').toLowerCase();
      const qualification = (project.metadata?.tesdaQualification || '').toLowerCase();
      return title.includes(searchLower) || qualification.includes(searchLower);
    });
  }

  // ==========================================================================
  // AUTOSAVE OPERATIONS
  // ==========================================================================

  /**
   * Save an autosave snapshot
   * @param {number} projectId - The project ID
   * @param {Object} data - The project data to save
   * @returns {Promise<number>}
   */
  async saveAutosave(projectId, data) {
    await this.ensureReady();

    const autosave = {
      projectId,
      timestamp: new Date().toISOString(),
      data
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['autosave'], 'readwrite');
      const store = transaction.objectStore('autosave');
      
      // First, clean up old autosaves (keep only last 5)
      const index = store.index('projectId');
      const request = index.openCursor(IDBKeyRange.only(projectId), 'prev');
      let count = 0;
      const toDelete = [];

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          count++;
          if (count > 4) { // Keep only 5, so delete anything beyond 4 (we're adding 1)
            toDelete.push(cursor.primaryKey);
          }
          cursor.continue();
        } else {
          // Delete old autosaves
          toDelete.forEach(key => store.delete(key));
          
          // Add new autosave
          const addRequest = store.add(autosave);
          addRequest.onsuccess = () => resolve(addRequest.result);
          addRequest.onerror = () => reject(new Error('Failed to save autosave'));
        }
      };

      request.onerror = () => {
        reject(new Error('Failed to save autosave: ' + request.error));
      };
    });
  }

  /**
   * Get the latest autosave for a project
   * @param {number} projectId - The project ID
   * @returns {Promise<Object|null>}
   */
  async getLatestAutosave(projectId) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['autosave'], 'readonly');
      const store = transaction.objectStore('autosave');
      const index = store.index('projectId');
      const request = index.openCursor(IDBKeyRange.only(projectId), 'prev');

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        resolve(cursor ? cursor.value : null);
      };

      request.onerror = () => {
        reject(new Error('Failed to get autosave: ' + request.error));
      };
    });
  }

  /**
   * Clear all autosaves for a project
   * @param {number} projectId - The project ID
   * @returns {Promise<void>}
   */
  async clearAutosaves(projectId) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['autosave'], 'readwrite');
      const store = transaction.objectStore('autosave');
      const index = store.index('projectId');
      const request = index.openCursor(IDBKeyRange.only(projectId));

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(new Error('Failed to clear autosaves'));
    });
  }

  // ==========================================================================
  // TEMPLATE OPERATIONS
  // ==========================================================================

  /**
   * Save a template
   * @param {Object} templateData - The template data
   * @returns {Promise<number>}
   */
  async saveTemplate(templateData) {
    await this.ensureReady();

    const template = {
      ...templateData,
      dateModified: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['templates'], 'readwrite');
      const store = transaction.objectStore('templates');
      
      let request;
      if (template.id) {
        request = store.put(template);
      } else {
        template.dateCreated = template.dateModified;
        request = store.add(template);
      }

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Failed to save template'));
    });
  }

  /**
   * Get all templates
   * @param {Object} options - Query options
   * @returns {Promise<Array>}
   */
  async getAllTemplates(options = {}) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['templates'], 'readonly');
      const store = transaction.objectStore('templates');
      const request = store.getAll();

      request.onsuccess = () => {
        let templates = request.result || [];

        if (options.type) {
          templates = templates.filter(t => t.type === options.type);
        }

        if (options.category) {
          templates = templates.filter(t => t.category === options.category);
        }

        templates.sort((a, b) => new Date(b.dateModified) - new Date(a.dateModified));

        resolve(templates);
      };

      request.onerror = () => reject(new Error('Failed to get templates'));
    });
  }

  /**
   * Delete a template
   * @param {number} id - The template ID
   * @returns {Promise<void>}
   */
  async deleteTemplate(id) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['templates'], 'readwrite');
      const store = transaction.objectStore('templates');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to delete template'));
    });
  }

  // ==========================================================================
  // SETTINGS OPERATIONS
  // ==========================================================================

  /**
   * Get a setting value
   * @param {string} key - The setting key
   * @param {*} defaultValue - Default value if not found
   * @returns {Promise<*>}
   */
  async getSetting(key, defaultValue = null) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['settings'], 'readonly');
      const store = transaction.objectStore('settings');
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result?.value ?? defaultValue);
      };

      request.onerror = () => {
        reject(new Error('Failed to get setting: ' + request.error));
      };
    });
  }

  /**
   * Set a setting value
   * @param {string} key - The setting key
   * @param {*} value - The value to store
   * @returns {Promise<void>}
   */
  async setSetting(key, value) {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['settings'], 'readwrite');
      const store = transaction.objectStore('settings');
      const request = store.put({ key, value });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to set setting'));
    });
  }

  /**
   * Get all settings
   * @returns {Promise<Object>}
   */
  async getAllSettings() {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['settings'], 'readonly');
      const store = transaction.objectStore('settings');
      const request = store.getAll();

      request.onsuccess = () => {
        const settings = {};
        (request.result || []).forEach(item => {
          settings[item.key] = item.value;
        });
        resolve(settings);
      };

      request.onerror = () => reject(new Error('Failed to get settings'));
    });
  }

  // ==========================================================================
  // UTILITY OPERATIONS
  // ==========================================================================

  /**
   * Get database storage usage estimate
   * @returns {Promise<Object>}
   */
  async getStorageEstimate() {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage || 0,
        quota: estimate.quota || 0,
        usagePercent: estimate.quota ? ((estimate.usage / estimate.quota) * 100).toFixed(2) : 0
      };
    }
    return { usage: 0, quota: 0, usagePercent: 0 };
  }

  /**
   * Export project to JSON file
   * @param {number} projectId - The project ID
   * @returns {Promise<Blob>}
   */
  async exportProjectToJSON(projectId) {
    const project = await this.getProject(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    const exportData = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      type: 'tvet-cblm-project',
      project
    };

    return new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
  }

  /**
   * Import project from JSON file
   * @param {File|Blob} file - The JSON file
   * @returns {Promise<number>} - The new project ID
   */
  async importProjectFromJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target.result);

          // Validate import format
          if (data.type !== 'tvet-cblm-project') {
            throw new Error('Invalid project file format');
          }

          const project = data.project;
          
          // Remove the old ID to create a new project
          delete project.id;
          
          // Update metadata
          project.metadata = {
            ...project.metadata,
            title: project.metadata.title + ' (Imported)',
            dateCreated: new Date().toISOString(),
            dateModified: new Date().toISOString()
          };

          const newId = await this.createProject(project);
          resolve(newId);
        } catch (error) {
          reject(new Error('Failed to import project: ' + error.message));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }

  /**
   * Clear all data (use with caution!)
   * @returns {Promise<void>}
   */
  async clearAllData() {
    await this.ensureReady();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(
        ['projects', 'templates', 'settings', 'autosave'], 
        'readwrite'
      );

      transaction.objectStore('projects').clear();
      transaction.objectStore('templates').clear();
      transaction.objectStore('settings').clear();
      transaction.objectStore('autosave').clear();

      transaction.oncomplete = () => {
        console.log('All data cleared');
        resolve();
      };

      transaction.onerror = () => {
        reject(new Error('Failed to clear data'));
      };
    });
  }

  /**
   * Close the database connection
   */
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.isReady = false;
      this.initPromise = null;
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const db = new TVETDatabase();

// ============================================================================
// EXPORTS
// ============================================================================

export { db, TVETDatabase, DB_NAME, DB_VERSION };
export default db;
