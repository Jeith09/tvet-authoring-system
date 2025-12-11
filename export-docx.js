/**
 * TVET Learning Resource Authoring System
 * DOCX Export Module
 * 
 * Exports projects to Microsoft Word format using docxtemplater.
 * Generates TESDA-compliant CBLM documents.
 * 
 * @version 1.0.0
 * @license MIT
 */

import state from './state.js';

// ============================================================================
// DOCX GENERATION USING HTML TO DOCX CONVERSION
// ============================================================================

/**
 * Convert HTML content to OOXML paragraphs
 * @param {string} html - HTML content
 * @returns {string} OOXML string
 */
function htmlToOoxml(html) {
  if (!html) return '<w:p><w:r><w:t></w:t></w:r></w:p>';
  
  // Create a temporary element to parse HTML
  const temp = document.createElement('div');
  temp.innerHTML = html;
  
  let ooxml = '';
  
  const processNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (text.trim()) {
        return `<w:t xml:space="preserve">${escapeXml(text)}</w:t>`;
      }
      return '';
    }
    
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    
    const tag = node.tagName.toLowerCase();
    let content = '';
    
    // Process children
    for (const child of node.childNodes) {
      content += processNode(child);
    }
    
    switch (tag) {
      case 'p':
        return `<w:p><w:r>${content}</w:r></w:p>`;
      
      case 'h1':
        return `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:rPr><w:b/></w:rPr>${content}</w:r></w:p>`;
      
      case 'h2':
        return `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:rPr><w:b/></w:rPr>${content}</w:r></w:p>`;
      
      case 'h3':
        return `<w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:rPr><w:b/></w:rPr>${content}</w:r></w:p>`;
      
      case 'h4':
      case 'h5':
      case 'h6':
        return `<w:p><w:pPr><w:pStyle w:val="Heading4"/></w:pPr><w:r><w:rPr><w:b/></w:rPr>${content}</w:r></w:p>`;
      
      case 'strong':
      case 'b':
        return `<w:r><w:rPr><w:b/></w:rPr>${content}</w:r>`;
      
      case 'em':
      case 'i':
        return `<w:r><w:rPr><w:i/></w:rPr>${content}</w:r>`;
      
      case 'u':
        return `<w:r><w:rPr><w:u w:val="single"/></w:rPr>${content}</w:r>`;
      
      case 'br':
        return '<w:r><w:br/></w:r>';
      
      case 'ul':
      case 'ol':
        let listItems = '';
        const isOrdered = tag === 'ol';
        let itemNum = 1;
        for (const li of node.querySelectorAll(':scope > li')) {
          const liContent = processNode(li);
          const prefix = isOrdered ? `${itemNum++}. ` : '• ';
          listItems += `<w:p><w:pPr><w:ind w:left="720"/></w:pPr><w:r><w:t>${prefix}</w:t></w:r>${liContent}</w:p>`;
        }
        return listItems;
      
      case 'li':
        return content;
      
      case 'table':
        return processTable(node);
      
      case 'div':
      case 'span':
        return content;
      
      default:
        return content ? `<w:r>${content}</w:r>` : '';
    }
  };
  
  for (const child of temp.childNodes) {
    ooxml += processNode(child);
  }
  
  // Ensure at least one paragraph
  if (!ooxml.includes('<w:p>')) {
    ooxml = `<w:p><w:r><w:t>${escapeXml(temp.textContent || '')}</w:t></w:r></w:p>`;
  }
  
  return ooxml;
}

/**
 * Process HTML table to OOXML
 * @param {Element} table
 * @returns {string}
 */
function processTable(table) {
  let xml = '<w:tbl>';
  
  // Table properties
  xml += `<w:tblPr>
    <w:tblStyle w:val="TableGrid"/>
    <w:tblW w:w="5000" w:type="pct"/>
    <w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="auto"/>
    </w:tblBorders>
  </w:tblPr>`;
  
  const rows = table.querySelectorAll('tr');
  
  for (const row of rows) {
    xml += '<w:tr>';
    const cells = row.querySelectorAll('td, th');
    
    for (const cell of cells) {
      const isHeader = cell.tagName.toLowerCase() === 'th';
      xml += '<w:tc>';
      xml += '<w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>';
      xml += '<w:p>';
      
      if (isHeader) {
        xml += '<w:pPr><w:jc w:val="center"/></w:pPr>';
        xml += `<w:r><w:rPr><w:b/></w:rPr><w:t>${escapeXml(cell.textContent)}</w:t></w:r>`;
      } else {
        xml += `<w:r><w:t>${escapeXml(cell.textContent)}</w:t></w:r>`;
      }
      
      xml += '</w:p></w:tc>';
    }
    
    xml += '</w:tr>';
  }
  
  xml += '</w:tbl>';
  xml += '<w:p/>'; // Add paragraph after table
  
  return xml;
}

/**
 * Escape XML special characters
 * @param {string} text
 * @returns {string}
 */
function escapeXml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ============================================================================
// DOCX DOCUMENT BUILDER
// ============================================================================

class DocxBuilder {
  constructor() {
    this.content = [];
    this.relationships = [];
    this.contentTypes = [];
  }

  /**
   * Add a title page
   * @param {Object} metadata
   */
  addTitlePage(metadata) {
    this.content.push(`
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="2400"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="48"/></w:rPr>
          <w:t>${escapeXml(metadata.institution || 'Institution Name')}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="480"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr>
          <w:t>COMPETENCY-BASED LEARNING MATERIAL</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="480"/></w:pPr>
        <w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
          <w:t>${escapeXml(metadata.tesdaQualification || metadata.title)}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="240"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="28"/></w:rPr>
          <w:t>${escapeXml(metadata.ncLevel || '')}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="1200"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="24"/></w:rPr>
          <w:t>Specialization: ${escapeXml(metadata.specialization || '')}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="240"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="24"/></w:rPr>
          <w:t>Program: ${escapeXml(metadata.programType || '')}</w:t>
        </w:r>
      </w:p>
      <w:p>
        <w:pPr><w:jc w:val="center"/><w:spacing w:before="960"/></w:pPr>
        <w:r><w:rPr><w:sz w:val="24"/></w:rPr>
          <w:t>Prepared by: ${escapeXml(metadata.author || '')}</w:t>
        </w:r>
      </w:p>
      <w:p><w:r><w:br w:type="page"/></w:r></w:p>
    `);
  }

  /**
   * Add table of contents placeholder
   */
  addTableOfContents() {
    this.content.push(`
      <w:p>
        <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
        <w:r><w:t>TABLE OF CONTENTS</w:t></w:r>
      </w:p>
      <w:p>
        <w:r><w:t>[Table of Contents will be generated by Microsoft Word]</w:t></w:r>
      </w:p>
      <w:p>
        <w:r><w:t>To update: Right-click here and select "Update Field" after opening in Word.</w:t></w:r>
      </w:p>
      <w:p><w:r><w:br w:type="page"/></w:r></w:p>
    `);
  }

  /**
   * Add a section with heading and content
   * @param {string} title
   * @param {string} content
   * @param {number} level
   */
  addSection(title, content, level = 1) {
    const styleMap = {
      1: 'Heading1',
      2: 'Heading2',
      3: 'Heading3',
      4: 'Heading4'
    };
    
    const style = styleMap[level] || 'Heading2';
    
    this.content.push(`
      <w:p>
        <w:pPr><w:pStyle w:val="${style}"/></w:pPr>
        <w:r><w:t>${escapeXml(title)}</w:t></w:r>
      </w:p>
    `);
    
    if (content) {
      this.content.push(htmlToOoxml(content));
    }
  }

  /**
   * Add a page break
   */
  addPageBreak() {
    this.content.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
  }

  /**
   * Add references section
   * @param {Array} references
   */
  addReferences(references) {
    if (!references || references.length === 0) return;
    
    this.content.push(`
      <w:p><w:r><w:br w:type="page"/></w:r></w:p>
      <w:p>
        <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
        <w:r><w:t>REFERENCES</w:t></w:r>
      </w:p>
    `);
    
    for (const ref of references) {
      const citation = this.formatAPACitation(ref);
      this.content.push(`
        <w:p>
          <w:pPr><w:ind w:left="720" w:hanging="720"/></w:pPr>
          <w:r><w:t>${escapeXml(citation)}</w:t></w:r>
        </w:p>
      `);
    }
  }

  /**
   * Format a reference in APA 7th edition
   * @param {Object} ref
   * @returns {string}
   */
  formatAPACitation(ref) {
    let citation = '';
    
    if (ref.authors) {
      citation += ref.authors;
    }
    
    if (ref.year) {
      citation += ` (${ref.year}).`;
    }
    
    if (ref.title) {
      citation += ` ${ref.title}.`;
    }
    
    if (ref.publisher) {
      citation += ` ${ref.publisher}.`;
    }
    
    if (ref.url) {
      citation += ` ${ref.url}`;
    }
    
    return citation;
  }

  /**
   * Build the complete document XML
   * @returns {string}
   */
  buildDocumentXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${this.content.join('\n')}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;
  }
}

// ============================================================================
// DOCX PACKAGE BUILDER (ZIP STRUCTURE)
// ============================================================================

class DocxPackage {
  constructor() {
    this.files = {};
  }

  /**
   * Add content types file
   */
  addContentTypes() {
    this.files['[Content_Types].xml'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`;
  }

  /**
   * Add relationships files
   */
  addRelationships() {
    this.files['_rels/.rels'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    this.files['word/_rels/document.xml.rels'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`;
  }

  /**
   * Add styles file
   */
  addStyles() {
    this.files['word/styles.xml'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Normal" w:default="1">
    <w:name w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      <w:sz w:val="24"/>
    </w:rPr>
    <w:pPr>
      <w:spacing w:after="200" w:line="276" w:lineRule="auto"/>
    </w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="Heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      <w:b/>
      <w:sz w:val="32"/>
      <w:color w:val="0052CC"/>
    </w:rPr>
    <w:pPr>
      <w:spacing w:before="480" w:after="240"/>
      <w:keepNext/>
      <w:outlineLvl w:val="0"/>
    </w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="Heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      <w:b/>
      <w:sz w:val="28"/>
      <w:color w:val="172B4D"/>
    </w:rPr>
    <w:pPr>
      <w:spacing w:before="360" w:after="200"/>
      <w:keepNext/>
      <w:outlineLvl w:val="1"/>
    </w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="Heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      <w:b/>
      <w:sz w:val="26"/>
    </w:rPr>
    <w:pPr>
      <w:spacing w:before="280" w:after="160"/>
      <w:keepNext/>
      <w:outlineLvl w:val="2"/>
    </w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading4">
    <w:name w:val="Heading 4"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:rPr>
      <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>
      <w:b/>
      <w:sz w:val="24"/>
    </w:rPr>
    <w:pPr>
      <w:spacing w:before="240" w:after="120"/>
      <w:keepNext/>
      <w:outlineLvl w:val="3"/>
    </w:pPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:basedOn w:val="TableNormal"/>
    <w:tblPr>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="auto"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="auto"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="auto"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="auto"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="auto"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="auto"/>
      </w:tblBorders>
    </w:tblPr>
  </w:style>
</w:styles>`;
  }

  /**
   * Add settings file
   */
  addSettings() {
    this.files['word/settings.xml'] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:zoom w:percent="100"/>
  <w:defaultTabStop w:val="720"/>
  <w:characterSpacingControl w:val="doNotCompress"/>
</w:settings>`;
  }

  /**
   * Set the main document content
   * @param {string} documentXml
   */
  setDocument(documentXml) {
    this.files['word/document.xml'] = documentXml;
  }

  /**
   * Build the DOCX file as a Blob
   * @returns {Promise<Blob>}
   */
  async build() {
    // We need to use JSZip or similar to create the ZIP file
    // For browser compatibility, we'll use a simple implementation
    
    // Load JSZip dynamically
    if (typeof JSZip === 'undefined') {
      await this.loadJSZip();
    }
    
    const zip = new JSZip();
    
    for (const [path, content] of Object.entries(this.files)) {
      zip.file(path, content);
    }
    
    return zip.generateAsync({ 
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });
  }

  /**
   * Load JSZip library dynamically
   */
  async loadJSZip() {
    return new Promise((resolve, reject) => {
      if (typeof JSZip !== 'undefined') {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load JSZip library'));
      document.head.appendChild(script);
    });
  }
}

// ============================================================================
// EXPORT FUNCTIONS
// ============================================================================

/**
 * Export the current project to DOCX
 * @param {Object} options - Export options
 * @returns {Promise<Blob>}
 */
async function exportToDocx(options = {}) {
  const project = state.get('currentProject');
  if (!project) {
    throw new Error('No project loaded');
  }

  const { includeImages = true, includeRefs = true } = options;
  
  // Build document content
  const builder = new DocxBuilder();
  
  // Add title page
  builder.addTitlePage(project.metadata);
  
  // Add table of contents
  builder.addTableOfContents();
  
  // Process document structure
  processStructure(builder, project.structure, 1);
  
  // Add references
  if (includeRefs && project.references?.length > 0) {
    builder.addReferences(project.references);
  }
  
  // Build the package
  const pkg = new DocxPackage();
  pkg.addContentTypes();
  pkg.addRelationships();
  pkg.addStyles();
  pkg.addSettings();
  pkg.setDocument(builder.buildDocumentXml());
  
  return pkg.build();
}

/**
 * Process document structure recursively
 * @param {DocxBuilder} builder
 * @param {Object} node
 * @param {number} level
 */
function processStructure(builder, node, level) {
  // Skip root node title
  if (node.type !== 'root') {
    builder.addSection(node.title, node.content, Math.min(level, 4));
  }
  
  // Process children
  if (node.children) {
    for (const child of node.children) {
      processStructure(builder, child, level + 1);
    }
  }
  
  // Add page break after units
  if (node.type === 'unit') {
    builder.addPageBreak();
  }
}

/**
 * Download the exported DOCX file
 * @param {Object} options
 */
async function downloadDocx(options = {}) {
  try {
    const blob = await exportToDocx(options);
    
    const project = state.get('currentProject');
    const filename = `${project.metadata.title || 'CBLM'}.docx`
      .replace(/[^a-z0-9\s\-_.]/gi, '')
      .replace(/\s+/g, '_');
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return { success: true, filename };
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

/**
 * Export project to JSON file
 */
async function downloadJSON() {
  const project = state.get('currentProject');
  if (!project) {
    throw new Error('No project loaded');
  }

  const exportData = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    type: 'tvet-cblm-project',
    project
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
    type: 'application/json' 
  });

  const filename = `${project.metadata.title || 'project'}.json`
    .replace(/[^a-z0-9\s\-_.]/gi, '')
    .replace(/\s+/g, '_');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { success: true, filename };
}

// ============================================================================
// EXPORTS
// ============================================================================

export { 
  exportToDocx, 
  downloadDocx, 
  downloadJSON,
  DocxBuilder, 
  DocxPackage,
  htmlToOoxml 
};
export default { exportToDocx, downloadDocx, downloadJSON };
