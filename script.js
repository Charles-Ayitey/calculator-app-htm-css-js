// Access the DOM elements of the calculator
const inputBox = document.getElementById('input');
const expressionDiv = document.getElementById('expression');
const resultDiv = document.getElementById('result');
const historyToggleButton = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const historyScrim = document.getElementById('history-scrim');
const historyCloseButton = document.getElementById('history-close');

// Define expression and result variable
let expression = '';
let result = '';
let isHistoryPanelOpen = false;
let touchStartX = null;
let touchStartY = null;
let touchFromEdge = false;
let touchFromPanel = false;

// Define event handler for button clicks

const buttonClick = (event) => {
    // Get values from clicked button
    const target = event.target;
    const action = target.dataset.action;
    const value = target.dataset.value;
    // console.log(target, value, action);

    // Switch case to control the calculator
    switch (action) {
        case 'number':
            addValue(value);
            break;
        case 'clear':
            clear();
            break;
        case 'backspace':
            backspace();
            break;
        // Add the result to expression as a starting point if the expression is empty
        case 'addition':
        case 'subtraction':
        case 'multiplication':
        case 'division':
            if (expression === '' && result !== '') {
                startFromResult(value);
            } else if (expression !== '' && !isLastCharOperator()) {
                addValue(value);
            }
            break
        case 'submit':
            submit();
            break;
        case 'negate':
            negate();
            break;
        case 'mod':
            percentage();
            break;
        case 'decimal':
            decimal(value);
            break;
        case 'memory-store':
            memoryStoreValue();
            break;
        case 'memory-recall':
            memoryRecallValue();
            break;
        case 'memory-clear':
            memoryClearValue();
            break;
        case 'memory-add':
            adjustMemoryValue(1);
            break;
        case 'memory-subtract':
            adjustMemoryValue(-1);
            break;
    }

    // Update display
    updateDisplay(expression, result);
}

inputBox.addEventListener('click', buttonClick);

historyToggleButton?.addEventListener('click', () => {
    toggleHistoryPanel();
});

historyScrim?.addEventListener('click', () => {
    closeHistoryPanel();
});

historyCloseButton?.addEventListener('click', () => {
    closeHistoryPanel();
});

document.addEventListener('keyup', (event) => {
    if (event.key === 'Escape') {
        closeHistoryPanel();
    }
});

document.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1) {
        return;
    }
    const touch = event.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    const edgeThreshold = 40;
    touchFromEdge = !isHistoryPanelOpen && touchStartX > window.innerWidth - edgeThreshold;
    const panelWidth = historyPanel ? historyPanel.offsetWidth : 0;
    touchFromPanel = isHistoryPanelOpen && touchStartX > window.innerWidth - panelWidth;
});

document.addEventListener('touchend', (event) => {
    if (touchStartX === null || touchStartY === null || event.changedTouches.length !== 1) {
        resetTouchTracking();
        return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touchStartX - touch.clientX;
    const deltaY = Math.abs(touchStartY - touch.clientY);
    const swipeThreshold = 60;
    const verticalLimit = 80;

    if (!isHistoryPanelOpen && touchFromEdge && deltaX > swipeThreshold && deltaY < verticalLimit) {
        openHistoryPanel();
    } else if (
        isHistoryPanelOpen &&
        touchFromPanel &&
        touch.clientX - touchStartX > swipeThreshold &&
        deltaY < verticalLimit
    ) {
        closeHistoryPanel();
    }
    resetTouchTracking();
});

const addValue = (value) => {
    expression += value;
}

const updateDisplay = (expression, result) => {
    expressionDiv.textContent = expression;
    resultDiv.textContent = result;
}

const clear = () => {
    expression = '';
    result = '';
}

const backspace = () => {
    expression = expression.slice(0, -1);
}

const isLastCharOperator = () => {
    if (expression === '') {
        return false;
    }
    return isNaN(parseInt(expression.slice(-1)));
}

const startFromResult = (value) => {
    expression += result + value;
}

const submit = () => {
    if (expression === '') {
        return;
    }
    const completedExpression = expression;
    result = evaluateExpression();
    expression = '';
    if (result === '') {
        return;
    }
    const store = getCalculatorStore();
    if (store && typeof store.addHistoryEntry === 'function') {
        store.addHistoryEntry(completedExpression, result);
    }
}

const evaluateExpression = () => {
    if (expression === '') {
        return '';
    }
    try {
        const evalResult = eval(expression);
        return isNaN(evalResult) || !isFinite(evalResult)
            ? ''
            : evalResult < 1 
            ? parseFloat(evalResult.toFixed(10))
            : parseFloat(evalResult.toFixed(2));
    } catch (error) {
        console.error('Unable to evaluate expression', error);
        return '';
    }
}

const negate = () => {
    if (expression === '' && result !== '') {
        result = -result;
    } else if (!expression.startsWith('-') && expression !== '') {
        expression = '-' + expression;
    } else if (expression.startsWith('-')) {
        expression = expression.slice(1);
    }
}

const percentage = () => {
    if (expression !== '') {
        result = evaluateExpression();
        expression = '';
        if (!isNaN(result) && isFinite(result)) {
            result = result / 100;
        } else {
            result = '';
        }
    } else if (result !== '') {
        result = parseFloat(result / 100);
    }
}

const getCurrentOperand = () => {
    const lastOperatorIndex = Math.max(
        expression.lastIndexOf('+'),
        expression.lastIndexOf('-'),
        expression.lastIndexOf('*'),
        expression.lastIndexOf('/')
    );
    return expression.slice(lastOperatorIndex + 1);
}

const decimal = (value) => {
    if (expression.endsWith('.')) {
        return;
    }

    const currentOperand = getCurrentOperand();
    if (currentOperand.includes('.')) {
        return;
    }

    if (expression === '' || isLastCharOperator()) {
        expression += '0' + value;
    } else {
        expression += value;
    }
}

const getCalculatorStore = () => window.calculatorStore;

const setHistoryPanelAria = () => {
    const expandedValue = isHistoryPanelOpen ? 'true' : 'false';
    historyToggleButton?.setAttribute('aria-expanded', expandedValue);
    historyPanel?.setAttribute('aria-hidden', (!isHistoryPanelOpen).toString());
    historyScrim?.setAttribute('aria-hidden', (!isHistoryPanelOpen).toString());
};

const openHistoryPanel = () => {
    if (isHistoryPanelOpen) {
        return;
    }
    isHistoryPanelOpen = true;
    document.body.classList.add('history-open');
    setHistoryPanelAria();
};

const closeHistoryPanel = () => {
    if (!isHistoryPanelOpen) {
        return;
    }
    isHistoryPanelOpen = false;
    document.body.classList.remove('history-open');
    setHistoryPanelAria();
};

const toggleHistoryPanel = () => {
    if (isHistoryPanelOpen) {
        closeHistoryPanel();
    } else {
        openHistoryPanel();
    }
};

const resetTouchTracking = () => {
    touchStartX = null;
    touchStartY = null;
    touchFromEdge = false;
    touchFromPanel = false;
};

const getMemoryTargetValue = () => {
    if (expression !== '' && !isLastCharOperator()) {
        const operand = getCurrentOperand();
        const numericOperand = parseFloat(operand);
        if (!Number.isNaN(numericOperand)) {
            return numericOperand;
        }
    }
    if (result !== '') {
        const numericResult = parseFloat(result);
        if (!Number.isNaN(numericResult)) {
            return numericResult;
        }
    }
    return null;
}

const memoryStoreValue = () => {
    const store = getCalculatorStore();
    if (!store || typeof store.memoryStore !== 'function') {
        return;
    }
    const value = getMemoryTargetValue();
    if (value === null) {
        return;
    }
    store.memoryStore(value);
}

const memoryClearValue = () => {
    const store = getCalculatorStore();
    if (!store || typeof store.memoryClear !== 'function') {
        return;
    }
    store.memoryClear();
}

const memoryRecallValue = () => {
    const store = getCalculatorStore();
    if (!store || typeof store.memoryRecall !== 'function') {
        return;
    }
    const recalled = store.memoryRecall();
    if (recalled === null || recalled === undefined) {
        return;
    }
    expression = recalled.toString();
    result = '';
}

const adjustMemoryValue = (direction) => {
    const store = getCalculatorStore();
    if (!store) {
        return;
    }
    const value = getMemoryTargetValue();
    if (value === null) {
        return;
    }
    if (direction === 1 && typeof store.memoryAdd === 'function') {
        store.memoryAdd(value);
    } else if (direction === -1 && typeof store.memorySubtract === 'function') {
        store.memorySubtract(value);
    }
}

setHistoryPanelAria();