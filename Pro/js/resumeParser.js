/**
 * resumeParser.js
 * Handles file upload and text extraction from PDF, DOCX, and TXT.
 * Uses pdf.js and mammoth.js libraries (loaded via CDN).
 */

// Configure pdf.js worker (required by pdf.js 3.x, otherwise PDF parsing throws/fails)
if (typeof pdfjsLib !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

/**
 * Parse a file and extract text.
 * Returns a Promise that resolves with the extracted text.
 * @param {File} file - The file object to parse.
 * @param {Function} onProgress - Optional progress callback (0-100).
 */
function parseResumeFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop().toLowerCase();
    const validExts = ['pdf', 'docx', 'txt'];
    if (!validExts.includes(ext)) {
      reject(new Error('Unsupported file type. Please upload PDF, DOCX, or TXT.'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('File too large. Maximum size is 5MB.'));
      return;
    }

    if (ext === 'txt') {
      const reader = new FileReader();
      reader.onprogress = (e) => { if (e.total && onProgress) onProgress((e.loaded / e.total) * 100); };
      reader.onload = (e) => {
        if (onProgress) onProgress(100);
        resolve(e.target.result);
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsText(file);
    } else if (ext === 'pdf') {
      const reader = new FileReader();
      reader.onprogress = (e) => { if (e.total && onProgress) onProgress((e.loaded / e.total) * 50); };
      reader.onload = async (e) => {
        try {
          if (onProgress) onProgress(50);
          const arrayBuffer = e.target.result;
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const text = await page.getTextContent();
            const pageText = text.items.map(item => item.str).join(' ');
            fullText += pageText + '\n\n';
            if (onProgress) onProgress(50 + (i / pdf.numPages) * 50);
          }
          if (onProgress) onProgress(100);
          resolve(fullText.trim());
        } catch (err) {
          reject(new Error('Failed to parse PDF. Please try pasting the text.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsArrayBuffer(file);
    } else if (ext === 'docx') {
      const reader = new FileReader();
      reader.onprogress = (e) => { if (e.total && onProgress) onProgress((e.loaded / e.total) * 50); };
      reader.onload = async (e) => {
        try {
          if (onProgress) onProgress(50);
          const arrayBuffer = e.target.result;
          const result = await mammoth.extractRawText({ arrayBuffer });
          if (onProgress) onProgress(100);
          resolve(result.value);
        } catch (err) {
          reject(new Error('Failed to parse DOCX. Please try pasting the text.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsArrayBuffer(file);
    }
  });
}