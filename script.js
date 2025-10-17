// Select DOM elements
const previousOperandDisplay = document.querySelector('[data-previous-operand]');
const currentOperandDisplay = document.querySelector('[data-current-operand]');
const numberButtons = document.querySelectorAll('[data-number]');
const operatorButtons = document.querySelectorAll('[data-operator]');
const scientificButtons = document.querySelectorAll('[data-function]');
const controlButtons = document.querySelectorAll('[data-control]');

// Calculator state variables
let currentExpression = '';
let previousExpression = '';
let overwriteDisplay = false; // Flag to indicate if the current display should be overwritten (e.g., after '=' or 'Error')

// Function to clear all inputs and results
function clearCalculator() {
    currentExpression = '';
    previousExpression = '';
    overwriteDisplay = false;
    updateDisplay();
}

// Function to delete the last character from the current expression
function deleteLastCharacter() {
    if (currentExpression === 'Error') {
        clearCalculator(); // If error, C clears it
        return;
    }
    currentExpression = currentExpression.slice(0, -1);
    updateDisplay();
}

// Function to append a value (number, operator, function) to the current expression
function appendValue(value) {
    // If overwriteDisplay is true (meaning previous input was a result or error),
    // start a new expression unless the appended value is an operator or a parenthesis.
    if (overwriteDisplay && !isOperator(value) && value !== '(' && value !== ')') {
        currentExpression = ''; 
        overwriteDisplay = false;
    } else if (overwriteDisplay && (value === '(' || value === ')')) {
        // Allow appending parentheses to a result without clearing it first
        overwriteDisplay = false;
    } else if (overwriteDisplay && isOperator(value)) {
        // If an operator is pressed after a result, use the result as the start of a new expression
        // The `currentExpression` would already hold the result from the previous calculation,
        // so we just reset the overwrite flag.
        overwriteDisplay = false;
    }

    // Prevent multiple decimals in a single number part. This is a simplistic check.
    if (value === '.' && currentExpression.endsWith('.')) return;

    currentExpression += value;
    updateDisplay();
}

// Helper to check if a character is an operator (+, -, *, /)
function isOperator(char) {
    return ['+', '-', '*', '/'].includes(char);
}

// Function to toggle the sign of the current expression.
// It wraps the entire expression in '(-)' or removes it if already present.
function toggleSign() {
    if (currentExpression === '' || currentExpression === '0' || currentExpression === 'Error') {
        return; // Do nothing if display is empty, zero, or error
    }

    if (currentExpression.startsWith('(-') && currentExpression.endsWith(')')) {
        // Remove the outer '(-' and ')'
        currentExpression = currentExpression.substring(2, currentExpression.length - 1);
    } else {
        // Wrap the expression in '(-' and ')'
        currentExpression = `(-${currentExpression})`;
    }
    updateDisplay();
}

// Function to pre-process the expression string for JavaScript's eval()
// This replaces scientific notations and operators with their Math equivalents.
function preprocessExpression(expression) {
    let processed = expression;

    // Handle constants (π and e)
    processed = processed.replace(/π/g, 'Math.PI');
    processed = processed.replace(/e/g, 'Math.E');

    // Handle scientific functions
    // Note: Trigonometric functions in JavaScript's Math object expect arguments in radians.
    processed = processed.replace(/sqrt\(/g, 'Math.sqrt(');
    processed = processed.replace(/sin\(/g, 'Math.sin(');
    processed = processed.replace(/cos\(/g, 'Math.cos(');
    processed = processed.replace(/tan\(/g, 'Math.tan(');
    processed = processed.replace(/log\(/g, 'Math.log10('); // Base 10 logarithm
    processed = processed.replace(/ln\(/g, 'Math.log(');    // Natural logarithm (base e)

    // Handle exponentiation (replace ^ with **) for JavaScript compatibility
    processed = processed.replace(/\^/g, '**');

    return processed;
}

// Function to evaluate the current expression and display the result
function calculate() {
    if (currentExpression === '' || currentExpression === 'Error') return;

    previousExpression = currentExpression; // Move current expression to the previous operand display
    let resultValue;
    try {
        // Evaluate the pre-processed expression
        // WARNING: eval() can be a security risk if used with untrusted input.
        // For a client-side calculator where the user inputs their own expressions,
        // the risk is generally minimal to the user themselves.
        resultValue = eval(preprocessExpression(currentExpression));

        // Handle cases like NaN (e.g., sqrt(-1)) or Infinity (e.g., 1/0)
        if (isNaN(resultValue) || !isFinite(resultValue)) {
            currentExpression = 'Error';
        } else {
            // Limit floating-point precision for display purposes to avoid long decimals
            currentExpression = parseFloat(resultValue.toFixed(12)).toString();
        }
    } catch (e) {
        // Catch any syntax or runtime errors during evaluation
        currentExpression = 'Error';
    }
    overwriteDisplay = true; // Set flag to overwrite for the next input unless it's an operator or parenthesis
    updateDisplay();
}

// Function to update the display elements with current and previous expressions
function updateDisplay() {
    currentOperandDisplay.innerText = currentExpression === '' ? '0' : currentExpression;
    previousOperandDisplay.innerText = previousExpression;
}

// Add event listeners to number buttons
numberButtons.forEach(button => {
    button.addEventListener('click', () => appendValue(button.dataset.number || button.innerText));
});

// Add event listeners to operator buttons
operatorButtons.forEach(button => {
    button.addEventListener('click', () => appendValue(button.dataset.operator));
});

// Add event listeners to scientific function buttons
scientificButtons.forEach(button => {
    if (button.dataset.function === '+-') {
        button.addEventListener('click', toggleSign);
    } else if (button.dataset.function === '^') {
        // For the exponentiation symbol, append it directly
        button.addEventListener('click', () => appendValue('^'));
    } else {
        // For other scientific functions (sin, cos, log, etc.) and parentheses,
        // append the function name (with opening parenthesis if applicable)
        button.addEventListener('click', () => appendValue(button.dataset.function));
    }
});

// Add event listeners to control buttons (Clear, Delete, Equals)
controlButtons.forEach(button => {
    switch (button.dataset.control) {
        case 'clear':
            button.addEventListener('click', clearCalculator);
            break;
        case 'delete':
            button.addEventListener('click', deleteLastCharacter);
            break;
        case 'equals':
            button.addEventListener('click', calculate);
            break;
    }
});

// Initialize display on load
updateDisplay();
