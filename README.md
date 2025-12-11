# TVET Learning Resource Authoring System

A browser-based application for creating TESDA-compliant Competency-Based Learning Materials (CBLM) for Philippine Technical-Vocational Education and Training programs.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Platform](https://img.shields.io/badge/platform-Web-orange.svg)

## Overview

This system provides a specialized authoring environment for educators creating CBLM documents for:

- **BTLEd** (Bachelor of Technology and Livelihood Education) - per CMO 78 s. 2017
- **BTVTEd** (Bachelor of Technical-Vocational Teacher Education) - per CMO 79 s. 2017
- **TVET Tertiary** programs
- Custom institutional formats

## Features

- 📝 **Scrivener-style Interface** - Three-panel layout with document tree, editor, and properties
- 📖 **Pre-built Templates** - CMO-compliant CBLM structures for BTLEd and BTVTEd
- 🤖 **AI Writing Assistant** - Generate contextual prompts for ChatGPT/Claude
- 📚 **Reference Management** - APA 7th edition citation support
- 📷 **Image Support** - Embed images with base64 encoding
- 📄 **DOCX Export** - Export to Microsoft Word format
- 💾 **Offline Support** - Full functionality without internet (PWA)
- 🔄 **Auto-save** - Never lose your work

## Quick Start

### Option 1: Direct Use

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. No server required - runs entirely client-side

```bash
git clone https://github.com/your-repo/tvet-authoring-system.git
cd tvet-authoring-system
# Open index.html in browser
```

### Option 2: With Local Server

For full PWA functionality:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Project Structure

```
tvet-authoring-system/
├── index.html              # Main application entry point
├── manifest.json           # PWA manifest
├── service-worker.js       # Offline support
├── css/
│   ├── variables.css       # CSS custom properties (design tokens)
│   ├── reset.css           # CSS reset and base styles
│   ├── layout.css          # Three-panel layout system
│   └── components.css      # UI component styles
├── js/
│   ├── app.js              # Main application controller
│   ├── db.js               # IndexedDB wrapper
│   ├── state.js            # State management
│   ├── document-tree.js    # Tree view component
│   ├── editor.js           # Rich text editor
│   ├── project-manager.js  # Project CRUD operations
│   ├── export-docx.js      # DOCX export functionality
│   ├── ai-assistant.js     # AI prompt generation
│   ├── reference-manager.js # Bibliography management
│   └── image-manager.js    # Image handling
├── data/
│   ├── prompt-library.json # AI prompt templates
│   └── tesda-formatting.json # CBLM formatting rules
├── USER-GUIDE.md           # End-user documentation
└── README.md               # This file
```

## Technical Details

### Browser Requirements

- Chrome 80+ / Edge 80+
- Firefox 75+
- Safari 14+
- JavaScript ES6+ support
- IndexedDB support

### Dependencies

**Runtime Dependencies:** None (vanilla JavaScript)

**CDN Dependencies (loaded dynamically):**
- JSZip 3.10.1 (for DOCX export)

### Data Storage

All data is stored locally using IndexedDB:
- **Database Name:** `TVETAuthoringDB`
- **Object Stores:** `projects`, `templates`, `settings`, `autosave`

### State Management

Custom pub/sub pattern with:
- Centralized state object
- Path-based subscriptions
- Undo/redo history (50 states)
- Auto-save (30-second interval)

### DOCX Export

Documents are generated using OOXML:
- Pure JavaScript implementation
- No server required
- Preserves formatting and tables
- APA-formatted references

## Customization

### Adding Custom Templates

Edit `js/project-manager.js` to add new project structures:

```javascript
const createMyCustomStructure = (metadata) => ({
  id: 'root',
  type: 'root',
  title: metadata.title,
  children: [
    // Your custom structure here
  ]
});
```

### Modifying AI Prompts

Edit `js/ai-assistant.js` or `data/prompt-library.json`:

```javascript
const PROMPT_TEMPLATES = {
  myCustomPrompt: {
    name: 'My Custom Prompt',
    description: 'Description here',
    template: `Your template with {{variables}}`
  }
};
```

### Styling

All styles use CSS custom properties defined in `css/variables.css`:

```css
:root {
  --color-primary: #0052cc;
  --color-primary-hover: #0747a6;
  /* ... */
}
```

## API Reference

### State Management

```javascript
import state from './js/state.js';

// Get value
const project = state.get('currentProject');

// Set value
state.set('ui.selectedNodeId', 'node-123');

// Subscribe to changes
const unsubscribe = state.subscribe('currentProject', (project) => {
  console.log('Project changed:', project);
});

// Undo/Redo
state.undo();
state.redo();
```

### Project Manager

```javascript
import projectManager from './js/project-manager.js';

// Create project
const projectId = await projectManager.createProject({
  title: 'My CBLM',
  programType: 'BTVTEd',
  // ...
});

// Load project
await projectManager.loadProject(projectId);

// Export
const blob = await projectManager.exportToJSON(projectId);
```

### Database

```javascript
import db from './js/db.js';

// Initialize
await db.init();

// CRUD operations
const id = await db.createProject(projectData);
const project = await db.getProject(id);
await db.updateProject(id, updates);
await db.deleteProject(id);

// Query
const projects = await db.getAllProjects({ programType: 'BTLEd' });
```

## Development

### Building for Production

The application is ready for production use as-is. For optimization:

1. **Minify CSS/JS** using your preferred tool
2. **Update cache version** in `service-worker.js`
3. **Generate icons** from SVG templates in `manifest.json`

### Running Tests

Currently manual testing. Automated test framework can be added:

```bash
npm init
npm install --save-dev jest
npm test
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Known Issues

1. **Large images** may slow down performance - recommend < 2MB per image
2. **Safari** has limited IndexedDB quota in private browsing
3. **DOCX tables** may need adjustment in Word for complex layouts

## License

MIT License - See LICENSE file for details.

## Acknowledgments

- TESDA for CBLM standards and guidelines
- CHED for CMO 78 and CMO 79 s. 2017
- The Philippine TVET education community

## Support

For issues and feature requests, please use the GitHub issue tracker.

---

**TVET Learning Resource Authoring System** - Empowering Philippine TVET Educators
