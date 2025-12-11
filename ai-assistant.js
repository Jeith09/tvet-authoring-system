/**
 * TVET Learning Resource Authoring System
 * AI Assistant Module
 * 
 * Generates contextualized prompts for AI writing assistance.
 * Prompts are designed to be copied and used with external AI tools.
 * 
 * @version 1.0.0
 * @license MIT
 */

import state from './state.js';

// ============================================================================
// PROMPT TEMPLATES
// ============================================================================

const PROMPT_TEMPLATES = {
  expand: {
    name: 'Expand Content',
    description: 'Elaborate on existing content with more detail',
    template: `You are an expert TVET curriculum developer. Expand the following content with more detail, examples, and explanations while maintaining a professional, instructional tone suitable for competency-based learning materials.

CONTEXT:
- Document Type: {documentType}
- Section: {sectionTitle}
- Qualification: {qualification}
- NC Level: {ncLevel}

CURRENT CONTENT:
{selectedContent}

INSTRUCTIONS:
1. Maintain the existing structure and flow
2. Add relevant examples from industry practice
3. Include safety considerations where applicable
4. Use clear, simple language appropriate for learners
5. Keep content aligned with TESDA competency standards

Please provide the expanded content:`
  },

  simplify: {
    name: 'Simplify Language',
    description: 'Make content easier to understand',
    template: `You are an expert in technical writing for vocational education. Simplify the following content to make it more accessible to learners while preserving technical accuracy.

CONTEXT:
- Document Type: {documentType}
- Section: {sectionTitle}
- Target Audience: TVET learners

CURRENT CONTENT:
{selectedContent}

INSTRUCTIONS:
1. Use simpler vocabulary without losing technical meaning
2. Break complex sentences into shorter ones
3. Define technical terms when first used
4. Use active voice
5. Maintain instructional clarity

Please provide the simplified content:`
  },

  objectives: {
    name: 'Generate Learning Objectives',
    description: 'Create SMART learning objectives',
    template: `You are an expert in instructional design for competency-based education. Generate learning objectives for the following TVET content using Bloom's Taxonomy action verbs.

CONTEXT:
- Qualification: {qualification}
- NC Level: {ncLevel}
- Unit: {unitTitle}
- Topic: {sectionTitle}

CONTENT SUMMARY:
{selectedContent}

INSTRUCTIONS:
Generate 3-5 SMART learning objectives that:
1. Start with action verbs (demonstrate, identify, perform, explain, etc.)
2. Are specific and measurable
3. Align with the competency requirements
4. Include conditions and criteria where appropriate
5. Progress from knowledge to application/performance

Format each objective as:
"After completing this section, the learner should be able to [action verb] [specific outcome] [conditions/criteria]."

Please provide the learning objectives:`
  },

  assessment: {
    name: 'Create Assessment Items',
    description: 'Generate assessment questions and tasks',
    template: `You are an expert in competency-based assessment for TVET. Create assessment items for the following content that align with TESDA assessment guidelines.

CONTEXT:
- Qualification: {qualification}
- NC Level: {ncLevel}
- Section: {sectionTitle}
- Document Type: {documentType}

CONTENT TO ASSESS:
{selectedContent}

INSTRUCTIONS:
Generate a mix of assessment items including:
1. Multiple choice questions (3-4 items) - test knowledge
2. True/False questions (2-3 items) - test understanding
3. Short answer questions (2 items) - test comprehension
4. Performance task description (1 item) - test application

For each item:
- Align with specific learning outcomes
- Include answer key for written items
- Include performance criteria for task items
- Ensure items are fair and unambiguous

Please provide the assessment items:`
  },

  procedure: {
    name: 'Write Procedure Steps',
    description: 'Create step-by-step procedural content',
    template: `You are an expert technical writer for TVET learning materials. Write clear, step-by-step procedures for the following task or operation.

CONTEXT:
- Qualification: {qualification}
- Task/Operation: {sectionTitle}
- Document Type: {documentType}

TASK DESCRIPTION:
{selectedContent}

INSTRUCTIONS:
Write a detailed procedure that includes:
1. Clear numbered steps in logical sequence
2. Safety precautions at relevant points (marked with ⚠️)
3. Quality checkpoints where appropriate
4. Estimated time for each major step (if applicable)
5. Tips or notes for common issues

Format:
- Use imperative mood (Start with action verbs)
- Keep each step focused on one action
- Include substeps where needed (a, b, c)
- Add illustrations placeholders [IMAGE: description]

Please provide the procedure:`
  },

  selfCheck: {
    name: 'Create Self-Check Questions',
    description: 'Generate self-assessment questions',
    template: `You are an expert in formative assessment for vocational education. Create self-check questions that allow learners to assess their understanding.

CONTEXT:
- Qualification: {qualification}
- Topic: {sectionTitle}
- Related Information Sheet content

CONTENT COVERED:
{selectedContent}

INSTRUCTIONS:
Generate 5-8 self-check questions that:
1. Cover key concepts from the information sheet
2. Include a mix of recall and application questions
3. Are clear and unambiguous
4. Can be self-scored by learners
5. Include answer key

Question types to include:
- Fill in the blanks (2-3)
- Multiple choice (2-3)
- Matching type (1 set)
- Short answer (1-2)

Please provide the self-check questions with answer key:`
  },

  operationSheet: {
    name: 'Create Operation Sheet',
    description: 'Generate operation sheet with illustrations',
    template: `You are an expert in technical documentation for skills training. Create an operation sheet for the following operation/skill.

CONTEXT:
- Qualification: {qualification}
- Operation: {sectionTitle}
- NC Level: {ncLevel}

OPERATION DESCRIPTION:
{selectedContent}

INSTRUCTIONS:
Create an operation sheet with:
1. Operation title and objective
2. Tools and materials needed
3. Safety precautions (PPE, hazards)
4. Step-by-step procedure in table format:
   | Step | Procedure | Key Points | Illustration |
5. Quality standards/criteria
6. Common errors to avoid

For illustrations, include placeholders:
[ILLUSTRATION: Brief description of what should be shown]

Please provide the complete operation sheet:`
  },

  jobSheet: {
    name: 'Create Job Sheet',
    description: 'Generate comprehensive job sheet',
    template: `You are an expert in competency-based training materials. Create a job sheet that integrates multiple operations into a realistic workplace task.

CONTEXT:
- Qualification: {qualification}
- Job/Project: {sectionTitle}
- NC Level: {ncLevel}

JOB DESCRIPTION:
{selectedContent}

INSTRUCTIONS:
Create a comprehensive job sheet including:
1. Job title and performance objective
2. Supplies and materials list with quantities
3. Equipment list
4. Drawing/diagram placeholder [DIAGRAM: description]
5. Procedure steps
6. Quality criteria/standards
7. Time allotment
8. Safety requirements

The job should:
- Integrate skills from multiple operations
- Reflect actual industry practice
- Be completable within training timeframe
- Include measurable quality standards

Please provide the complete job sheet:`
  },

  rubric: {
    name: 'Create Performance Rubric',
    description: 'Generate assessment rubric/checklist',
    template: `You are an expert in competency-based assessment. Create a performance criteria checklist for evaluating the following task.

CONTEXT:
- Qualification: {qualification}
- Task: {sectionTitle}
- NC Level: {ncLevel}

TASK DESCRIPTION:
{selectedContent}

INSTRUCTIONS:
Create a performance criteria checklist that includes:
1. Task/competency being assessed
2. Performance criteria organized by:
   - Preparation/Planning
   - Process/Procedure
   - Output/Product Quality
   - Safety compliance
   - Time management
3. Rating columns (Yes/No or scale)
4. Space for assessor comments
5. Overall rating criteria

Criteria should be:
- Observable and measurable
- Aligned with industry standards
- Clear and unambiguous
- Comprehensive but focused

Please provide the performance criteria checklist:`
  },

  introduction: {
    name: 'Write Introduction',
    description: 'Create engaging introduction for a section',
    template: `You are an expert curriculum writer for TVET. Write an engaging introduction for the following learning content.

CONTEXT:
- Qualification: {qualification}
- Section: {sectionTitle}
- Document Type: {documentType}

CONTENT OVERVIEW:
{selectedContent}

INSTRUCTIONS:
Write an introduction that:
1. Captures learner interest with relevance to industry
2. Provides context for why this content matters
3. Outlines what learners will gain
4. Connects to prior learning (if applicable)
5. Sets expectations for the section

Keep it:
- Concise (2-3 paragraphs)
- Professional but engaging
- Focused on learner benefits

Please provide the introduction:`
  },

  custom: {
    name: 'Custom Prompt',
    description: 'Use your own instructions',
    template: `You are an expert TVET curriculum developer and technical writer.

CONTEXT:
- Program: {programType}
- Qualification: {qualification}
- NC Level: {ncLevel}
- Section: {sectionTitle}
- Document Type: {documentType}

CONTENT:
{selectedContent}

CUSTOM INSTRUCTIONS:
{customInstructions}

Please provide your response:`
  }
};

// ============================================================================
// AI ASSISTANT CLASS
// ============================================================================

class AIAssistant {
  constructor() {
    this.promptHistory = [];
    this.maxHistory = 50;
  }

  /**
   * Get available prompt templates
   * @returns {Object}
   */
  getTemplates() {
    return Object.entries(PROMPT_TEMPLATES).map(([key, value]) => ({
      id: key,
      name: value.name,
      description: value.description
    }));
  }

  /**
   * Generate a prompt with context
   * @param {string} templateId - Template identifier
   * @param {Object} options - Additional options
   * @returns {string} Generated prompt
   */
  generatePrompt(templateId, options = {}) {
    const template = PROMPT_TEMPLATES[templateId];
    if (!template) {
      throw new Error(`Unknown template: ${templateId}`);
    }

    const project = state.get('currentProject');
    const selectedNodeId = state.get('ui.selectedNodeId');
    const selectedNode = selectedNodeId ? state.getNode(selectedNodeId) : null;

    // Gather context
    const context = {
      programType: project?.metadata?.programType || 'TVET',
      qualification: project?.metadata?.tesdaQualification || project?.metadata?.title || 'Qualification',
      ncLevel: project?.metadata?.ncLevel || 'NC II',
      institution: project?.metadata?.institution || '',
      unitTitle: this.getParentUnitTitle(selectedNodeId) || 'Unit',
      sectionTitle: selectedNode?.title || 'Section',
      documentType: this.getDocumentTypeLabel(selectedNode?.type) || 'Document',
      selectedContent: options.selectedContent || selectedNode?.content || '',
      customInstructions: options.customInstructions || ''
    };

    // Replace placeholders in template
    let prompt = template.template;
    for (const [key, value] of Object.entries(context)) {
      prompt = prompt.replace(new RegExp(`{${key}}`, 'g'), value);
    }

    // Clean up the content (strip HTML for prompt)
    prompt = this.cleanContentForPrompt(prompt);

    // Save to history
    this.addToHistory(templateId, prompt);

    return prompt;
  }

  /**
   * Get parent unit title
   * @param {string} nodeId
   * @returns {string|null}
   */
  getParentUnitTitle(nodeId) {
    if (!nodeId) return null;

    const project = state.get('currentProject');
    if (!project?.structure) return null;

    const findParentUnit = (node, targetId, parent = null) => {
      if (node.id === targetId) {
        return parent?.type === 'unit' ? parent.title : null;
      }

      if (node.children) {
        for (const child of node.children) {
          const result = findParentUnit(child, targetId, node.type === 'unit' ? node : parent);
          if (result !== undefined) return result;
        }
      }

      return undefined;
    };

    return findParentUnit(project.structure, nodeId) || null;
  }

  /**
   * Get human-readable document type label
   * @param {string} type
   * @returns {string}
   */
  getDocumentTypeLabel(type) {
    const labels = {
      'information': 'Information Sheet',
      'self-check': 'Self-Check',
      'answer-key': 'Answer Key',
      'task': 'Task Sheet',
      'operation': 'Operation Sheet',
      'job': 'Job Sheet',
      'performance-criteria': 'Performance Criteria Checklist',
      'assessment': 'Assessment',
      'unit': 'Unit of Competency',
      'section': 'Section',
      'preliminary': 'Preliminary Section',
      'reference': 'References'
    };

    return labels[type] || 'Document';
  }

  /**
   * Clean HTML content for use in prompt
   * @param {string} content
   * @returns {string}
   */
  cleanContentForPrompt(content) {
    if (!content) return '';

    // Create temporary element to parse HTML
    const temp = document.createElement('div');
    temp.innerHTML = content;

    // Get text content
    let text = temp.textContent || temp.innerText || '';

    // Clean up whitespace
    text = text
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();

    return text;
  }

  /**
   * Add prompt to history
   * @param {string} templateId
   * @param {string} prompt
   */
  addToHistory(templateId, prompt) {
    this.promptHistory.unshift({
      id: Date.now(),
      templateId,
      prompt,
      timestamp: new Date().toISOString()
    });

    // Limit history size
    if (this.promptHistory.length > this.maxHistory) {
      this.promptHistory = this.promptHistory.slice(0, this.maxHistory);
    }

    // Also save to project if available
    const project = state.get('currentProject');
    if (project) {
      if (!project.aiPromptHistory) {
        project.aiPromptHistory = [];
      }
      project.aiPromptHistory.unshift({
        templateId,
        timestamp: new Date().toISOString(),
        sectionId: state.get('ui.selectedNodeId')
      });
      state.markDirty();
    }
  }

  /**
   * Get prompt history
   * @returns {Array}
   */
  getHistory() {
    return this.promptHistory;
  }

  /**
   * Copy text to clipboard
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      
      try {
        document.execCommand('copy');
        return true;
      } catch (e) {
        console.error('Copy failed:', e);
        return false;
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  /**
   * Get suggested templates based on section type
   * @param {string} sectionType
   * @returns {Array}
   */
  getSuggestedTemplates(sectionType) {
    const suggestions = {
      'information': ['expand', 'simplify', 'objectives', 'introduction'],
      'self-check': ['selfCheck', 'assessment'],
      'task': ['procedure', 'rubric'],
      'operation': ['operationSheet', 'procedure'],
      'job': ['jobSheet', 'rubric'],
      'performance-criteria': ['rubric'],
      'assessment': ['assessment', 'rubric'],
      'unit': ['objectives', 'introduction']
    };

    const suggested = suggestions[sectionType] || ['expand', 'simplify'];
    
    return suggested.map(id => ({
      id,
      ...PROMPT_TEMPLATES[id]
    }));
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const aiAssistant = new AIAssistant();

// ============================================================================
// EXPORTS
// ============================================================================

export { aiAssistant, AIAssistant, PROMPT_TEMPLATES };
export default aiAssistant;
