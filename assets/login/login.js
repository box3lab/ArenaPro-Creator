// This script will be run in the webview
(function() {
    const vscode = acquireVsCodeApi();

    // --- State ---
    let tokenValue = '';
    let uaValue = '';

    // --- Element Refs ---
    const loginMethodsDiv = document.querySelector('.login-methods');
    const confirmationDialogDiv = document.getElementById('confirmation-dialog');
    
    const oneClickLoginBtn = document.getElementById('one-click-login');
    const tokenLoginBtn = document.getElementById('token-login-btn');
    
    const confirmYesBtn = document.getElementById('confirm-yes');
    const confirmNoBtn = document.getElementById('confirm-no');

    const getTokenLink = document.getElementById('get-token-link');
    const getUaLink = document.getElementById('get-ua-link');

    const tokenInput = document.getElementById('token-input');
    const uaInput = document.getElementById('ua-input');
    const pasteTokenBtn = document.getElementById('paste-token-btn');
    const pasteUaBtn = document.getElementById('paste-ua-btn');
    const tokenError = document.getElementById('token-error');
    const uaError = document.getElementById('ua-error');

    // --- Functions ---
    const attemptAutoLogin = () => {
        if (tokenValue && uaValue) {
            vscode.postMessage({ command: 'token-login', token: tokenValue, ua: uaValue });
        }
    };

    const validateToken = (content) => {
        if (!content) return null;
        try {
            const parsed = JSON.parse(content);
            if (parsed && parsed.data && typeof parsed.data.token === 'string') {
                return parsed.data.token; // It's a valid JSON with a token
            }
        } catch (e) {
            // Not a JSON, let's check if it's a JWT string
            if (typeof content === 'string' && content.split('.').length === 3) {
                return content; // It's a JWT-like string
            }
        }
        return null; // Invalid format
    };

    const validateUa = (content) => {
        if (typeof content !== 'string' || content.length < 20) {
            return false; // Basic sanity check for length
        }
        // This regex checks for the presence of major browser names. It's more robust.
        const browserKeywords = /Chrome|Firefox|Safari|Edge|Edg|Opera|OPR/i;
        return browserKeywords.test(content);
    };

    const showError = (type, message) => {
        const errorEl = type === 'token' ? tokenError : uaError;
        const inputEl = type === 'token' ? tokenInput : uaInput;
        const btnEl = type === 'token' ? pasteTokenBtn : pasteUaBtn;
        const containerEl = inputEl?.closest('.paste-container');
        
        if (errorEl) errorEl.textContent = message;
        if (inputEl) inputEl.value = '';
        if (btnEl) {
            btnEl.textContent = '格式错误';
            btnEl.classList.add('pasted-error');
        }
        if (containerEl) containerEl.classList.add('has-error');

        if (type === 'token') tokenValue = ''; else uaValue = '';

        setTimeout(() => {
            if (errorEl) errorEl.textContent = '';
            if (btnEl) {
                btnEl.textContent = '粘贴';
                btnEl.classList.remove('pasted-error');
            }
            if (containerEl) containerEl.classList.remove('has-error');
        }, 2500);
    };

    // --- Event Listeners ---
    pasteTokenBtn?.addEventListener('click', () => {
        pasteTokenBtn.textContent = '正在粘贴...';
        pasteTokenBtn.classList.remove('pasted-successfully', 'pasted-error');
        tokenInput?.closest('.paste-container')?.classList.remove('has-error');
        if(tokenError) tokenError.textContent = '';
        vscode.postMessage({ command: 'read-clipboard', type: 'token' });
    });

    pasteUaBtn?.addEventListener('click', () => {
        pasteUaBtn.textContent = '正在粘贴...';
        pasteUaBtn.classList.remove('pasted-successfully', 'pasted-error');
        uaInput?.closest('.paste-container')?.classList.remove('has-error');
        if(uaError) uaError.textContent = '';
        vscode.postMessage({ command: 'read-clipboard', type: 'ua' });
    });

    window.addEventListener('message', event => {
        const message = event.data;
        if (message.command === 'clipboard-content') {
            const { type, content } = message;
            const btn = type === 'token' ? pasteTokenBtn : pasteUaBtn;
            const input = type === 'token' ? tokenInput : uaInput;
            
            if (!btn || !input) return;

            if (type === 'token') {
                const validatedToken = validateToken(content);
                if (validatedToken) {
                    tokenValue = validatedToken;
                    input.value = tokenValue;
                } else {
                    showError('token', 'Token 格式不正确');
                    return;
                }
            } else { // For UA, we now validate
                if (validateUa(content)) {
                    uaValue = content;
                    input.value = uaValue;
                } else {
                    showError('ua', 'User-Agent 格式不正确');
                    return;
                }
            }
            
            btn.textContent = '粘贴成功';
            btn.classList.add('pasted-successfully');

            setTimeout(() => {
                btn.textContent = '粘贴';
                btn.classList.remove('pasted-successfully');
            }, 1500);

            attemptAutoLogin();
        }
    });

    oneClickLoginBtn?.addEventListener('click', () => {
        vscode.postMessage({ command: 'open-external-url', url: 'https://dao3.fun/arenapro/auth' });
        if (loginMethodsDiv && confirmationDialogDiv) {
            // @ts-ignore
            loginMethodsDiv.style.display = 'none';
            // @ts-ignore
            confirmationDialogDiv.style.display = 'flex';
        }
    });

    tokenLoginBtn?.addEventListener('click', () => {
        if (!tokenValue || !uaValue) {
            vscode.postMessage({
                command: 'show-error',
                message: 'Token and User-Agent cannot be empty.'
            });
            return;
        }
        attemptAutoLogin();
    });

    confirmYesBtn?.addEventListener('click', () => {
        vscode.postMessage({ command: 'login-confirmed' });
    });

    confirmNoBtn?.addEventListener('click', () => {
        if (loginMethodsDiv && confirmationDialogDiv) {
            // @ts-ignore
            loginMethodsDiv.style.display = 'block';
            // @ts-ignore
            confirmationDialogDiv.style.display = 'none';
        }
    });

    getTokenLink?.addEventListener('click', (e) => {
        e.preventDefault();
        vscode.postMessage({ command: 'open-external-url', url: 'https://code-api-pc.dao3.fun/auth/user' });
    });

    getUaLink?.addEventListener('click', (e) => {
        e.preventDefault();
        vscode.postMessage({ command: 'open-external-url', url: 'https://passer-by.com/browser/' });
    });
}()); 