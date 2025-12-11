/**
 * TVET Learning Resource Authoring System
 * Editor Module
 * 
 * Rich text editor functionality using contentEditable
 * with toolbar controls and formatting support.
 * 
 * @version 1.0.0
 * @license MIT
 */

import state from './state.js';

// ============================================================================
// EDITOR CLASS
// ============================================================================

class Editor {
  constructor(editorId, toolbarId) {
    this.editor = document.getElementById(editorId);
    this.toolbar = document.getElementById(toolbarId);
    this.currentNodeId = null;
    this.saveTimeout = null;
    
    if (!this.editor) {
      console.error('Editor element not found:', editorId);
      return;
    }
    
    this.init();
  }

  /**
   * Initialize the editor
   */
  init() {
    // Subscribe to state changes
    state.subscribe('ui.selectedNodeId', (nodeId) => this.loadContent(nodeId));
    
    // Editor events
    this.editor.addEventListener('input', () => this.handleInput());
    this.editor.addEventListener('keydown', (e) => this.handleKeydown(e));
    this.editor.addEventListener('paste', (e) => this.handlePaste(e));
    this.editor.addEventListener('focus', () => this.handleFocus());
    this.editor.addEventListener('blur', () => this.handleBlur());
    this.editor.addEventListener('mouseup', () => this.updateToolbarState());
    this.editor.addEventListener('keyup', () => this.updateToolbarState());
    
    // Toolbar events
    this.initToolbar();
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => this.handleGlobalKeydown(e));
  }

  /**
   * Initialize toolbar buttons
   */
  initToolbar() {
    // Format buttons
    const formatButtons = {
      'btnBold': () => this.execCommand('bold'),
      'btnItalic': () => this.execCommand('italic'),
      'btnUnderline': () => this.execCommand('underline'),
      'btnBulletList': () => this.execCommand('insertUnorderedList'),
      'btnNumberList': () => this.execCommand('insertOrderedList'),
      'btnInsertTable': () => this.insertTable(),
      'btnInsertImage': () => this.insertImage(),
      'btnInsertRef': () => this.insertReference()
    };
    
    for (const [id, handler] of Object.entries(formatButtons)) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          handler();
          this.editor.focus();
        });
      }
    }
    
    // Block type select
    const blockSelect = document.getElementById('blockTypeSelect');
    if (blockSelect) {
      blockSelect.addEventListener('change', (e) => {
        this.setBlockType(e.target.value);
        this.editor.focus();
      });
    }
  }

  /**
   * Load content for a node
   * @param {string} nodeId
   */
  loadContent(nodeId) {
    // Save current content first
    if (this.currentNodeId && this.currentNodeId !== nodeId) {
      this.saveContent();
    }
    
    this.currentNodeId = nodeId;
    
    if (!nodeId) {
      this.editor.innerHTML = '';
      this.showEmptyState();
      return;
    }
    
    const node = state.getNode(nodeId);
    if (!node) {
      this.editor.innerHTML = '';
      this.showEmptyState();
      return;
    }
    
    // Load the content
    this.editor.innerHTML = node.content || this.getDefaultContent(node);
    this.hideEmptyState();
    this.updateWordCount();
    this.updateToolbarState();
    
    // Update properties panel
    this.updatePropertiesPanel(node);
  }

  /**
   * Get default content for a section type
   * @param {Object} node
   * @returns {string}
   */
  getDefaultContent(node) {
    const templates = {
      'information': `
        <h2>Information Sheet</h2>
        <h3>Introduction</h3>
        <p>Enter the introduction text here...</p>
        <h3>Objectives</h3>
        <p>After reading this information sheet, you should be able to:</p>
        <ul>
          <li>Objective 1</li>
          <li>Objective 2</li>
          <li>Objective 3</li>
        </ul>
        <h3>Content</h3>
        <p>Enter the main content here...</p>
      `,
      'self-check': `
        <h2>Self-Check</h2>
        <p><strong>Directions:</strong> Answer the following questions. Write your answers on a separate sheet of paper.</p>
        <h3>Multiple Choice</h3>
        <p>1. Question text here?</p>
        <p>&nbsp;&nbsp;&nbsp;a. Option A</p>
        <p>&nbsp;&nbsp;&nbsp;b. Option B</p>
        <p>&nbsp;&nbsp;&nbsp;c. Option C</p>
        <p>&nbsp;&nbsp;&nbsp;d. Option D</p>
      `,
      'answer-key': `
        <h2>Answer Key</h2>
        <h3>Self-Check Answers</h3>
        <ol>
          <li>Answer 1</li>
          <li>Answer 2</li>
          <li>Answer 3</li>
        </ol>
      `,
      'task': `
        <h2>Task Sheet</h2>
        <h3>Title:</h3>
        <p>Task title here</p>
        <h3>Performance Objective:</h3>
        <p>Given the necessary tools and materials, you should be able to...</p>
        <h3>Supplies/Materials:</h3>
        <ul>
          <li>Material 1</li>
          <li>Material 2</li>
        </ul>
        <h3>Equipment:</h3>
        <ul>
          <li>Equipment 1</li>
          <li>Equipment 2</li>
        </ul>
        <h3>Steps/Procedure:</h3>
        <ol>
          <li>Step 1</li>
          <li>Step 2</li>
          <li>Step 3</li>
        </ol>
        <h3>Assessment Method:</h3>
        <p>Performance criteria checklist</p>
      `,
      'operation': `
        <h2>Operation Sheet</h2>
        <h3>Title:</h3>
        <p>Operation title here</p>
        <h3>Procedure:</h3>
        <table border="1" style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th style="padding: 8px; background: #f4f5f7;">Step</th>
              <th style="padding: 8px; background: #f4f5f7;">Procedure</th>
              <th style="padding: 8px; background: #f4f5f7;">Illustration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 8px;">1</td>
              <td style="padding: 8px;">Description of step 1</td>
              <td style="padding: 8px;">[Image placeholder]</td>
            </tr>
          </tbody>
        </table>
      `,
      'job': `
        <h2>Job Sheet</h2>
        <h3>Title:</h3>
        <p>Job title here</p>
        <h3>Performance Objective:</h3>
        <p>Given the necessary tools, equipment, and materials, you should be able to complete the job within the allotted time with minimal supervision.</p>
        <h3>Supplies/Materials:</h3>
        <ul>
          <li>Material 1</li>
          <li>Material 2</li>
        </ul>
        <h3>Equipment:</h3>
        <ul>
          <li>Equipment 1</li>
        </ul>
        <h3>Drawing/Plans:</h3>
        <p>[Include relevant drawings or plans here]</p>
        <h3>Procedure:</h3>
        <ol>
          <li>Step 1</li>
          <li>Step 2</li>
        </ol>
      `,
      'performance-criteria': `
        <h2>Performance Criteria Checklist</h2>
        <h3>Task/Competency:</h3>
        <p>Task name here</p>
        <table border="1" style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th style="padding: 8px; background: #f4f5f7;">Criteria</th>
              <th style="padding: 8px; background: #f4f5f7; width: 60px;">Yes</th>
              <th style="padding: 8px; background: #f4f5f7; width: 60px;">No</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 8px;">DID I follow safety procedures?</td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;"></td>
            </tr>
            <tr>
              <td style="padding: 8px;">DID I complete the task within the allotted time?</td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;"></td>
            </tr>
            <tr>
              <td style="padding: 8px;">DID I achieve the required quality standard?</td>
              <td style="padding: 8px; text-align: center;"></td>
              <td style="padding: 8px; text-align: center;"></td>
            </tr>
          </tbody>
        </table>
        <h3>Comments/Feedback:</h3>
        <p></p>
        <h3>Trainer's Signature:</h3>
        <p>___________________________ Date: _______________</p>
      `,
      'unit': `
        <h2>Unit of Competency</h2>
        <h3>Unit Title:</h3>
        <p>Enter unit title here</p>
        <h3>Unit Descriptor:</h3>
        <p>This unit covers the knowledge, skills, and attitudes required to...</p>
        <h3>Learning Outcomes:</h3>
        <p>Upon completion of this unit, you should be able to:</p>
        <ol>
          <li>Learning outcome 1</li>
          <li>Learning outcome 2</li>
          <li>Learning outcome 3</li>
        </ol>
        <h3>Nominal Duration:</h3>
        <p>__ hours</p>
      `
    };
    
    return templates[node.type] || '<p>Enter content here...</p>';
  }

  /**
   * Save current content
   */
  saveContent() {
    if (!this.currentNodeId) return;
    
    const content = this.editor.innerHTML;
    const node = state.getNode(this.currentNodeId);
    
    if (node && node.content !== content) {
      state.updateNodeContent(this.currentNodeId, { content });
    }
  }

  /**
   * Handle input events
   */
  handleInput() {
    state.markDirty();
    this.updateWordCount();
    
    // Debounce save
    clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      this.saveContent();
    }, 1000);
  }

  /**
   * Handle keydown events
   * @param {KeyboardEvent} e
   */
  handleKeydown(e) {
    // Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        this.execCommand('outdent');
      } else {
        this.execCommand('indent');
      }
    }
    
    // Enter in headings should create paragraph
    if (e.key === 'Enter' && !e.shiftKey) {
      const selection = window.getSelection();
      const node = selection.anchorNode?.parentElement;
      if (node && /^H[1-6]$/.test(node.tagName)) {
        e.preventDefault();
        this.execCommand('insertParagraph');
        this.execCommand('formatBlock', 'p');
      }
    }
  }

  /**
   * Handle global keyboard shortcuts
   * @param {KeyboardEvent} e
   */
  handleGlobalKeydown(e) {
    // Only handle if editor is focused or Ctrl/Cmd is pressed
    if (!this.editor.contains(document.activeElement) && 
        !e.ctrlKey && !e.metaKey) return;
    
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;
    
    if (ctrlKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          this.execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          this.execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          this.execCommand('underline');
          break;
        case 's':
          e.preventDefault();
          this.saveContent();
          state.saveProject().then(() => {
            window.dispatchEvent(new CustomEvent('showToast', {
              detail: { type: 'success', title: 'Saved', message: 'Project saved successfully' }
            }));
          }).catch(err => {
            window.dispatchEvent(new CustomEvent('showToast', {
              detail: { type: 'error', title: 'Error', message: 'Failed to save: ' + err.message }
            }));
          });
          break;
        case 'z':
          if (e.shiftKey) {
            e.preventDefault();
            state.redo();
          } else {
            e.preventDefault();
            state.undo();
          }
          break;
        case 'y':
          e.preventDefault();
          state.redo();
          break;
      }
    }
  }

  /**
   * Handle paste events
   * @param {ClipboardEvent} e
   */
  handlePaste(e) {
    e.preventDefault();
    
    // Get plain text or HTML
    let content = e.clipboardData.getData('text/html');
    
    if (content) {
      // Clean up HTML
      content = this.cleanPastedHtml(content);
    } else {
      // Use plain text
      content = e.clipboardData.getData('text/plain');
      content = this.escapeHtml(content).replace(/\n/g, '<br>');
    }
    
    this.execCommand('insertHTML', content);
  }

  /**
   * Clean pasted HTML
   * @param {string} html
   * @returns {string}
   */
  cleanPastedHtml(html) {
    // Create a temporary element
    const temp = document.createElement('div');
    temp.innerHTML = html;
    
    // Remove unwanted elements
    const unwanted = temp.querySelectorAll('script, style, meta, link, head, title');
    unwanted.forEach(el => el.remove());
    
    // Remove unwanted attributes
    const allElements = temp.querySelectorAll('*');
    const allowedAttrs = ['href', 'src', 'alt', 'colspan', 'rowspan', 'border'];
    
    allElements.forEach(el => {
      const attrs = Array.from(el.attributes);
      attrs.forEach(attr => {
        if (!allowedAttrs.includes(attr.name) && !attr.name.startsWith('data-')) {
          el.removeAttribute(attr.name);
        }
      });
    });
    
    return temp.innerHTML;
  }

  /**
   * Handle focus
   */
  handleFocus() {
    this.editor.classList.add('editor-content--focused');
  }

  /**
   * Handle blur
   */
  handleBlur() {
    this.editor.classList.remove('editor-content--focused');
    this.saveContent();
  }

  /**
   * Execute a document command
   * @param {string} command
   * @param {string} value
   */
  execCommand(command, value = null) {
    document.execCommand(command, false, value);
    this.updateToolbarState();
    state.markDirty();
  }

  /**
   * Set block type
   * @param {string} type
   */
  setBlockType(type) {
    this.execCommand('formatBlock', type);
  }

  /**
   * Insert a table
   */
  insertTable() {
    const rows = parseInt(prompt('Number of rows:', '3')) || 3;
    const cols = parseInt(prompt('Number of columns:', '3')) || 3;
    
    let html = '<table border="1" style="width: 100%; border-collapse: collapse;">';
    
    for (let i = 0; i < rows; i++) {
      html += '<tr>';
      for (let j = 0; j < cols; j++) {
        const tag = i === 0 ? 'th' : 'td';
        const style = i === 0 ? 'padding: 8px; background: #f4f5f7;' : 'padding: 8px;';
        html += `<${tag} style="${style}">${i === 0 ? 'Header' : 'Cell'}</${tag}>`;
      }
      html += '</tr>';
    }
    
    html += '</table><p></p>';
    
    this.execCommand('insertHTML', html);
  }

  /**
   * Insert an image
   */
  insertImage() {
    const input = document.getElementById('imageFileInput');
    if (input) {
      input.click();
    }
  }

  /**
   * Insert image from file
   * @param {File} file
   */
  insertImageFromFile(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = `<img src="${e.target.result}" alt="${file.name}" style="max-width: 100%; height: auto;">`;
      this.execCommand('insertHTML', img);
      
      // Also save to project images
      this.saveImageToProject(file.name, e.target.result);
    };
    
    reader.readAsDataURL(file);
  }

  /**
   * Save image to project
   * @param {string} name
   * @param {string} dataUrl
   */
  saveImageToProject(name, dataUrl) {
    const project = state.get('currentProject');
    if (!project) return;
    
    if (!project.images) {
      project.images = [];
    }
    
    project.images.push({
      id: state.generateId(),
      name,
      data: dataUrl,
      dateAdded: new Date().toISOString()
    });
    
    state.markDirty();
  }

  /**
   * Insert a reference citation
   */
  insertReference() {
    const project = state.get('currentProject');
    if (!project?.references?.length) {
      alert('No references in project. Add references first.');
      return;
    }
    
    const refList = project.references.map((r, i) => `${i + 1}. ${r.authors} (${r.year})`).join('\n');
    const choice = prompt(`Select reference number:\n\n${refList}`, '1');
    
    if (choice) {
      const index = parseInt(choice) - 1;
      const ref = project.references[index];
      if (ref) {
        const citation = `(${ref.authors.split(',')[0].trim()}, ${ref.year})`;
        this.execCommand('insertHTML', `<span class="citation" data-ref-id="${ref.id}">${citation}</span>`);
      }
    }
  }

  /**
   * Update toolbar button states
   */
  updateToolbarState() {
    const commands = {
      'btnBold': 'bold',
      'btnItalic': 'italic',
      'btnUnderline': 'underline'
    };
    
    for (const [btnId, command] of Object.entries(commands)) {
      const btn = document.getElementById(btnId);
      if (btn) {
        if (document.queryCommandState(command)) {
          btn.classList.add('toolbar-btn--active');
        } else {
          btn.classList.remove('toolbar-btn--active');
        }
      }
    }
    
    // Update block type select
    const blockSelect = document.getElementById('blockTypeSelect');
    if (blockSelect) {
      const block = document.queryCommandValue('formatBlock');
      blockSelect.value = block || 'p';
    }
  }

  /**
   * Update word count
   */
  updateWordCount() {
    const text = this.editor.innerText || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    
    state.set('editor.wordCount', words);
    state.set('editor.charCount', chars);
    
    // Update UI
    const wordCountEl = document.getElementById('wordCount');
    const charCountEl = document.getElementById('charCount');
    const documentStatsEl = document.getElementById('documentStats');
    
    if (wordCountEl) wordCountEl.textContent = words;
    if (charCountEl) charCountEl.textContent = chars;
    if (documentStatsEl) documentStatsEl.textContent = `${words} words`;
  }

  /**
   * Update properties panel with node data
   * @param {Object} node
   */
  updatePropertiesPanel(node) {
    const titleInput = document.getElementById('sectionTitle');
    const typeSelect = document.getElementById('sectionType');
    const statusSelect = document.getElementById('sectionStatus');
    
    if (titleInput) titleInput.value = node.title || '';
    if (typeSelect) typeSelect.value = node.type || 'section';
    if (statusSelect) statusSelect.value = node.status || 'draft';
  }

  /**
   * Show empty state
   */
  showEmptyState() {
    const container = document.getElementById('editorContainer');
    if (container) {
      container.innerHTML = `
        <div class="editor-empty">
          <svg class="editor-empty__icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <h3 class="editor-empty__title">Select a section to edit</h3>
          <p class="editor-empty__text">Choose a section from the document tree on the left to start editing its content.</p>
        </div>
      `;
    }
  }

  /**
   * Hide empty state and show editor
   */
  hideEmptyState() {
    const container = document.getElementById('editorContainer');
    if (container) {
      container.innerHTML = `
        <div class="editor-page">
          <div class="editor-content" id="editorContent" contenteditable="true" spellcheck="true"></div>
        </div>
      `;
      this.editor = document.getElementById('editorContent');
      
      // Re-attach event listeners
      this.editor.addEventListener('input', () => this.handleInput());
      this.editor.addEventListener('keydown', (e) => this.handleKeydown(e));
      this.editor.addEventListener('paste', (e) => this.handlePaste(e));
      this.editor.addEventListener('focus', () => this.handleFocus());
      this.editor.addEventListener('blur', () => this.handleBlur());
      this.editor.addEventListener('mouseup', () => this.updateToolbarState());
      this.editor.addEventListener('keyup', () => this.updateToolbarState());
    }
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

  /**
   * Get editor content
   * @returns {string}
   */
  getContent() {
    return this.editor?.innerHTML || '';
  }

  /**
   * Set editor content
   * @param {string} html
   */
  setContent(html) {
    if (this.editor) {
      this.editor.innerHTML = html;
      this.updateWordCount();
    }
  }

  /**
   * Focus the editor
   */
  focus() {
    this.editor?.focus();
  }

  /**
   * Check if editor is empty
   * @returns {boolean}
   */
  isEmpty() {
    const text = this.editor?.innerText?.trim() || '';
    return text.length === 0;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export { Editor };
export default Editor;
