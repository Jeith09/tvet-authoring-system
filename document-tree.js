/**
 * TVET Learning Resource Authoring System
 * Document Tree Module
 * 
 * Handles the document structure tree view navigation
 * with drag-and-drop reordering support.
 * 
 * @version 1.0.0
 * @license MIT
 */

import state from './state.js';

// ============================================================================
// ICONS
// ============================================================================

const ICONS = {
  chevronRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
  folder: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
  file: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`,
  book: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
  fileText: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
  checkSquare: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
  clipboard: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>`,
  tool: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
  briefcase: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`,
  award: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>`,
  bookOpen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
  moreVertical: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>`,
  list: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`,
};

// ============================================================================
// SECTION TYPE CONFIG
// ============================================================================

const SECTION_TYPES = {
  'root': { icon: ICONS.book, color: 'unit', label: 'Project' },
  'preliminary': { icon: ICONS.list, color: 'preliminary', label: 'Preliminary Pages' },
  'unit': { icon: ICONS.folder, color: 'unit', label: 'Unit' },
  'information': { icon: ICONS.fileText, color: 'information', label: 'Information Sheet' },
  'self-check': { icon: ICONS.checkSquare, color: 'self-check', label: 'Self-Check' },
  'answer-key': { icon: ICONS.checkSquare, color: 'self-check', label: 'Answer Key' },
  'task': { icon: ICONS.clipboard, color: 'task', label: 'Task Sheet' },
  'operation': { icon: ICONS.tool, color: 'operation', label: 'Operation Sheet' },
  'job': { icon: ICONS.briefcase, color: 'job', label: 'Job Sheet' },
  'assessment': { icon: ICONS.award, color: 'assessment', label: 'Assessment' },
  'performance-criteria': { icon: ICONS.checkSquare, color: 'assessment', label: 'Performance Criteria' },
  'reference': { icon: ICONS.bookOpen, color: 'reference', label: 'References' },
  'section': { icon: ICONS.file, color: 'reference', label: 'Section' },
};

// ============================================================================
// DOCUMENT TREE CLASS
// ============================================================================

class DocumentTree {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.draggedItem = null;
    this.dropTarget = null;
    
    if (!this.container) {
      console.error('Document tree container not found:', containerId);
      return;
    }
    
    this.init();
  }

  /**
   * Initialize the tree
   */
  init() {
    // Subscribe to state changes
    state.subscribe('currentProject', () => this.render());
    state.subscribe('ui.selectedNodeId', () => this.updateSelection());
    state.subscribe('ui.expandedNodes', () => this.updateExpanded());
    
    // Initial render
    this.render();
  }

  /**
   * Render the tree
   */
  render() {
    const project = state.get('currentProject');
    
    if (!project || !project.structure) {
      this.container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">${ICONS.folder}</div>
          <div class="empty-state__title">No project loaded</div>
          <div class="empty-state__text">Create or open a project to begin</div>
        </div>
      `;
      return;
    }
    
    this.container.innerHTML = this.renderNode(project.structure, 0);
    this.attachEventListeners();
  }

  /**
   * Render a single node and its children
   * @param {Object} node - The node to render
   * @param {number} depth - Current depth level
   * @returns {string} HTML string
   */
  renderNode(node, depth) {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = state.get('ui.expandedNodes').has(node.id);
    const isSelected = state.get('ui.selectedNodeId') === node.id;
    const config = SECTION_TYPES[node.type] || SECTION_TYPES.section;
    
    const rowClasses = [
      'tree-item__row',
      isSelected ? 'tree-item__row--selected' : ''
    ].filter(Boolean).join(' ');
    
    const toggleClasses = [
      'tree-item__toggle',
      hasChildren ? (isExpanded ? 'tree-item__toggle--expanded' : '') : 'tree-item__toggle--placeholder'
    ].filter(Boolean).join(' ');
    
    const iconClasses = `tree-item__icon tree-item__icon--${config.color}`;
    
    let html = `
      <div class="tree-item" data-node-id="${node.id}" data-depth="${depth}">
        <div class="${rowClasses}" 
             draggable="${depth > 0 ? 'true' : 'false'}"
             style="padding-left: ${8 + (depth * 20)}px">
          <span class="${toggleClasses}" data-action="toggle">
            ${hasChildren ? ICONS.chevronRight : ''}
          </span>
          <span class="${iconClasses}">
            ${config.icon}
          </span>
          <span class="tree-item__label" title="${node.title || config.label}">
            ${this.escapeHtml(node.title || config.label)}
          </span>
          ${node.status ? `<span class="badge badge--${node.status}">${node.status}</span>` : ''}
          <button class="tree-item__menu" data-action="menu" title="More options">
            ${ICONS.moreVertical}
          </button>
        </div>
        ${hasChildren ? `
          <div class="tree-item__children" style="display: ${isExpanded ? 'block' : 'none'}">
            ${node.children.map(child => this.renderNode(child, depth + 1)).join('')}
          </div>
        ` : ''}
      </div>
    `;
    
    return html;
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Click events
    this.container.addEventListener('click', (e) => this.handleClick(e));
    
    // Double-click to edit
    this.container.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
    
    // Drag and drop
    this.container.addEventListener('dragstart', (e) => this.handleDragStart(e));
    this.container.addEventListener('dragover', (e) => this.handleDragOver(e));
    this.container.addEventListener('dragleave', (e) => this.handleDragLeave(e));
    this.container.addEventListener('drop', (e) => this.handleDrop(e));
    this.container.addEventListener('dragend', (e) => this.handleDragEnd(e));
    
    // Keyboard navigation
    this.container.addEventListener('keydown', (e) => this.handleKeydown(e));
  }

  /**
   * Handle click events
   * @param {Event} e
   */
  handleClick(e) {
    const row = e.target.closest('.tree-item__row');
    if (!row) return;
    
    const item = row.closest('.tree-item');
    const nodeId = item?.dataset.nodeId;
    if (!nodeId) return;
    
    const action = e.target.closest('[data-action]')?.dataset.action;
    
    switch (action) {
      case 'toggle':
        state.toggleNodeExpanded(nodeId);
        break;
      case 'menu':
        this.showContextMenu(e, nodeId);
        break;
      default:
        state.selectNode(nodeId);
        // Auto-expand when selecting a parent node
        const node = state.getNode(nodeId);
        if (node?.children?.length > 0) {
          state.expandNode(nodeId);
        }
        break;
    }
  }

  /**
   * Handle double-click to rename
   * @param {Event} e
   */
  handleDoubleClick(e) {
    const label = e.target.closest('.tree-item__label');
    if (!label) return;
    
    const item = label.closest('.tree-item');
    const nodeId = item?.dataset.nodeId;
    if (!nodeId) return;
    
    this.startInlineEdit(nodeId, label);
  }

  /**
   * Start inline editing of a node title
   * @param {string} nodeId
   * @param {Element} labelElement
   */
  startInlineEdit(nodeId, labelElement) {
    const node = state.getNode(nodeId);
    if (!node) return;
    
    const currentText = node.title || '';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;
    input.className = 'input input--sm';
    input.style.cssText = 'width: 100%; height: 24px; font-size: 13px;';
    
    const originalContent = labelElement.innerHTML;
    labelElement.innerHTML = '';
    labelElement.appendChild(input);
    input.focus();
    input.select();
    
    const finishEdit = (save) => {
      if (save && input.value.trim() !== currentText) {
        state.updateNodeContent(nodeId, { title: input.value.trim() });
      }
      labelElement.innerHTML = this.escapeHtml(save ? input.value.trim() : currentText) || 'Untitled';
    };
    
    input.addEventListener('blur', () => finishEdit(true));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      } else if (e.key === 'Escape') {
        finishEdit(false);
      }
    });
  }

  /**
   * Handle drag start
   * @param {DragEvent} e
   */
  handleDragStart(e) {
    const item = e.target.closest('.tree-item');
    if (!item) return;
    
    const nodeId = item.dataset.nodeId;
    const depth = parseInt(item.dataset.depth);
    
    // Don't allow dragging root
    if (depth === 0) {
      e.preventDefault();
      return;
    }
    
    this.draggedItem = nodeId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', nodeId);
    
    setTimeout(() => {
      item.querySelector('.tree-item__row').classList.add('tree-item__row--dragging');
    }, 0);
  }

  /**
   * Handle drag over
   * @param {DragEvent} e
   */
  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const row = e.target.closest('.tree-item__row');
    if (!row) return;
    
    const item = row.closest('.tree-item');
    const targetId = item?.dataset.nodeId;
    
    if (targetId && targetId !== this.draggedItem) {
      // Remove previous drop target indicator
      this.container.querySelectorAll('.tree-item__row--drop-target').forEach(el => {
        el.classList.remove('tree-item__row--drop-target');
      });
      
      row.classList.add('tree-item__row--drop-target');
      this.dropTarget = targetId;
    }
  }

  /**
   * Handle drag leave
   * @param {DragEvent} e
   */
  handleDragLeave(e) {
    const row = e.target.closest('.tree-item__row');
    if (row) {
      row.classList.remove('tree-item__row--drop-target');
    }
  }

  /**
   * Handle drop
   * @param {DragEvent} e
   */
  handleDrop(e) {
    e.preventDefault();
    
    if (this.draggedItem && this.dropTarget && this.draggedItem !== this.dropTarget) {
      this.moveNode(this.draggedItem, this.dropTarget);
    }
    
    this.handleDragEnd(e);
  }

  /**
   * Handle drag end
   * @param {DragEvent} e
   */
  handleDragEnd(e) {
    this.container.querySelectorAll('.tree-item__row--dragging, .tree-item__row--drop-target').forEach(el => {
      el.classList.remove('tree-item__row--dragging', 'tree-item__row--drop-target');
    });
    
    this.draggedItem = null;
    this.dropTarget = null;
  }

  /**
   * Move a node to a new parent
   * @param {string} sourceId
   * @param {string} targetId
   */
  moveNode(sourceId, targetId) {
    const project = state.get('currentProject');
    if (!project) return;
    
    // Deep clone structure
    const structure = JSON.parse(JSON.stringify(project.structure));
    
    // Find and remove source node
    const sourceNode = this.findAndRemoveNode(structure, sourceId);
    if (!sourceNode) return;
    
    // Find target and add source as child or sibling
    const targetNode = this.findNode(structure, targetId);
    if (!targetNode) return;
    
    // Add as child if target can have children, otherwise as sibling
    if (targetNode.children) {
      targetNode.children.push(sourceNode);
    } else {
      // Find parent and add as sibling
      const parent = this.findParentNode(structure, targetId);
      if (parent && parent.children) {
        const targetIndex = parent.children.findIndex(c => c.id === targetId);
        parent.children.splice(targetIndex + 1, 0, sourceNode);
      }
    }
    
    // Update state
    state.set('currentProject.structure', structure, { addToHistory: true });
    state.markDirty();
  }

  /**
   * Find and remove a node from the tree
   * @param {Object} node
   * @param {string} targetId
   * @returns {Object|null}
   */
  findAndRemoveNode(node, targetId) {
    if (!node.children) return null;
    
    for (let i = 0; i < node.children.length; i++) {
      if (node.children[i].id === targetId) {
        return node.children.splice(i, 1)[0];
      }
      const found = this.findAndRemoveNode(node.children[i], targetId);
      if (found) return found;
    }
    
    return null;
  }

  /**
   * Find a node by ID
   * @param {Object} node
   * @param {string} targetId
   * @returns {Object|null}
   */
  findNode(node, targetId) {
    if (node.id === targetId) return node;
    
    if (node.children) {
      for (const child of node.children) {
        const found = this.findNode(child, targetId);
        if (found) return found;
      }
    }
    
    return null;
  }

  /**
   * Find parent of a node
   * @param {Object} node
   * @param {string} targetId
   * @returns {Object|null}
   */
  findParentNode(node, targetId) {
    if (!node.children) return null;
    
    for (const child of node.children) {
      if (child.id === targetId) return node;
      const found = this.findParentNode(child, targetId);
      if (found) return found;
    }
    
    return null;
  }

  /**
   * Handle keyboard navigation
   * @param {KeyboardEvent} e
   */
  handleKeydown(e) {
    const selectedId = state.get('ui.selectedNodeId');
    if (!selectedId) return;
    
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        this.selectPrevious();
        break;
      case 'ArrowDown':
        e.preventDefault();
        this.selectNext();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        this.collapseOrSelectParent(selectedId);
        break;
      case 'ArrowRight':
        e.preventDefault();
        this.expandOrSelectFirstChild(selectedId);
        break;
      case 'Enter':
        e.preventDefault();
        // Start editing
        const label = this.container.querySelector(`[data-node-id="${selectedId}"] .tree-item__label`);
        if (label) this.startInlineEdit(selectedId, label);
        break;
      case 'Delete':
        e.preventDefault();
        this.deleteNode(selectedId);
        break;
    }
  }

  /**
   * Select previous visible node
   */
  selectPrevious() {
    const items = Array.from(this.container.querySelectorAll('.tree-item'));
    const visibleItems = items.filter(item => {
      const parent = item.parentElement.closest('.tree-item__children');
      return !parent || parent.style.display !== 'none';
    });
    
    const currentIndex = visibleItems.findIndex(item => 
      item.dataset.nodeId === state.get('ui.selectedNodeId')
    );
    
    if (currentIndex > 0) {
      state.selectNode(visibleItems[currentIndex - 1].dataset.nodeId);
    }
  }

  /**
   * Select next visible node
   */
  selectNext() {
    const items = Array.from(this.container.querySelectorAll('.tree-item'));
    const visibleItems = items.filter(item => {
      let parent = item.parentElement;
      while (parent && parent !== this.container) {
        if (parent.classList.contains('tree-item__children') && parent.style.display === 'none') {
          return false;
        }
        parent = parent.parentElement;
      }
      return true;
    });
    
    const currentIndex = visibleItems.findIndex(item => 
      item.dataset.nodeId === state.get('ui.selectedNodeId')
    );
    
    if (currentIndex < visibleItems.length - 1) {
      state.selectNode(visibleItems[currentIndex + 1].dataset.nodeId);
    }
  }

  /**
   * Collapse node or select parent
   * @param {string} nodeId
   */
  collapseOrSelectParent(nodeId) {
    const expanded = state.get('ui.expandedNodes');
    if (expanded.has(nodeId)) {
      state.toggleNodeExpanded(nodeId);
    } else {
      const project = state.get('currentProject');
      const parent = this.findParentNode(project.structure, nodeId);
      if (parent) {
        state.selectNode(parent.id);
      }
    }
  }

  /**
   * Expand node or select first child
   * @param {string} nodeId
   */
  expandOrSelectFirstChild(nodeId) {
    const node = state.getNode(nodeId);
    if (!node?.children?.length) return;
    
    const expanded = state.get('ui.expandedNodes');
    if (!expanded.has(nodeId)) {
      state.toggleNodeExpanded(nodeId);
    } else {
      state.selectNode(node.children[0].id);
    }
  }

  /**
   * Delete a node
   * @param {string} nodeId
   */
  deleteNode(nodeId) {
    const project = state.get('currentProject');
    if (!project?.structure) return;
    
    // Don't delete root
    if (project.structure.id === nodeId) return;
    
    if (confirm('Are you sure you want to delete this section?')) {
      const structure = JSON.parse(JSON.stringify(project.structure));
      this.findAndRemoveNode(structure, nodeId);
      
      state.set('currentProject.structure', structure, { addToHistory: true });
      state.selectNode(project.structure.id);
      state.markDirty();
    }
  }

  /**
   * Show context menu
   * @param {Event} e
   * @param {string} nodeId
   */
  showContextMenu(e, nodeId) {
    e.stopPropagation();
    
    // For now, just show a simple action
    // In a full implementation, this would show a dropdown menu
    const node = state.getNode(nodeId);
    if (!node) return;
    
    const action = prompt('Action: rename, duplicate, delete', 'rename');
    
    switch (action) {
      case 'rename':
        const newTitle = prompt('New title:', node.title);
        if (newTitle && newTitle !== node.title) {
          state.updateNodeContent(nodeId, { title: newTitle });
        }
        break;
      case 'duplicate':
        this.duplicateNode(nodeId);
        break;
      case 'delete':
        this.deleteNode(nodeId);
        break;
    }
  }

  /**
   * Duplicate a node
   * @param {string} nodeId
   */
  duplicateNode(nodeId) {
    const project = state.get('currentProject');
    if (!project?.structure) return;
    
    const node = state.getNode(nodeId);
    if (!node) return;
    
    // Clone the node with new IDs
    const cloned = this.cloneNodeWithNewIds(node);
    cloned.title = (cloned.title || 'Section') + ' (Copy)';
    
    // Find parent and add clone
    const structure = JSON.parse(JSON.stringify(project.structure));
    const parent = this.findParentNode(structure, nodeId);
    
    if (parent && parent.children) {
      const index = parent.children.findIndex(c => c.id === nodeId);
      parent.children.splice(index + 1, 0, cloned);
      
      state.set('currentProject.structure', structure, { addToHistory: true });
      state.selectNode(cloned.id);
      state.markDirty();
    }
  }

  /**
   * Clone a node with new IDs
   * @param {Object} node
   * @returns {Object}
   */
  cloneNodeWithNewIds(node) {
    const cloned = { ...node, id: state.generateId() };
    
    if (node.children) {
      cloned.children = node.children.map(child => this.cloneNodeWithNewIds(child));
    }
    
    return cloned;
  }

  /**
   * Update selection UI
   */
  updateSelection() {
    const selectedId = state.get('ui.selectedNodeId');
    
    this.container.querySelectorAll('.tree-item__row--selected').forEach(el => {
      el.classList.remove('tree-item__row--selected');
    });
    
    if (selectedId) {
      const item = this.container.querySelector(`[data-node-id="${selectedId}"] > .tree-item__row`);
      if (item) {
        item.classList.add('tree-item__row--selected');
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  /**
   * Update expanded state UI
   */
  updateExpanded() {
    const expanded = state.get('ui.expandedNodes');
    
    this.container.querySelectorAll('.tree-item').forEach(item => {
      const nodeId = item.dataset.nodeId;
      const children = item.querySelector('.tree-item__children');
      const toggle = item.querySelector('.tree-item__toggle');
      
      if (children) {
        children.style.display = expanded.has(nodeId) ? 'block' : 'none';
      }
      
      if (toggle && !toggle.classList.contains('tree-item__toggle--placeholder')) {
        if (expanded.has(nodeId)) {
          toggle.classList.add('tree-item__toggle--expanded');
        } else {
          toggle.classList.remove('tree-item__toggle--expanded');
        }
      }
    });
  }

  /**
   * Expand all nodes
   */
  expandAll() {
    const project = state.get('currentProject');
    if (!project?.structure) return;
    
    const expanded = new Set();
    
    const collectIds = (node) => {
      if (node.children?.length) {
        expanded.add(node.id);
        node.children.forEach(collectIds);
      }
    };
    
    collectIds(project.structure);
    state.set('ui.expandedNodes', expanded);
  }

  /**
   * Collapse all nodes
   */
  collapseAll() {
    state.set('ui.expandedNodes', new Set(['root']));
  }

  /**
   * Add a new unit to the project
   */
  addUnit() {
    const project = state.get('currentProject');
    if (!project?.structure) return;
    
    const structure = JSON.parse(JSON.stringify(project.structure));
    const unitNumber = (structure.children?.filter(c => c.type === 'unit').length || 0) + 1;
    
    const newUnit = this.createUnitStructure(unitNumber);
    
    if (!structure.children) {
      structure.children = [];
    }
    
    structure.children.push(newUnit);
    
    state.set('currentProject.structure', structure, { addToHistory: true });
    state.expandNode(newUnit.id);
    state.selectNode(newUnit.id);
    state.markDirty();
  }

  /**
   * Create a new unit structure with default sections
   * @param {number} unitNumber
   * @returns {Object}
   */
  createUnitStructure(unitNumber) {
    const unitId = state.generateId();
    
    return {
      id: unitId,
      type: 'unit',
      title: `Unit ${unitNumber}: New Unit of Competency`,
      status: 'draft',
      content: '',
      children: [
        {
          id: state.generateId(),
          type: 'information',
          title: `Information Sheet ${unitNumber}.1`,
          content: '',
          status: 'draft'
        },
        {
          id: state.generateId(),
          type: 'self-check',
          title: `Self-Check ${unitNumber}.1`,
          content: '',
          status: 'draft'
        },
        {
          id: state.generateId(),
          type: 'answer-key',
          title: `Answer Key ${unitNumber}.1`,
          content: '',
          status: 'draft'
        },
        {
          id: state.generateId(),
          type: 'task',
          title: `Task Sheet ${unitNumber}.1`,
          content: '',
          status: 'draft'
        },
        {
          id: state.generateId(),
          type: 'performance-criteria',
          title: `Performance Criteria Checklist ${unitNumber}.1`,
          content: '',
          status: 'draft'
        }
      ]
    };
  }

  /**
   * Escape HTML special characters
   * @param {string} text
   * @returns {string}
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export { DocumentTree, SECTION_TYPES, ICONS };
export default DocumentTree;
