// AI Playground Frontend Application
class AIPlayground {
    constructor() {
        this.currentUser = null;
        this.token = localStorage.getItem('token');
        this.currentSkill = 'conversation';
        this.baseURL = 'http://localhost:5000/api';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.updateSkillDisplay();
    }

    setupEventListeners() {
        // Auth form listeners
        document.getElementById('loginFormElement').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerFormElement').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('showRegister').addEventListener('click', () => this.showRegisterForm());
        document.getElementById('showLogin').addEventListener('click', () => this.showLoginForm());
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // Skill selector listeners
        document.getElementById('skillSelector').addEventListener('change', (e) => this.switchSkill(e.target.value));
        document.querySelectorAll('.skill-card').forEach(card => {
            card.addEventListener('click', () => this.switchSkill(card.dataset.skill));
        });

        // Conversation Analysis listeners
        this.setupConversationListeners();
        
        // Image Analysis listeners
        this.setupImageListeners();
        
        // Document Summary listeners
        this.setupDocumentListeners();
    }

    setupConversationListeners() {
        const uploadZone = document.getElementById('audioUploadZone');
        const fileInput = document.getElementById('audioFileInput');
        
        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e, uploadZone));
        uploadZone.addEventListener('dragleave', (e) => this.handleDragLeave(e, uploadZone));
        uploadZone.addEventListener('drop', (e) => this.handleAudioDrop(e, uploadZone));
        
        fileInput.addEventListener('change', (e) => this.handleAudioSelect(e.target.files[0]));
        document.getElementById('analyzeAudioBtn').addEventListener('click', () => this.analyzeAudio());
        document.getElementById('resetAudioBtn').addEventListener('click', () => this.resetAudio());
    }

    setupImageListeners() {
        const uploadZone = document.getElementById('imageUploadZone');
        const fileInput = document.getElementById('imageFileInput');
        
        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e, uploadZone));
        uploadZone.addEventListener('dragleave', (e) => this.handleDragLeave(e, uploadZone));
        uploadZone.addEventListener('drop', (e) => this.handleImageDrop(e, uploadZone));
        
        fileInput.addEventListener('change', (e) => this.handleImageSelect(e.target.files[0]));
        document.getElementById('analyzeImageBtn').addEventListener('click', () => this.analyzeImage());
        document.getElementById('resetImageBtn').addEventListener('click', () => this.resetImage());
    }

    setupDocumentListeners() {
        const fileUploadZone = document.getElementById('documentFileUpload');
        const fileInput = document.getElementById('documentFileInput');
        
        document.getElementById('fileInputBtn').addEventListener('click', () => this.showDocumentFileUpload());
        document.getElementById('urlInputBtn').addEventListener('click', () => this.showDocumentUrlInput());
        
        fileUploadZone.addEventListener('click', () => fileInput.click());
        fileUploadZone.addEventListener('dragover', (e) => this.handleDragOver(e, fileUploadZone));
        fileUploadZone.addEventListener('dragleave', (e) => this.handleDragLeave(e, fileUploadZone));
        fileUploadZone.addEventListener('drop', (e) => this.handleDocumentDrop(e, fileUploadZone));
        
        fileInput.addEventListener('change', (e) => this.handleDocumentSelect(e.target.files[0]));
        document.getElementById('urlInput').addEventListener('input', (e) => this.handleUrlInput(e.target.value));
        document.getElementById('analyzeDocumentBtn').addEventListener('click', () => this.analyzeDocument());
        document.getElementById('resetDocumentBtn').addEventListener('click', () => this.resetDocument());
    }

    // Authentication methods
    async checkAuthStatus() {
        if (this.token) {
            try {
                const response = await fetch(`${this.baseURL}/auth/verify`, {
                    headers: { 'Authorization': `Bearer ${this.token}` }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    this.currentUser = data.user;
                    this.showDashboard();
                } else {
                    this.handleLogout();
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                this.handleLogout();
            }
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        this.setLoading('login', true);
        
        try {
            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('token', this.token);
                this.showToast('Login successful!', 'success');
                this.showDashboard();
            } else {
                this.showToast(data.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please try again.', 'error');
        }
        
        this.setLoading('login', false);
    }

    async handleRegister(e) {
        e.preventDefault();
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        
        this.setLoading('register', true);
        
        try {
            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('token', this.token);
                this.showToast('Registration successful!', 'success');
                this.showDashboard();
            } else {
                this.showToast(data.error || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showToast('Registration failed. Please try again.', 'error');
        }
        
        this.setLoading('register', false);
    }

    handleLogout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('token');
        this.showAuthSection();
        this.showToast('Logged out successfully', 'info');
    }

    // UI methods
    showAuthSection() {
        document.getElementById('authSection').classList.remove('hidden');
        document.getElementById('dashboardSection').classList.add('hidden');
        document.getElementById('userInfo').classList.add('hidden');
    }

    showDashboard() {
        document.getElementById('authSection').classList.add('hidden');
        document.getElementById('dashboardSection').classList.remove('hidden');
        document.getElementById('userInfo').classList.remove('hidden');
        document.getElementById('welcomeText').textContent = `Welcome, ${this.currentUser.username}!`;
    }

    showLoginForm() {
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('registerForm').classList.add('hidden');
    }

    showRegisterForm() {
        document.getElementById('loginForm').classList.add('hidden');
        document.getElementById('registerForm').classList.remove('hidden');
    }

    setLoading(type, loading) {
        const btnText = document.getElementById(`${type}BtnText`);
        const spinner = document.getElementById(`${type}Spinner`);
        
        if (loading) {
            btnText.classList.add('hidden');
            spinner.classList.remove('hidden');
        } else {
            btnText.classList.remove('hidden');
            spinner.classList.add('hidden');
        }
    }

    // Skill switching
    switchSkill(skillId) {
        this.currentSkill = skillId;
        document.getElementById('skillSelector').value = skillId;
        
        // Update skill cards
        document.querySelectorAll('.skill-card').forEach(card => {
            if (card.dataset.skill === skillId) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
        
        this.updateSkillDisplay();
    }

    updateSkillDisplay() {
        // Hide all skill sections
        document.getElementById('conversationSkill').classList.add('hidden');
        document.getElementById('imageSkill').classList.add('hidden');
        document.getElementById('documentSkill').classList.add('hidden');
        
        // Show current skill section
        document.getElementById(`${this.currentSkill}Skill`).classList.remove('hidden');
    }

    // File handling methods
    handleDragOver(e, zone) {
        e.preventDefault();
        zone.classList.add('active');
    }

    handleDragLeave(e, zone) {
        e.preventDefault();
        zone.classList.remove('active');
    }

    handleAudioDrop(e, zone) {
        e.preventDefault();
        zone.classList.remove('active');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleAudioSelect(files[0]);
        }
    }

    handleImageDrop(e, zone) {
        e.preventDefault();
        zone.classList.remove('active');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleImageSelect(files[0]);
        }
    }

    handleDocumentDrop(e, zone) {
        e.preventDefault();
        zone.classList.remove('active');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleDocumentSelect(files[0]);
        }
    }

    handleAudioSelect(file) {
        if (file && file.type.startsWith('audio/')) {
            this.selectedAudioFile = file;
            document.getElementById('analyzeAudioBtn').disabled = false;
            document.getElementById('resetAudioBtn').classList.remove('hidden');
            this.showToast(`Audio file selected: ${file.name}`, 'success');
        } else {
            this.showToast('Please select a valid audio file', 'error');
        }
    }

    handleImageSelect(file) {
        if (file && file.type.startsWith('image/')) {
            this.selectedImageFile = file;
            document.getElementById('analyzeImageBtn').disabled = false;
            document.getElementById('resetImageBtn').classList.remove('hidden');
            
            // Show preview
            const reader = new FileReader();
            reader.onload = (e) => {
                document.getElementById('previewImg').src = e.target.result;
                document.getElementById('imagePreview').classList.remove('hidden');
            };
            reader.readAsDataURL(file);
            
            this.showToast(`Image file selected: ${file.name}`, 'success');
        } else {
            this.showToast('Please select a valid image file', 'error');
        }
    }

    handleDocumentSelect(file) {
        const validTypes = ['.pdf', '.doc', '.docx', '.txt', '.rtf'];
        const fileExt = '.' + file.name.split('.').pop().toLowerCase();
        
        if (validTypes.includes(fileExt)) {
            this.selectedDocumentFile = file;
            this.selectedDocumentUrl = null;
            document.getElementById('analyzeDocumentBtn').disabled = false;
            document.getElementById('resetDocumentBtn').classList.remove('hidden');
            this.showToast(`Document file selected: ${file.name}`, 'success');
        } else {
            this.showToast('Please select a valid document file (PDF, DOC, DOCX, TXT, RTF)', 'error');
        }
    }

    handleUrlInput(url) {
        if (url.trim()) {
            this.selectedDocumentUrl = url.trim();
            this.selectedDocumentFile = null;
            document.getElementById('analyzeDocumentBtn').disabled = false;
            document.getElementById('resetDocumentBtn').classList.remove('hidden');
        } else {
            document.getElementById('analyzeDocumentBtn').disabled = true;
        }
    }

    // Document input type switching
    showDocumentFileUpload() {
        document.getElementById('documentFileUpload').classList.remove('hidden');
        document.getElementById('documentUrlInput').classList.add('hidden');
        document.getElementById('fileInputBtn').classList.remove('btn-secondary');
        document.getElementById('fileInputBtn').classList.add('btn-primary');
        document.getElementById('urlInputBtn').classList.remove('btn-primary');
        document.getElementById('urlInputBtn').classList.add('btn-secondary');
    }

    showDocumentUrlInput() {
        document.getElementById('documentFileUpload').classList.add('hidden');
        document.getElementById('documentUrlInput').classList.remove('hidden');
        document.getElementById('fileInputBtn').classList.remove('btn-primary');
        document.getElementById('fileInputBtn').classList.add('btn-secondary');
        document.getElementById('urlInputBtn').classList.remove('btn-secondary');
        document.getElementById('urlInputBtn').classList.add('btn-primary');
    }

    // Analysis methods
    async analyzeAudio() {
        if (!this.selectedAudioFile) return;
        
        const formData = new FormData();
        formData.append('audio', this.selectedAudioFile);
        
        try {
            this.showToast('Analyzing audio...', 'info');
            const response = await fetch(`${this.baseURL}/conversation/analyze`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${this.token}` },
                body: formData
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.displayAudioResults(data.data);
                this.showToast('Audio analysis completed!', 'success');
            } else {
                this.showToast(data.message || 'Audio analysis failed', 'error');
            }
        } catch (error) {
            console.error('Audio analysis error:', error);
            this.showToast('Audio analysis failed. Please try again.', 'error');
        }
    }

    async analyzeImage() {
        if (!this.selectedImageFile) return;
        
        const formData = new FormData();
        formData.append('image', this.selectedImageFile);
        formData.append('analysisType', 'detailed');
        
        try {
            this.showToast('Analyzing image...', 'info');
            const response = await fetch(`${this.baseURL}/image/analyze`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${this.token}` },
                body: formData
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.displayImageResults(data.data);
                this.showToast('Image analysis completed!', 'success');
            } else {
                this.showToast(data.message || 'Image analysis failed', 'error');
            }
        } catch (error) {
            console.error('Image analysis error:', error);
            this.showToast('Image analysis failed. Please try again.', 'error');
        }
    }

    async analyzeDocument() {
        try {
            this.showToast('Analyzing document...', 'info');
            let response;
            
            if (this.selectedDocumentFile) {
                const formData = new FormData();
                formData.append('document', this.selectedDocumentFile);
                formData.append('summaryLength', document.getElementById('summaryLength').value);
                
                response = await fetch(`${this.baseURL}/document/analyze`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${this.token}` },
                    body: formData
                });
            } else if (this.selectedDocumentUrl) {
                response = await fetch(`${this.baseURL}/document/url`, {
                    method: 'POST',
                    headers: { 
                        'Authorization': `Bearer ${this.token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        url: this.selectedDocumentUrl,
                        summaryLength: document.getElementById('summaryLength').value
                    })
                });
            }
            
            const data = await response.json();
            
            if (response.ok) {
                this.displayDocumentResults(data.data);
                this.showToast('Document analysis completed!', 'success');
            } else {
                this.showToast(data.message || 'Document analysis failed', 'error');
            }
        } catch (error) {
            console.error('Document analysis error:', error);
            this.showToast('Document analysis failed. Please try again.', 'error');
        }
    }

    // Results display methods
    displayAudioResults(results) {
        document.getElementById('transcriptContent').textContent = results.transcription || 'No transcription available';
        
        const diarizationContent = document.getElementById('diarizationContent');
        if (results.segments && results.segments.length > 0) {
            diarizationContent.innerHTML = results.segments.map(segment => `
                <div class="border-l-4 border-gray-300 pl-4 mb-3">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-sm font-medium px-2 py-1 rounded-full ${
                            segment.speaker === 'Speaker_1' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'
                        }">${segment.speaker}</span>
                        <span class="text-xs text-gray-500">${segment.start?.toFixed(1)}s - ${segment.end?.toFixed(1)}s</span>
                    </div>
                    <p class="text-gray-700 text-sm">${segment.text}</p>
                </div>
            `).join('');
        } else {
            diarizationContent.innerHTML = '<p class="text-gray-500 italic">No diarization data available</p>';
        }
        
        document.getElementById('summaryContent').textContent = results.summary || 
            `Audio analysis completed. The conversation contains ${results.speakers || 2} speakers with ${results.segments?.length || 0} distinct segments.`;
        
        document.getElementById('audioResults').classList.remove('hidden');
    }

    displayImageResults(results) {
        document.getElementById('imageDescription').textContent = results.description;
        
        if (results.objects && results.objects.length > 0) {
            document.getElementById('objectsList').innerHTML = results.objects.map(obj => 
                `<div class="flex items-center space-x-2 text-blue-700 text-sm"><span class="w-2 h-2 bg-blue-400 rounded-full"></span><span>${obj}</span></div>`
            ).join('');
            document.getElementById('objectsSection').classList.remove('hidden');
        }
        
        if (results.colors && results.colors.length > 0) {
            document.getElementById('colorsList').innerHTML = results.colors.map(color => 
                `<div class="flex items-center space-x-2 text-purple-700 text-sm"><span class="w-2 h-2 bg-purple-400 rounded-full"></span><span>${color}</span></div>`
            ).join('');
            document.getElementById('colorsSection').classList.remove('hidden');
        }
        
        document.getElementById('imageResults').classList.remove('hidden');
    }

    displayDocumentResults(results) {
        document.getElementById('documentSummary').textContent = results.summary;
        
        const keyPointsContainer = document.getElementById('keyPoints');
        if (results.keyPoints && results.keyPoints.length > 0) {
            keyPointsContainer.innerHTML = results.keyPoints.map((point, index) => `
                <div class="flex items-start space-x-3">
                    <span class="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium">${index + 1}</span>
                    <p class="text-gray-700 text-sm">${point}</p>
                </div>
            `).join('');
        } else {
            keyPointsContainer.innerHTML = '<p class="text-gray-500 italic">No key points extracted</p>';
        }
        
        document.getElementById('documentResults').classList.remove('hidden');
    }

    // Reset methods
    resetAudio() {
        this.selectedAudioFile = null;
        document.getElementById('audioFileInput').value = '';
        document.getElementById('analyzeAudioBtn').disabled = true;
        document.getElementById('resetAudioBtn').classList.add('hidden');
        document.getElementById('audioResults').classList.add('hidden');
    }

    resetImage() {
        this.selectedImageFile = null;
        document.getElementById('imageFileInput').value = '';
        document.getElementById('analyzeImageBtn').disabled = true;
        document.getElementById('resetImageBtn').classList.add('hidden');
        document.getElementById('imageResults').classList.add('hidden');
        document.getElementById('imagePreview').classList.add('hidden');
        document.getElementById('objectsSection').classList.add('hidden');
        document.getElementById('colorsSection').classList.add('hidden');
    }

    resetDocument() {
        this.selectedDocumentFile = null;
        this.selectedDocumentUrl = null;
        document.getElementById('documentFileInput').value = '';
        document.getElementById('urlInput').value = '';
        document.getElementById('analyzeDocumentBtn').disabled = true;
        document.getElementById('resetDocumentBtn').classList.add('hidden');
        document.getElementById('documentResults').classList.add('hidden');
    }

    // Toast notifications
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
            warning: 'bg-yellow-500'
        };
        
        toast.className = `${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-x-full`;
        toast.textContent = message;
        
        document.getElementById('toastContainer').appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.classList.remove('translate-x-full');
        }, 100);
        
        // Remove after 5 seconds
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 5000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new AIPlayground();
});
