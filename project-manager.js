/**
 * TVET Learning Resource Authoring System
 * Project Manager Module
 * 
 * Handles project creation, loading, and structure generation
 * with presets for BTLEd, BTVTEd, TVET-Tertiary, and custom formats.
 * 
 * @version 1.0.0
 * @license MIT
 */

import db from './db.js';
import state from './state.js';

// ============================================================================
// PROJECT TEMPLATES
// ============================================================================

/**
 * Generate unique ID
 */
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

/**
 * BTLEd CBLM Structure (CMO 78 s. 2017)
 * For Bachelor of Technology and Livelihood Education
 * Focus: Grades 4-8 EPP/TLE
 */
const createBTLEdStructure = (metadata) => ({
  id: 'root',
  type: 'root',
  title: metadata.title,
  children: [
    {
      id: generateId(),
      type: 'preliminary',
      title: 'Preliminary Pages',
      children: [
        { id: generateId(), type: 'section', title: 'Front Page', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Table of Contents', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: "Trainee's Guide", content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'List of Competencies', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Module Content', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Learning Outcome Summary', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Learning Experiences', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'unit',
      title: 'Unit 1: [Unit of Competency Title]',
      status: 'draft',
      children: [
        { id: generateId(), type: 'information', title: 'Information Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'self-check', title: 'Self-Check 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'answer-key', title: 'Answer Key 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'task', title: 'Task Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'performance-criteria', title: 'Performance Criteria Checklist 1.1', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'section',
      title: 'Teaching Excellence Application',
      content: `<h2>Teaching Excellence Application</h2>
<h3>K-12 Curriculum Connection</h3>
<p>This section demonstrates how the competency connects to the K-12 Basic Education Curriculum for Grades 4-8 EPP/TLE.</p>
<h3>PPST Alignment</h3>
<p>Alignment with the Philippine Professional Standards for Teachers (PPST):</p>
<ul>
  <li>Domain 1: Content Knowledge and Pedagogy</li>
  <li>Domain 2: Learning Environment</li>
  <li>Domain 3: Diversity of Learners</li>
</ul>`,
      status: 'draft'
    },
    {
      id: generateId(),
      type: 'reference',
      title: 'References',
      content: '',
      status: 'draft'
    }
  ]
});

/**
 * BTVTEd CBLM Structure (CMO 79 s. 2017)
 * For Bachelor of Technical-Vocational Teacher Education
 * Focus: Grades 9-12 TVL + TVET, TM I/II integration
 */
const createBTVTEdStructure = (metadata) => ({
  id: 'root',
  type: 'root',
  title: metadata.title,
  children: [
    {
      id: generateId(),
      type: 'preliminary',
      title: 'Preliminary Pages',
      children: [
        { id: generateId(), type: 'section', title: 'Front Page', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Table of Contents', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: "Trainee's Guide", content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'List of Competencies', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Module Content', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Learning Outcome Summary', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Learning Experiences', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'TESDA Competency Standards', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'unit',
      title: 'Unit 1: [Unit of Competency Title]',
      status: 'draft',
      children: [
        { id: generateId(), type: 'information', title: 'Information Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'self-check', title: 'Self-Check 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'answer-key', title: 'Answer Key 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'task', title: 'Task Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'operation', title: 'Operation Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'job', title: 'Job Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'performance-criteria', title: 'Performance Criteria Checklist 1.1', content: '', status: 'draft' }
      ]
    },
    ...(metadata.tmIntegration ? [{
      id: generateId(),
      type: 'section',
      title: 'Teaching Methodology Integration',
      content: `<h2>Teaching Methodology Integration (TM I/II)</h2>
<h3>Instructional Planning</h3>
<p>This section integrates Teaching Methodology I and II competencies:</p>
<ul>
  <li>Lesson planning for TVL subjects</li>
  <li>Assessment strategies for competency-based learning</li>
  <li>Classroom management in workshop settings</li>
</ul>
<h3>Micro-Teaching Application</h3>
<p>Suggested micro-teaching activities for this unit...</p>`,
      status: 'draft'
    }] : []),
    {
      id: generateId(),
      type: 'section',
      title: 'Lifelong Skills Application',
      content: `<h2>Lifelong Skills Application</h2>
<h3>Extractable Community Training Module</h3>
<p>This competency can be extracted as a standalone community training module for:</p>
<ul>
  <li>Out-of-school youth (OSY)</li>
  <li>Adult learners seeking skills upgrade</li>
  <li>Community-based training programs</li>
</ul>
<h3>Industry Partnership Opportunities</h3>
<p>Potential industry partners for OJT and employment...</p>`,
      status: 'draft'
    },
    {
      id: generateId(),
      type: 'section',
      title: 'TVL Curriculum Alignment',
      content: `<h2>TVL Curriculum Alignment</h2>
<h3>Senior High School TVL Track Connection</h3>
<p>This unit aligns with the following TVL subjects:</p>
<ul>
  <li>Specialized Subject 1</li>
  <li>Specialized Subject 2</li>
</ul>
<h3>TESDA Assessment Preparation</h3>
<p>Preparation for TESDA National Certification assessment...</p>`,
      status: 'draft'
    },
    {
      id: generateId(),
      type: 'reference',
      title: 'References',
      content: '',
      status: 'draft'
    }
  ]
});

/**
 * TVET Tertiary CBLM Structure
 * Standard TESDA CBLM format for tertiary institutions
 */
const createTVETTertiaryStructure = (metadata) => ({
  id: 'root',
  type: 'root',
  title: metadata.title,
  children: [
    {
      id: generateId(),
      type: 'preliminary',
      title: 'Preliminary Pages',
      children: [
        { id: generateId(), type: 'section', title: 'Cover Page', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Title Page', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Table of Contents', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'How to Use This Module', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Unit of Competency Overview', content: '', status: 'draft' },
        { id: generateId(), type: 'section', title: 'Learning Outcomes', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'unit',
      title: 'Unit 1: [Unit of Competency]',
      status: 'draft',
      children: [
        {
          id: generateId(),
          type: 'section',
          title: 'Unit Overview',
          content: `<h2>Unit Overview</h2>
<p>This unit covers...</p>
<h3>Unit Descriptor</h3>
<p>Description of the competency...</p>
<h3>Learning Outcomes</h3>
<ol>
  <li>Learning Outcome 1</li>
  <li>Learning Outcome 2</li>
</ol>`,
          status: 'draft'
        },
        { id: generateId(), type: 'information', title: 'Information Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'self-check', title: 'Self-Check 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'answer-key', title: 'Answer Key 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'task', title: 'Task Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'operation', title: 'Operation Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'job', title: 'Job Sheet 1.1', content: '', status: 'draft' },
        { id: generateId(), type: 'performance-criteria', title: 'Performance Criteria Checklist 1.1', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'reference',
      title: 'References',
      content: '',
      status: 'draft'
    }
  ]
});

/**
 * Custom/Blank Structure
 * Minimal structure for user-defined formats
 */
const createCustomStructure = (metadata) => ({
  id: 'root',
  type: 'root',
  title: metadata.title,
  children: [
    {
      id: generateId(),
      type: 'section',
      title: 'Front Matter',
      content: '<h2>Front Matter</h2><p>Add your front matter content here...</p>',
      status: 'draft'
    },
    {
      id: generateId(),
      type: 'unit',
      title: 'Section 1',
      status: 'draft',
      children: [
        { id: generateId(), type: 'section', title: 'Subsection 1.1', content: '', status: 'draft' }
      ]
    },
    {
      id: generateId(),
      type: 'reference',
      title: 'References',
      content: '',
      status: 'draft'
    }
  ]
});

// ============================================================================
// PROJECT MANAGER CLASS
// ============================================================================

class ProjectManager {
  constructor() {
    this.structureGenerators = {
      'BTLEd': createBTLEdStructure,
      'BTVTEd': createBTVTEdStructure,
      'TVET-Tertiary': createTVETTertiaryStructure,
      'Custom': createCustomStructure
    };
  }

  /**
   * Create a new project
   * @param {Object} formData - Form data from new project modal
   * @returns {Promise<number>} Project ID
   */
  async createProject(formData) {
    const metadata = {
      title: formData.title,
      programType: formData.programType,
      specialization: formData.specialization,
      tesdaQualification: formData.qualification,
      ncLevel: formData.ncLevel,
      totalHours: formData.totalHours ? parseInt(formData.totalHours) : null,
      totalUnits: formData.totalUnits ? parseInt(formData.totalUnits) : null,
      author: formData.author || '',
      institution: formData.institution || '',
      tmIntegration: formData.tmIntegration || false,
      nttcLevel: formData.nttcLevel || null,
      dateCreated: new Date().toISOString(),
      dateModified: new Date().toISOString()
    };

    // Generate structure based on program type
    const generator = this.structureGenerators[formData.programType] || this.structureGenerators['Custom'];
    const structure = generator(metadata);

    const projectData = {
      metadata,
      structure,
      references: [],
      images: [],
      aiPromptHistory: [],
      unitsOfCompetency: []
    };

    // Create in database
    const projectId = await db.createProject(projectData);
    
    // Load the new project
    await state.loadProject(projectId);
    
    return projectId;
  }

  /**
   * Load a project by ID
   * @param {number} projectId
   * @returns {Promise<Object>}
   */
  async loadProject(projectId) {
    return state.loadProject(projectId);
  }

  /**
   * Get all projects
   * @param {Object} options
   * @returns {Promise<Array>}
   */
  async getAllProjects(options = {}) {
    return db.getAllProjects(options);
  }

  /**
   * Delete a project
   * @param {number} projectId
   * @returns {Promise<void>}
   */
  async deleteProject(projectId) {
    // Close if it's the current project
    if (state.get('currentProjectId') === projectId) {
      await state.closeProject();
    }
    
    await db.deleteProject(projectId);
    
    // Refresh recent projects
    await state.loadRecentProjects();
  }

  /**
   * Duplicate a project
   * @param {number} projectId
   * @returns {Promise<number>} New project ID
   */
  async duplicateProject(projectId) {
    const project = await db.getProject(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Create a copy with new IDs
    const newProject = JSON.parse(JSON.stringify(project));
    delete newProject.id;
    
    newProject.metadata.title = newProject.metadata.title + ' (Copy)';
    newProject.metadata.dateCreated = new Date().toISOString();
    newProject.metadata.dateModified = new Date().toISOString();
    
    // Regenerate all IDs in structure
    this.regenerateIds(newProject.structure);
    
    const newId = await db.createProject(newProject);
    await state.loadRecentProjects();
    
    return newId;
  }

  /**
   * Regenerate IDs for a structure recursively
   * @param {Object} node
   */
  regenerateIds(node) {
    node.id = generateId();
    if (node.children) {
      node.children.forEach(child => this.regenerateIds(child));
    }
  }

  /**
   * Export project to JSON
   * @param {number} projectId
   * @returns {Promise<Blob>}
   */
  async exportToJSON(projectId) {
    return db.exportProjectToJSON(projectId);
  }

  /**
   * Import project from JSON
   * @param {File} file
   * @returns {Promise<number>} New project ID
   */
  async importFromJSON(file) {
    const projectId = await db.importProjectFromJSON(file);
    await state.loadRecentProjects();
    return projectId;
  }

  /**
   * Add a new unit to the current project
   * @param {Object} unitData
   * @returns {Object} The new unit
   */
  addUnit(unitData = {}) {
    const project = state.get('currentProject');
    if (!project?.structure) {
      throw new Error('No project loaded');
    }

    const structure = JSON.parse(JSON.stringify(project.structure));
    const unitCount = structure.children.filter(c => c.type === 'unit').length;
    const unitNumber = unitCount + 1;

    const programType = project.metadata.programType;
    const newUnit = this.createUnitStructure(unitNumber, programType, unitData);

    // Find position to insert (before references)
    const refIndex = structure.children.findIndex(c => c.type === 'reference');
    if (refIndex !== -1) {
      structure.children.splice(refIndex, 0, newUnit);
    } else {
      structure.children.push(newUnit);
    }

    state.set('currentProject.structure', structure, { addToHistory: true });
    state.expandNode(newUnit.id);
    state.selectNode(newUnit.id);
    state.markDirty();

    return newUnit;
  }

  /**
   * Create a unit structure
   * @param {number} unitNumber
   * @param {string} programType
   * @param {Object} unitData
   * @returns {Object}
   */
  createUnitStructure(unitNumber, programType, unitData = {}) {
    const unitId = generateId();
    const title = unitData.title || `Unit ${unitNumber}: [Unit of Competency Title]`;

    const children = [
      { id: generateId(), type: 'information', title: `Information Sheet ${unitNumber}.1`, content: '', status: 'draft' },
      { id: generateId(), type: 'self-check', title: `Self-Check ${unitNumber}.1`, content: '', status: 'draft' },
      { id: generateId(), type: 'answer-key', title: `Answer Key ${unitNumber}.1`, content: '', status: 'draft' },
      { id: generateId(), type: 'task', title: `Task Sheet ${unitNumber}.1`, content: '', status: 'draft' }
    ];

    // BTVTEd and TVET-Tertiary include Operation and Job sheets
    if (programType === 'BTVTEd' || programType === 'TVET-Tertiary') {
      children.push(
        { id: generateId(), type: 'operation', title: `Operation Sheet ${unitNumber}.1`, content: '', status: 'draft' },
        { id: generateId(), type: 'job', title: `Job Sheet ${unitNumber}.1`, content: '', status: 'draft' }
      );
    }

    children.push(
      { id: generateId(), type: 'performance-criteria', title: `Performance Criteria Checklist ${unitNumber}.1`, content: '', status: 'draft' }
    );

    return {
      id: unitId,
      type: 'unit',
      title,
      status: 'draft',
      children
    };
  }

  /**
   * Add a section to the current unit
   * @param {string} parentId - Parent node ID
   * @param {string} sectionType - Type of section
   * @returns {Object} The new section
   */
  addSection(parentId, sectionType) {
    const project = state.get('currentProject');
    if (!project?.structure) {
      throw new Error('No project loaded');
    }

    const structure = JSON.parse(JSON.stringify(project.structure));
    const parent = this.findNode(structure, parentId);
    
    if (!parent) {
      throw new Error('Parent node not found');
    }

    if (!parent.children) {
      parent.children = [];
    }

    // Count existing sections of this type
    const count = parent.children.filter(c => c.type === sectionType).length + 1;
    const unitMatch = parent.title.match(/Unit (\d+)/);
    const unitNumber = unitMatch ? unitMatch[1] : '1';

    const typeLabels = {
      'information': 'Information Sheet',
      'self-check': 'Self-Check',
      'answer-key': 'Answer Key',
      'task': 'Task Sheet',
      'operation': 'Operation Sheet',
      'job': 'Job Sheet',
      'performance-criteria': 'Performance Criteria Checklist',
      'section': 'Section'
    };

    const newSection = {
      id: generateId(),
      type: sectionType,
      title: `${typeLabels[sectionType] || 'Section'} ${unitNumber}.${count}`,
      content: '',
      status: 'draft'
    };

    parent.children.push(newSection);

    state.set('currentProject.structure', structure, { addToHistory: true });
    state.selectNode(newSection.id);
    state.markDirty();

    return newSection;
  }

  /**
   * Find a node by ID in structure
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
   * Calculate project completion percentage
   * @returns {number}
   */
  calculateCompletion() {
    const project = state.get('currentProject');
    if (!project?.structure) return 0;

    let total = 0;
    let completed = 0;

    const countNodes = (node) => {
      if (node.status) {
        total++;
        if (node.status === 'complete') {
          completed++;
        }
      }
      if (node.children) {
        node.children.forEach(countNodes);
      }
    };

    countNodes(project.structure);

    return total > 0 ? Math.round((completed / total) * 100) : 0;
  }

  /**
   * Get project statistics
   * @returns {Object}
   */
  getProjectStats() {
    const project = state.get('currentProject');
    if (!project?.structure) {
      return { units: 0, sections: 0, words: 0, completion: 0 };
    }

    let units = 0;
    let sections = 0;
    let words = 0;

    const countStats = (node) => {
      if (node.type === 'unit') {
        units++;
      }
      if (node.content) {
        sections++;
        // Count words in content (strip HTML)
        const text = node.content.replace(/<[^>]*>/g, ' ').trim();
        words += text.split(/\s+/).filter(w => w.length > 0).length;
      }
      if (node.children) {
        node.children.forEach(countStats);
      }
    };

    countStats(project.structure);

    return {
      units,
      sections,
      words,
      completion: this.calculateCompletion()
    };
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const projectManager = new ProjectManager();

// ============================================================================
// EXPORTS
// ============================================================================

export { 
  projectManager, 
  ProjectManager,
  createBTLEdStructure,
  createBTVTEdStructure,
  createTVETTertiaryStructure,
  createCustomStructure
};
export default projectManager;
