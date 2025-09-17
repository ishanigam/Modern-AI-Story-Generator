class StoryGenerator {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadSavedApiKey();
    }

    initializeElements() {
        this.promptInput = document.getElementById('prompt');
        this.genreSelect = document.getElementById('genre');
        this.toneSelect = document.getElementById('tone');
        this.lengthSelect = document.getElementById('length');
        this.keywordsInput = document.getElementById('keywords');
        this.apiKeyInput = document.getElementById('apiKey');
        this.generateBtn = document.getElementById('generateBtn');
        this.storyOutput = document.getElementById('storyOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.loadingOverlay = document.getElementById('loadingOverlay');
    }

    bindEvents() {
        this.generateBtn.addEventListener('click', () => this.generateStory());
        this.copyBtn.addEventListener('click', () => this.copyStory());
        this.downloadBtn.addEventListener('click', () => this.downloadStory());
        this.apiKeyInput.addEventListener('input', () => this.saveApiKey());
        
        // Enable Enter key to generate story
        this.promptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.generateStory();
            }
        });
    }

    saveApiKey() {
        // Use hardcoded API key instead of user input
        const apiKey = 'AIzaSyBL3bAAcb7TQuvxi07wrfg5FySjUbLCCYc';
        if (apiKey && apiKey.length > 10) {
            try {
                localStorage.setItem('gemini_api_key', apiKey);
                console.log('API key saved successfully');
            } catch (error) {
                console.warn('Could not save API key to localStorage:', error);
            }
        }
    }

    loadSavedApiKey() {
        // Always use the hardcoded API key
        const hardcodedApiKey = 'AIzaSyBL3bAAcb7TQuvxi07wrfg5FySjUbLCCYc';
        this.apiKeyInput.value = hardcodedApiKey;
        this.apiKeyInput.style.display = 'none'; // Hide the API key input
        const apiKeyLabel = document.querySelector('label[for="apiKey"]');
        if (apiKeyLabel) {
            apiKeyLabel.style.display = 'none'; // Hide the label
        }
        const helpText = this.apiKeyInput.parentNode.querySelector('.help-text');
        if (helpText) {
            helpText.style.display = 'none'; // Hide the help text
        }
        console.log('Using hardcoded API key');
    }

    validateInputs() {
        const errors = [];
        
        if (!this.promptInput.value.trim()) {
            errors.push('Please enter a story prompt');
            this.showFieldError(this.promptInput, 'Story prompt is required');
        } else {
            this.clearFieldError(this.promptInput);
        }

        // No need to validate API key since it's hardcoded
        // API key validation is handled in callGeminiAPI method

        return errors;
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // Add new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        field.parentNode.appendChild(errorDiv);
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorMessage = field.parentNode.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    buildPrompt() {
        const prompt = this.promptInput.value.trim();
        const genre = this.genreSelect.value;
        const tone = this.toneSelect.value;
        const length = this.lengthSelect.value;
        const keywords = this.keywordsInput.value.trim();

        let fullPrompt = `Write a creative and engaging story based on the following prompt: "${prompt}"`;

        if (genre) {
            fullPrompt += `\n\nGenre: ${genre}`;
        }

        if (tone) {
            const toneDescriptions = {
                'funny': 'funny, humorous, and lighthearted with witty dialogue and amusing situations',
                'dark': 'dark, mysterious, and atmospheric with suspenseful elements',
                'romantic': 'romantic, passionate, and emotionally engaging with beautiful relationships',
                'horror': 'horror, suspenseful, and spine-chilling with frightening elements',
                'dramatic': 'dramatic, emotional, and deeply moving with complex characters',
                'lighthearted': 'lighthearted, cheerful, and uplifting with positive themes',
                'epic': 'epic, heroic, and grand in scope with larger-than-life characters',
                'melancholic': 'melancholic, thoughtful, and introspective with deep emotions'
            };
            fullPrompt += `\n\nTone and Style: Make the story ${toneDescriptions[tone] || tone}.`;
        }

        const lengthDescriptions = {
            'short': '200-400 words',
            'medium': '400-800 words',
            'long': '800-1200 words'
        };
        fullPrompt += `\n\nLength: Write approximately ${lengthDescriptions[length] || lengthDescriptions['short']}.`;

        if (keywords) {
            fullPrompt += `\n\nIncorporate these keywords naturally into the story: ${keywords}`;
        }

        fullPrompt += `\n\nRequirements:
- Create vivid, descriptive scenes that immerse the reader
- Develop compelling characters with clear motivations
- Include engaging dialogue where appropriate
- Build tension and maintain reader interest throughout
- Provide a satisfying conclusion
- Use rich, evocative language that matches the chosen tone
- Make the story original and creative

Please write only the story content without any meta-commentary or explanations.`;

        return fullPrompt;
    }

    async generateStory() {
        const errors = this.validateInputs();
        if (errors.length > 0) {
            this.showNotification('Please fix the errors above', 'error');
            return;
        }

        this.showLoading(true);
        this.generateBtn.disabled = true;

        try {
            const prompt = this.buildPrompt();
            const apiKey = 'AIzaSyBL3bAAcb7TQuvxi07wrfg5FySjUbLCCYc'; // Use hardcoded API key
            
            const story = await this.callGeminiAPI(prompt, apiKey);
            this.displayStory(story);
            this.showNotification('Story generated successfully!', 'success');
            
        } catch (error) {
            console.error('Error generating story:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
            this.generateBtn.disabled = false;
        }
    }

    async callGeminiAPI(prompt, apiKey) {
        // Validate API key format
        if (!apiKey || typeof apiKey !== 'string') {
            throw new Error('API key is required and must be a valid string.');
        }
        
        // Clean the API key (remove any whitespace)
        const cleanApiKey = apiKey.trim();
        
        if (cleanApiKey.length < 10) {
            throw new Error('API key appears to be too short. Please check your Gemini API key.');
        }
        
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(cleanApiKey)}`;
        
        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.8,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            let errorData = {};
            try {
                errorData = await response.json();
            } catch (e) {
                console.warn('Could not parse error response as JSON');
            }
            
            if (response.status === 400) {
                const errorMsg = errorData.error?.message || 'Invalid request';
                if (errorMsg.toLowerCase().includes('api key')) {
                    throw new Error('Invalid API key. Please check your Gemini API key is correct and active.');
                } else {
                    throw new Error(`Bad request: ${errorMsg}. Please check your prompt and try again.`);
                }
            } else if (response.status === 401) {
                throw new Error('Unauthorized: Invalid API key. Please verify your Gemini API key.');
            } else if (response.status === 403) {
                throw new Error('API key access denied. Please verify your Gemini API key has the necessary permissions and is enabled for the Gemini API.');
            } else if (response.status === 429) {
                throw new Error('Rate limit exceeded. Please wait a moment and try again, or check your API quota.');
            } else if (response.status === 500) {
                throw new Error('Google API server error. Please try again in a few moments.');
            } else {
                const errorMsg = errorData.error?.message || 'Unknown error occurred';
                throw new Error(`API Error (${response.status}): ${errorMsg}`);
            }
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('No story content received from the API. Please try again with a different prompt.');
        }

        const story = data.candidates[0].content.parts[0].text;
        
        if (!story || story.trim().length === 0) {
            throw new Error('Empty story received. Please try again with a different prompt.');
        }

        return story.trim();
    }

    displayStory(story) {
        this.storyOutput.innerHTML = `<div class="story-content">${this.formatStory(story)}</div>`;
        this.copyBtn.style.display = 'block';
        this.downloadBtn.style.display = 'block';
    }

    formatStory(story) {
        // Basic formatting to improve readability
        return story
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/^/, '<p>')
            .replace(/$/, '</p>')
            .replace(/<p><\/p>/g, '');
    }

    showError(message) {
        this.storyOutput.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Oops! Something went wrong</h3>
                <p>${message}</p>
                <button onclick="location.reload()" class="retry-btn">
                    <i class="fas fa-redo"></i> Try Again
                </button>
            </div>
        `;
        
        // Add error state styles
        const style = document.createElement('style');
        style.textContent = `
            .error-state {
                text-align: center;
                padding: 2rem;
                color: var(--error-color);
            }
            .error-state i {
                font-size: 3rem;
                margin-bottom: 1rem;
                opacity: 0.7;
            }
            .error-state h3 {
                margin-bottom: 1rem;
                color: var(--text-primary);
            }
            .error-state p {
                margin-bottom: 1.5rem;
                color: var(--text-secondary);
            }
            .retry-btn {
                padding: 0.75rem 1.5rem;
                background: var(--primary-color);
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 500;
                transition: var(--transition);
            }
            .retry-btn:hover {
                background: var(--primary-dark);
            }
        `;
        document.head.appendChild(style);
    }

    showLoading(show) {
        this.loadingOverlay.classList.toggle('active', show);
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 2rem;
                right: 2rem;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                z-index: 1001;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                animation: slideInRight 0.3s ease-out;
                max-width: 400px;
                box-shadow: var(--card-shadow);
            }
            .notification.success {
                background: var(--success-color);
            }
            .notification.error {
                background: var(--error-color);
            }
            .notification.info {
                background: var(--primary-color);
            }
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    copyStory() {
        const storyContent = this.storyOutput.querySelector('.story-content');
        if (!storyContent) {
            this.showNotification('No story to copy', 'error');
            return;
        }

        const textContent = storyContent.innerText;
        
        navigator.clipboard.writeText(textContent).then(() => {
            this.showNotification('Story copied to clipboard!', 'success');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showNotification('Story copied to clipboard!', 'success');
        });
    }

    downloadStory() {
        const storyContent = this.storyOutput.querySelector('.story-content');
        if (!storyContent) {
            this.showNotification('No story to download', 'error');
            return;
        }

        const textContent = storyContent.innerText;
        const prompt = this.promptInput.value.trim();
        const genre = this.genreSelect.value;
        const tone = this.toneSelect.value;
        
        // Create filename based on prompt
        const filename = `story_${prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.txt`;
        
        // Create file content with metadata
        const fileContent = `Generated Story
================

Prompt: ${prompt}
${genre ? `Genre: ${genre}` : ''}
${tone ? `Tone: ${tone}` : ''}
Generated: ${new Date().toLocaleString()}

Story:
------

${textContent}

---
Generated by StoryForge AI using Google Gemini
`;

        const blob = new Blob([fileContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Story downloaded successfully!', 'success');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new StoryGenerator();
});

// Add some helpful keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to generate story
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn && !generateBtn.disabled) {
            generateBtn.click();
        }
    }
    
    // Escape to close loading overlay (emergency stop)
    if (e.key === 'Escape') {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay && loadingOverlay.classList.contains('active')) {
            loadingOverlay.classList.remove('active');
            const generateBtn = document.getElementById('generateBtn');
            if (generateBtn) {
                generateBtn.disabled = false;
            }
        }
    }
});
