let currentExpression = '';
let previousExpression = '';
let history = [];

// DOM Elements
const display = document.getElementById('display');
const clearBtn = document.getElementById('clear');
const backspaceBtn = document.getElementById('backspace');
const equalsBtn = document.getElementById('equals');
const numberButtons = document.querySelectorAll('.btn-number');
const operatorButtons = document.querySelectorAll('.btn-operator');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

// Initialize Calculator
function init() {
    // Add event listeners to number buttons
    numberButtons.forEach(btn => {
        btn.addEventListener('click', () => handleNumberInput(btn.dataset.value));
    });

    // Add event listeners to operator buttons
    operatorButtons.forEach(btn => {
        btn.addEventListener('click', () => handleOperatorInput(btn.dataset.value));
    });

    // Clear button
    clearBtn.addEventListener('click', clearDisplay);

    // Backspace button
    backspaceBtn.addEventListener('click', handleBackspace);

    // Equals button
    equalsBtn.addEventListener('click', calculateResult);

    // Clear history button
    clearHistoryBtn.addEventListener('click', clearHistory);

    // Keyboard support
    document.addEventListener('keydown', handleKeyboardInput);

    // Load history from localStorage
    loadHistory();
}

// Handle number input
function handleNumberInput(value) {
    // Prevent multiple decimal points
    if (value === '.') {
        const lastNumber = getLastNumber(currentExpression);
        if (lastNumber.includes('.')) return;
    }

    // If display shows "0" or an error, reset it
    if (currentExpression === '0' || display.classList.contains('error')) {
        currentExpression = value === '.' ? '0.' : value;
        display.classList.remove('error');
    } else {
        currentExpression += value;
    }

    updateDisplay();
}

// Handle operator input
function handleOperatorInput(operator) {
    if (currentExpression === '' || currentExpression === '0') return;

    display.classList.remove('error');

    const lastChar = currentExpression.slice(-1);
    const operators = ['+', '-', '*', '/', '%', '^'];

    // Replace operator if last character is an operator
    if (operators.includes(lastChar)) {
        currentExpression = currentExpression.slice(0, -1) + operator;
    } else {
        currentExpression += operator;
    }

    updateDisplay();
}

// Get the last number in the expression (for decimal point validation)
function getLastNumber(expr) {
    const parts = expr.split(/[\+\-\*\/\%\^]/);
    return parts[parts.length - 1] || '';
}

// Update display
function updateDisplay() {
    // Replace operators with display-friendly symbols
    let displayText = currentExpression
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/\^/g, '^');

    display.textContent = displayText || '0';
    
    // Auto-scroll to the end
    display.scrollLeft = display.scrollWidth;
}

// Clear display
function clearDisplay() {
    currentExpression = '';
    previousExpression = '';
    updateDisplay();
    display.classList.remove('error');
}

// Backspace functionality
function handleBackspace() {
    if (currentExpression.length > 0) {
        currentExpression = currentExpression.slice(0, -1);
        updateDisplay();
        display.classList.remove('error');
    }
}

// Calculate result
function calculateResult() {
    if (!currentExpression || currentExpression === '0') return;

    try {
        previousExpression = currentExpression;

        // Handle power operator (^)
        let expression = currentExpression.replace(/\^/g, '**');

        // Validate expression
        if (!isValidExpression(expression)) {
            throw new Error('Invalid expression');
        }

        // Calculate using eval (with safety checks)
        let result = eval(expression);

        // Handle division by zero
        if (!isFinite(result)) {
            throw new Error('Cannot divide by zero');
        }

        // Round to avoid floating point errors
        result = Math.round(result * 100000000) / 100000000;

        // Add to history
        addToHistory(previousExpression, result);

        // Update display with animation
        currentExpression = result.toString();
        display.classList.add('result-animation');
        updateDisplay();

        setTimeout(() => {
            display.classList.remove('result-animation');
        }, 500);

    } catch (error) {
        // Show error
        display.textContent = 'Error';
        display.classList.add('error');
        currentExpression = '';

        setTimeout(() => {
            display.classList.remove('error');
            updateDisplay();
        }, 2000);
    }
}

// Validate expression
function isValidExpression(expr) {
    // Check for consecutive operators
    if (/[\+\-\*\/\%]{2,}/.test(expr)) return false;

    // Check if expression ends with an operator
    if (/[\+\-\*\/\%\^]$/.test(expr)) return false;

    // Check for invalid characters
    if (/[^0-9\+\-\*\/\%\^\.\(\)]/.test(expr)) return false;

    return true;
}

// Add calculation to history
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression
            .replace(/\*/g, '×')
            .replace(/\//g, '÷')
            .replace(/\^/g, '^'),
        result: result,
        timestamp: new Date().toISOString()
    };

    history.unshift(historyItem); // Add to beginning of array

    // Limit history to 20 items
    if (history.length > 20) {
        history = history.slice(0, 20);
    }

    saveHistory();
    renderHistory();
}

// Render history
function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="history-empty">No calculations yet</p>';
        return;
    }

    historyList.innerHTML = history.map(item => `
        <div class="history-item" onclick="loadFromHistory('${item.expression}', '${item.result}')">
            <span class="expression">${item.expression} =</span>
            <span class="result">${item.result}</span>
        </div>
    `).join('');
}

// Load calculation from history
function loadFromHistory(expression, result) {
    currentExpression = result.toString();
    updateDisplay();
}

// Clear history
function clearHistory() {
    if (confirm('Clear all calculation history?')) {
        history = [];
        saveHistory();
        renderHistory();
    }
}

// Save history to localStorage
function saveHistory() {
    try {
        localStorage.setItem('calculatorHistory', JSON.stringify(history));
    } catch (error) {
        console.error('Failed to save history:', error);
    }
}

// Load history from localStorage
function loadHistory() {
    try {
        const saved = localStorage.getItem('calculatorHistory');
        if (saved) {
            history = JSON.parse(saved);
            renderHistory();
        }
    } catch (error) {
        console.error('Failed to load history:', error);
        history = [];
    }
}

// Keyboard input handler
function handleKeyboardInput(event) {
    const key = event.key;

    // Prevent default for calculator keys
    if (/^[0-9\+\-\*\/\%\.\=]$/.test(key) || key === 'Enter' || key === 'Backspace' || key === 'Escape') {
        event.preventDefault();
    }

    // Numbers and decimal
    if (/^[0-9\.]$/.test(key)) {
        handleNumberInput(key);
        highlightButton(key);
    }
    // Operators
    else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '%') {
        handleOperatorInput(key);
        highlightButton(key);
    }
    // Power operator
    else if (key === '^') {
        handleOperatorInput('^');
        highlightButton('^');
    }
    // Equals
    else if (key === '=' || key === 'Enter') {
        calculateResult();
        highlightButton('=');
    }
    // Backspace
    else if (key === 'Backspace') {
        handleBackspace();
        highlightButton('backspace');
    }
    // Clear
    else if (key === 'Escape' || key.toLowerCase() === 'c') {
        clearDisplay();
        highlightButton('clear');
    }
}

// Highlight button on keyboard press
function highlightButton(key) {
    let button;

    if (key === 'backspace') {
        button = backspaceBtn;
    } else if (key === 'clear') {
        button = clearBtn;
    } else if (key === '=') {
        button = equalsBtn;
    } else {
        // Find button by data-value or text content
        button = Array.from(document.querySelectorAll('.btn')).find(btn => {
            return btn.dataset.value === key || btn.textContent === key;
        });
    }

    if (button) {
        button.classList.add('active');
        setTimeout(() => {
            button.classList.remove('active');
        }, 150);
    }
}

// Initialize calculator on page load
document.addEventListener('DOMContentLoaded', init);
