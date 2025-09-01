// Advanced Export System for InfoCanvas AI
// Supports multiple formats: PNG, PDF, SVG, and high-resolution exports

class ExportSystem {
    constructor() {
        this.supportedFormats = ['png', 'pdf', 'svg', 'jpg'];
        this.qualitySettings = {
            standard: { scale: 1, quality: 0.8 },
            high: { scale: 2, quality: 0.9 },
            ultra: { scale: 3, quality: 1.0 }
        };
    }

    // Main export function
    async exportInfographic(imageUrl, format = 'png', quality = 'high', options = {}) {
        try {
            switch (format.toLowerCase()) {
                case 'png':
                    return await this.exportAsPNG(imageUrl, quality, options);
                case 'jpg':
                case 'jpeg':
                    return await this.exportAsJPEG(imageUrl, quality, options);
                case 'pdf':
                    return await this.exportAsPDF(imageUrl, quality, options);
                case 'svg':
                    return await this.exportAsSVG(imageUrl, options);
                default:
                    throw new Error(`Unsupported format: ${format}`);
            }
        } catch (error) {
            console.error('Export error:', error);
            throw new Error(`Failed to export as ${format}: ${error.message}`);
        }
    }

    // Export as high-quality PNG
    async exportAsPNG(imageUrl, quality = 'high', options = {}) {
        const canvas = await this.createCanvasFromImage(imageUrl, quality);
        
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    const filename = options.filename || `infographic-${Date.now()}.png`;
                    this.downloadBlob(blob, filename);
                    resolve({ success: true, format: 'png', filename });
                } else {
                    reject(new Error('Failed to create PNG blob'));
                }
            }, 'image/png');
        });
    }

    // Export as JPEG
    async exportAsJPEG(imageUrl, quality = 'high', options = {}) {
        const canvas = await this.createCanvasFromImage(imageUrl, quality);
        const qualityValue = this.qualitySettings[quality]?.quality || 0.9;
        
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    const filename = options.filename || `infographic-${Date.now()}.jpg`;
                    this.downloadBlob(blob, filename);
                    resolve({ success: true, format: 'jpg', filename });
                } else {
                    reject(new Error('Failed to create JPEG blob'));
                }
            }, 'image/jpeg', qualityValue);
        });
    }

    // Export as PDF using jsPDF
    async exportAsPDF(imageUrl, quality = 'high', options = {}) {
        // Check if jsPDF is available
        if (typeof window.jsPDF === 'undefined') {
            throw new Error('PDF export requires jsPDF library. Please include it in your HTML.');
        }

        const canvas = await this.createCanvasFromImage(imageUrl, quality);
        const imgData = canvas.toDataURL('image/png');
        
        // Calculate PDF dimensions
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const aspectRatio = imgHeight / imgWidth;
        
        // Standard A4 size in mm
        const pdfWidth = options.pdfWidth || 210;
        const pdfHeight = options.pdfHeight || pdfWidth * aspectRatio;
        
        const pdf = new window.jsPDF({
            orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
            unit: 'mm',
            format: [pdfWidth, pdfHeight]
        });

        // Add title if provided
        if (options.title) {
            pdf.setFontSize(16);
            pdf.text(options.title, 10, 15);
            pdf.addImage(imgData, 'PNG', 10, 25, pdfWidth - 20, pdfHeight - 35);
        } else {
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        }

        // Add metadata
        pdf.setProperties({
            title: options.title || 'InfoCanvas AI Infographic',
            subject: 'Generated Infographic',
            author: 'InfoCanvas AI',
            creator: 'InfoCanvas AI Export System'
        });

        const filename = options.filename || `infographic-${Date.now()}.pdf`;
        pdf.save(filename);
        
        return { success: true, format: 'pdf', filename };
    }

    // Export as SVG (placeholder - would need server-side conversion for full SVG)
    async exportAsSVG(imageUrl, options = {}) {
        // For now, we'll create an SVG that embeds the PNG
        // In a full implementation, you'd want to convert the actual graphics to SVG paths
        
        const canvas = await this.createCanvasFromImage(imageUrl, 'high');
        const imgData = canvas.toDataURL('image/png');
        
        const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${canvas.width}" height="${canvas.height}" xmlns="http://www.w3.org/2000/svg">
    <title>${options.title || 'InfoCanvas AI Infographic'}</title>
    <image href="${imgData}" width="${canvas.width}" height="${canvas.height}"/>
</svg>`;

        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const filename = options.filename || `infographic-${Date.now()}.svg`;
        this.downloadBlob(blob, filename);
        
        return { success: true, format: 'svg', filename };
    }

    // Create canvas from image with quality scaling
    async createCanvasFromImage(imageUrl, quality = 'high') {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                const scale = this.qualitySettings[quality]?.scale || 1;
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                
                // Enable high-quality scaling
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                
                // Draw image with scaling
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                resolve(canvas);
            };
            
            img.onerror = () => {
                reject(new Error('Failed to load image for export'));
            };
            
            img.src = imageUrl;
        });
    }

    // Download blob as file
    downloadBlob(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    // Get export options for UI
    getExportOptions() {
        return {
            formats: [
                { value: 'png', label: '🖼️ PNG (High Quality)', description: 'Best for web and presentations' },
                { value: 'jpg', label: '📷 JPEG (Compressed)', description: 'Smaller file size, good for sharing' },
                { value: 'pdf', label: '📄 PDF (Print Ready)', description: 'Perfect for printing and documents' },
                { value: 'svg', label: '🎨 SVG (Vector)', description: 'Scalable vector format' }
            ],
            qualities: [
                { value: 'standard', label: '📱 Standard (1x)', description: 'Good for web viewing' },
                { value: 'high', label: '🖥️ High (2x)', description: 'Great for presentations' },
                { value: 'ultra', label: '🖨️ Ultra (3x)', description: 'Best for printing' }
            ]
        };
    }

    // Batch export multiple formats
    async batchExport(imageUrl, formats = ['png', 'pdf'], quality = 'high', options = {}) {
        const results = [];
        
        for (const format of formats) {
            try {
                const result = await this.exportInfographic(imageUrl, format, quality, {
                    ...options,
                    filename: options.filename ? 
                        options.filename.replace(/\.[^/.]+$/, `.${format}`) : 
                        undefined
                });
                results.push(result);
            } catch (error) {
                results.push({ success: false, format, error: error.message });
            }
        }
        
        return results;
    }

    // Create export preview
    createExportPreview(imageUrl, format, quality) {
        return new Promise(async (resolve) => {
            try {
                const canvas = await this.createCanvasFromImage(imageUrl, quality);
                const previewUrl = canvas.toDataURL('image/png', 0.7);
                const fileSize = this.estimateFileSize(canvas, format, quality);
                
                resolve({
                    previewUrl,
                    dimensions: { width: canvas.width, height: canvas.height },
                    estimatedSize: fileSize,
                    format: format.toUpperCase()
                });
            } catch (error) {
                resolve({ error: error.message });
            }
        });
    }

    // Estimate file size
    estimateFileSize(canvas, format, quality) {
        const pixels = canvas.width * canvas.height;
        const qualityMultiplier = this.qualitySettings[quality]?.quality || 0.8;
        
        let bytesPerPixel;
        switch (format.toLowerCase()) {
            case 'png':
                bytesPerPixel = 4; // RGBA
                break;
            case 'jpg':
            case 'jpeg':
                bytesPerPixel = 3 * qualityMultiplier; // RGB with compression
                break;
            case 'pdf':
                bytesPerPixel = 4 * 1.2; // PNG embedded in PDF
                break;
            case 'svg':
                bytesPerPixel = 0.5; // Much smaller for vector
                break;
            default:
                bytesPerPixel = 3;
        }
        
        const estimatedBytes = pixels * bytesPerPixel;
        return this.formatFileSize(estimatedBytes);
    }

    // Format file size for display
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Validate export parameters
    validateExportParams(format, quality, options = {}) {
        const errors = [];
        
        if (!this.supportedFormats.includes(format.toLowerCase())) {
            errors.push(`Unsupported format: ${format}`);
        }
        
        if (!this.qualitySettings[quality]) {
            errors.push(`Invalid quality setting: ${quality}`);
        }
        
        if (options.filename && !/^[a-zA-Z0-9._-]+$/.test(options.filename.replace(/\.[^/.]+$/, ''))) {
            errors.push('Invalid filename characters');
        }
        
        return errors;
    }
}

// Export for use in main application
window.ExportSystem = ExportSystem;
