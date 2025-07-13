(function () {
    const vscode = acquireVsCodeApi();

    const updateCheckStatus = (checkId, { status, text, action }) => {
        const checkElement = document.getElementById(checkId);
        const statusTextElement = document.getElementById(checkId.replace('check-', '') + '-status');
        const actionElement = checkElement.querySelector('.check-action');

        if (!checkElement || !statusTextElement) return;

        // Update status class for the entire list item
        checkElement.classList.remove('status-success', 'status-error');
        if (status) {
            checkElement.classList.add(`status-${status}`);
        }

        // Update status text
        if (text) {
            statusTextElement.textContent = text;
        }

        // Show/hide action button
        if (actionElement) {
            if (action === 'show') {
                actionElement.style.display = 'block';
            } else if (action === 'hide') {
                actionElement.style.display = 'none';
            }
        }
    };

    window.addEventListener('message', event => {
        const message = event.data;
        if (message.command === 'update-status') {
            for (const [checkId, data] of Object.entries(message.statuses)) {
                updateCheckStatus(checkId, data);
            }
        }
    });

    // Add event listeners for buttons
    document.getElementById('open-folder-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'open-folder' });
    });
    document.getElementById('login-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'login' });
    });
    document.getElementById('create-project-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'create-project' });
    });
    document.getElementById('install-deps-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'install-dependencies' });
    });
    document.getElementById('link-map-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'link-map' });
    });
    document.getElementById('start-hmr-btn')?.addEventListener('click', () => {
        vscode.postMessage({ command: 'start-hmr' });
    });

    document.getElementById('help-doc-link')?.addEventListener('click', () => {
        vscode.postMessage({ 
            command: 'open-url', 
            url: 'https://docs.box3lab.com/arenapro/' 
        });
    });

    document.getElementById('qq-group-link')?.addEventListener('click', () => {
        vscode.postMessage({ 
            command: 'open-url', 
            url: 'https://qm.qq.com/cgi-bin/qm/qr?authKey=LteV6YzMX0xKmrQSp8%2BaNi6YUdonwyVMc44npCKlNymwnoWVZBmG5Y4S4N9RwxEP&k=JeZQYLLnherYW6pGlbODkErutSmbkzr-&noverify=0' 
        });
    });

}()); 