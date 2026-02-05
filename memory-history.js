(() => {
    const HISTORY_KEY = 'calculator.history';
    const MEMORY_KEY = 'calculator.memory';
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

    let history = [];
    let memoryValue = null;

    const getHistoryList = () => document.getElementById('history-list');
    const getMemoryIndicator = () => document.getElementById('memory-indicator');
    const getHistoryClearButton = () => document.getElementById('history-clear');

    const loadHistory = () => {
        const stored = localStorage.getItem(HISTORY_KEY);
        if (!stored) {
            return [];
        }
        try {
            const parsed = JSON.parse(stored);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Unable to parse history from localStorage', error);
            return [];
        }
    };

    const loadMemory = () => {
        const stored = localStorage.getItem(MEMORY_KEY);
        if (stored === null) {
            return null;
        }
        const parsed = parseFloat(stored);
        return Number.isNaN(parsed) ? null : parsed;
    };

    const persistHistory = () => {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    };

    const persistMemory = () => {
        if (memoryValue === null) {
            localStorage.removeItem(MEMORY_KEY);
            return;
        }
        localStorage.setItem(MEMORY_KEY, memoryValue.toString());
    };

    const pruneHistory = () => {
        const cutoff = Date.now() - WEEK_MS;
        const filtered = history.filter((entry) => entry.timestamp >= cutoff);
        if (filtered.length !== history.length) {
            history = filtered;
            persistHistory();
        }
    };

    const renderHistory = () => {
        const list = getHistoryList();
        if (!list) {
            return;
        }

        list.innerHTML = '';
        if (!history.length) {
            const emptyState = document.createElement('li');
            emptyState.className = 'history-item';
            emptyState.textContent = 'No history in the last 7 days';
            list.appendChild(emptyState);
            return;
        }

        history
            .slice()
            .sort((a, b) => b.timestamp - a.timestamp)
            .forEach((entry) => {
                const item = document.createElement('li');
                item.className = 'history-item';

                const expressionSpan = document.createElement('span');
                expressionSpan.className = 'history-expression';
                expressionSpan.textContent = `${entry.expression} =`;

                const resultSpan = document.createElement('span');
                resultSpan.className = 'history-result';
                resultSpan.textContent = entry.result;

                const timestamp = document.createElement('span');
                timestamp.className = 'history-timestamp';
                timestamp.textContent = new Date(entry.timestamp).toLocaleString();

                const detailsWrapper = document.createElement('div');
                detailsWrapper.appendChild(expressionSpan);
                detailsWrapper.appendChild(resultSpan);
                detailsWrapper.appendChild(timestamp);

                item.appendChild(detailsWrapper);
                list.appendChild(item);
            });
    };

    const renderMemoryIndicator = () => {
        const indicator = getMemoryIndicator();
        if (!indicator) {
            return;
        }
        indicator.textContent = memoryValue === null ? '' : `M: ${memoryValue}`;
    };

    const addHistoryEntry = (expression, result) => {
        if (!expression || result === '') {
            return;
        }
        history.push({ expression, result, timestamp: Date.now() });
        pruneHistory();
        persistHistory();
        renderHistory();
    };

    const clearHistory = () => {
        history = [];
        persistHistory();
        renderHistory();
    };

    const memoryStore = (value) => {
        if (value === null || value === undefined) {
            return;
        }
        const numeric = Number(value);
        if (Number.isNaN(numeric)) {
            return;
        }
        memoryValue = numeric;
        persistMemory();
        renderMemoryIndicator();
    };

    const memoryAdd = (value) => {
        const numeric = Number(value);
        if (Number.isNaN(numeric)) {
            return;
        }
        memoryValue = (memoryValue ?? 0) + numeric;
        persistMemory();
        renderMemoryIndicator();
    };

    const memorySubtract = (value) => {
        const numeric = Number(value);
        if (Number.isNaN(numeric)) {
            return;
        }
        memoryValue = (memoryValue ?? 0) - numeric;
        persistMemory();
        renderMemoryIndicator();
    };

    const memoryClear = () => {
        memoryValue = null;
        persistMemory();
        renderMemoryIndicator();
    };

    const memoryRecall = () => memoryValue;

    document.addEventListener('DOMContentLoaded', () => {
        history = loadHistory();
        memoryValue = loadMemory();
        pruneHistory();
        renderHistory();
        renderMemoryIndicator();

        const clearButton = getHistoryClearButton();
        if (clearButton) {
            clearButton.addEventListener('click', () => {
                clearHistory();
            });
        }
    });

    window.calculatorStore = {
        addHistoryEntry,
        clearHistory,
        getHistory: () => history.slice(),
        memoryStore,
        memoryRecall,
        memoryAdd,
        memorySubtract,
        memoryClear,
    };
})();
