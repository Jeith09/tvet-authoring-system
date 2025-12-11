/**
 * TVET Learning Resource Authoring System
 * Image Manager Module
 * 
 * Handles image storage, compression, and embedding.
 * Images are stored as base64 within the project data.
 * 
 * @version 1.0.0
 * @license MIT
 */

import state from './state.js';

// ============================================================================
// CONSTANTS
// ============================================================================

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_DIMENSION = 1920; // Max width/height for compression
const JPEG_QUALITY = 0.85;
const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// ============================================================================
// IMAGE MANAGER CLASS
// ============================================================================

class ImageManager {
  constructor() {
    this.generateId = () => `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all images from current project
   * @returns {Array}
   */
  getImages() {
    const project = state.get('currentProject');
    return project?.images || [];
  }

  /**
   * Add image from file
   * @param {File} file
   * @returns {Promise<Object>}
   */
  async addImage(file) {
    // Validate file type
    if (!SUPPORTED_TYPES.includes(file.type)) {
      throw new Error(`Unsupported image type: ${file.type}. Supported types: JPEG, PNG, GIF, WebP`);
    }

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error(`Image too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum size: 5MB`);
    }

    const project = state.get('currentProject');
    if (!project) {
      throw new Error('No project loaded');
    }

    // Process and compress image
    const processedImage = await this.processImage(file);

    const image = {
      id: this.generateId(),
      name: file.name,
      originalName: file.name,
      type: processedImage.type,
      width: processedImage.width,
      height: processedImage.height,
      size: processedImage.size,
      data: processedImage.data,
      dateAdded: new Date().toISOString()
    };

    if (!project.images) {
      project.images = [];
    }

    project.images.push(image);
    state.markDirty();

    return image;
  }

  /**
   * Process and optionally compress image
   * @param {File} file
   * @returns {Promise<Object>}
   */
  async processImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          let { width, height } = img;
          let needsResize = false;

          // Check if resize is needed
          if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
            needsResize = true;
            if (width > height) {
              height = Math.round((height / width) * MAX_DIMENSION);
              width = MAX_DIMENSION;
            } else {
              width = Math.round((width / height) * MAX_DIMENSION);
              height = MAX_DIMENSION;
            }
          }

          // If no resize needed and file is small enough, use original
          if (!needsResize && file.size < 500 * 1024) {
            resolve({
              data: e.target.result,
              width: img.width,
              height: img.height,
              type: file.type,
              size: file.size
            });
            return;
          }

          // Create canvas for compression
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Determine output format
          const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const quality = outputType === 'image/jpeg' ? JPEG_QUALITY : undefined;

          const dataUrl = canvas.toDataURL(outputType, quality);
          const base64Size = Math.round((dataUrl.length * 3) / 4);

          resolve({
            data: dataUrl,
            width,
            height,
            type: outputType,
            size: base64Size
          });
        };

        img.onerror = () => {
          reject(new Error('Failed to load image'));
        };

        img.src = e.target.result;
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Get image by ID
   * @param {string} imageId
   * @returns {Object|null}
   */
  getImage(imageId) {
    const project = state.get('currentProject');
    return project?.images?.find(img => img.id === imageId) || null;
  }

  /**
   * Delete image
   * @param {string} imageId
   * @returns {boolean}
   */
  deleteImage(imageId) {
    const project = state.get('currentProject');
    if (!project?.images) return false;

    const index = project.images.findIndex(img => img.id === imageId);
    if (index === -1) return false;

    project.images.splice(index, 1);
    state.markDirty();
    return true;
  }

  /**
   * Rename image
   * @param {string} imageId
   * @param {string} newName
   * @returns {boolean}
   */
  renameImage(imageId, newName) {
    const image = this.getImage(imageId);
    if (!image) return false;

    image.name = newName;
    state.markDirty();
    return true;
  }

  /**
   * Get HTML for embedding image in editor
   * @param {string} imageId
   * @param {Object} options
   * @returns {string}
   */
  getEmbedHtml(imageId, options = {}) {
    const image = this.getImage(imageId);
    if (!image) return '';

    const {
      width = image.width,
      height = image.height,
      alt = image.name,
      align = 'center',
      caption = ''
    } = options;

    let html = `<figure style="text-align: ${align}; margin: 16px 0;">`;
    html += `<img src="${image.data}" alt="${this.escapeHtml(alt)}" `;
    html += `style="max-width: 100%; width: ${width}px; height: auto;" `;
    html += `data-image-id="${imageId}">`;
    
    if (caption) {
      html += `<figcaption style="font-size: 12px; color: #666; margin-top: 8px;">${this.escapeHtml(caption)}</figcaption>`;
    }
    
    html += '</figure>';

    return html;
  }

  /**
   * Get thumbnail data URL
   * @param {string} imageId
   * @param {number} maxSize
   * @returns {Promise<string>}
   */
  async getThumbnail(imageId, maxSize = 150) {
    const image = this.getImage(imageId);
    if (!image) return '';

    return new Promise((resolve) => {
      const img = new Image();
      
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height / width) * maxSize);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width / height) * maxSize);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };

      img.onerror = () => {
        resolve('');
      };

      img.src = image.data;
    });
  }

  /**
   * Get total storage used by images
   * @returns {number} Size in bytes
   */
  getTotalSize() {
    const images = this.getImages();
    return images.reduce((total, img) => total + (img.size || 0), 0);
  }

  /**
   * Format size for display
   * @param {number} bytes
   * @returns {string}
   */
  formatSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Search images by name
   * @param {string} query
   * @returns {Array}
   */
  searchImages(query) {
    const images = this.getImages();
    if (!query) return images;

    const lowerQuery = query.toLowerCase();
    return images.filter(img => 
      (img.name || '').toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Import image from URL
   * @param {string} url
   * @param {string} name
   * @returns {Promise<Object>}
   */
  async importFromUrl(url, name = '') {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch image');
      }

      const blob = await response.blob();
      
      if (!SUPPORTED_TYPES.includes(blob.type)) {
        throw new Error(`Unsupported image type: ${blob.type}`);
      }

      // Create File object from blob
      const fileName = name || url.split('/').pop() || 'imported-image';
      const file = new File([blob], fileName, { type: blob.type });

      return this.addImage(file);
    } catch (error) {
      throw new Error(`Failed to import image from URL: ${error.message}`);
    }
  }

  /**
   * Import image from clipboard
   * @returns {Promise<Object|null>}
   */
  async importFromClipboard() {
    try {
      const items = await navigator.clipboard.read();
      
      for (const item of items) {
        for (const type of item.types) {
          if (SUPPORTED_TYPES.includes(type)) {
            const blob = await item.getType(type);
            const file = new File([blob], `clipboard-${Date.now()}.${type.split('/')[1]}`, { type });
            return this.addImage(file);
          }
        }
      }
      
      return null;
    } catch (error) {
      throw new Error(`Failed to import from clipboard: ${error.message}`);
    }
  }

  /**
   * Create placeholder image
   * @param {number} width
   * @param {number} height
   * @param {string} text
   * @returns {string} Data URL
   */
  createPlaceholder(width = 400, height = 300, text = 'Image Placeholder') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#f4f5f7';
    ctx.fillRect(0, 0, width, height);
    
    // Border
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, width - 2, height - 2);
    
    // Icon (simple image icon)
    ctx.fillStyle = '#999';
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🖼️', width / 2, height / 2 - 10);
    
    // Text
    ctx.font = '14px Arial';
    ctx.fillStyle = '#666';
    ctx.fillText(text, width / 2, height / 2 + 30);
    ctx.font = '12px Arial';
    ctx.fillText(`${width} × ${height}`, width / 2, height / 2 + 50);
    
    return canvas.toDataURL('image/png');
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
   * Validate image dimensions
   * @param {File} file
   * @returns {Promise<Object>}
   */
  async validateImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const img = new Image();
        
        img.onload = () => {
          resolve({
            valid: true,
            width: img.width,
            height: img.height,
            aspectRatio: img.width / img.height
          });
        };
        
        img.onerror = () => {
          reject(new Error('Invalid image file'));
        };
        
        img.src = e.target.result;
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      
      reader.readAsDataURL(file);
    });
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

const imageManager = new ImageManager();

// ============================================================================
// EXPORTS
// ============================================================================

export { imageManager, ImageManager, SUPPORTED_TYPES, MAX_IMAGE_SIZE };
export default imageManager;
