// Lấy phần tử màn hình hiển thị
const display = document.getElementById('display');

// Biến trạng thái để quản lý việc nhập liệu
let currentInput = '';
let previousInput = '';
let operator = null;
let awaitingNewInput = true; // Cờ báo hiệu có nên xóa màn hình khi nhập số mới

/**
 * Kiểm tra xem chuỗi có phải là số không.
 */
function isNumber(value) {
    return !isNaN(parseFloat(value)) && isFinite(value);
}

/**
 * Thêm ký tự (số, dấu thập phân, toán tử) vào màn hình hiển thị.
 * @param {string} value Ký tự được thêm.
 */
function appendInput(value) {
    // 1. Xử lý khi bấm SỐ hoặc DẤU CHẤM
    if (isNumber(value) || value === '.') {
        if (awaitingNewInput) {
            // Nếu là số hoặc dấu chấm, đặt lại input
            currentInput = (value === '.') ? '0.' : value;
            awaitingNewInput = false;
        } else {
            // Đang nhập số hiện tại
            if (value === '.' && currentInput.includes('.')) return; // Không cho phép hai dấu chấm
            
            // Ngăn chặn nhập số 0 hàng đầu nếu chưa có dấu chấm
            if (currentInput === '0' && value !== '.') {
                currentInput = value;
            } else {
                currentInput += value;
            }
        }
    } 
    // 2. Xử lý khi bấm TOÁN TỬ
    else {
        // Nếu đã có phép tính liên tiếp (ví dụ: 10 + 5 +)
        if (previousInput && operator) {
            calculateResult();
            // Nếu calculateResult() thành công, currentInput đã là kết quả mới.
        } 
        
        // **BƯỚC SỬA LỖI ĐÃ THÊM:**
        // Nếu đã nhập số đầu tiên, lưu nó vào previousInput
        if (currentInput) { 
             previousInput = currentInput;
             // VÀ XÓA currentInput để sẵn sàng cho việc nhập số thứ hai
             currentInput = ''; 
        }

        // Gán toán tử mới và đặt trạng thái chờ nhập số thứ hai
        operator = value;
        awaitingNewInput = true;
    }
    
    // Cập nhật màn hình
    updateDisplay();
}

/**
 * Cập nhật giá trị hiển thị trên màn hình.
 */
function updateDisplay() {
    if (awaitingNewInput && operator && previousInput) {
        // Hiển thị toán tử và số trước đó nếu đang chờ input mới
        let operatorSymbol = operator;
        if (operator === '*') operatorSymbol = '×';
        if (operator === '/') operatorSymbol = '÷';
        display.value = previousInput + operatorSymbol;
    } else {
        // Hiển thị số hiện tại
        display.value = currentInput || '0';
    }
}

/**
 * Xóa màn hình hiển thị và đặt lại tất cả các biến.
 */
function clearDisplay() {
    currentInput = '';
    previousInput = '';
    operator = null;
    awaitingNewInput = true;
    display.value = '0';
}

/**
 * Xóa ký tự cuối cùng trong input hiện tại.
 */
function deleteLast() {
    if (awaitingNewInput && previousInput && !currentInput) {
        // Nếu đang chờ input mới và đã có phép tính, DEL sẽ xóa toán tử và đưa previousInput về currentInput
        currentInput = previousInput;
        previousInput = '';
        operator = null;
        awaitingNewInput = false;
    }
    
    currentInput = currentInput.slice(0, -1);
    
    if (currentInput === '') {
        currentInput = '0';
        awaitingNewInput = true;
    }
    
    updateDisplay();
}

/**
 * Thực hiện phép tính.
 */
function calculateResult() {
    // Thêm kiểm tra currentInput, vì nếu người dùng chỉ bấm 10 + = thì currentInput là rỗng
    if (!operator || !previousInput || currentInput === '') {
        return;
    }

    const num1 = parseFloat(previousInput);
    const num2 = parseFloat(currentInput);

    if (isNaN(num1) || isNaN(num2)) return;

    let result;

    try {
        switch (operator) {
            case '+':
                result = num1 + num2;
                break;
            case '-':
                result = num1 - num2;
                break;
            case '*':
                result = num1 * num2;
                break;
            case '/':
                if (num2 === 0) {
                    display.value = 'Lỗi: Chia 0';
                    clearStateAfterError();
                    return;
                }
                result = num1 / num2;
                break;
            default:
                return;
        }
    } catch (e) {
        display.value = 'Lỗi';
        clearStateAfterError();
        return;
    }
    
    // Đặt kết quả thành input hiện tại
    currentInput = String(result);
    // Xóa previousInput và operator
    previousInput = '';
    operator = null;
    // Đặt cờ để input tiếp theo bắt đầu phép tính mới
    awaitingNewInput = true; 
    
    updateDisplay();
}

/**
 * Xóa trạng thái sau khi xảy ra lỗi chia cho 0.
 */
function clearStateAfterError() {
    // Đặt lại trạng thái sau 1 giây
    setTimeout(clearDisplay, 1000);
}

// Thiết lập trạng thái ban đầu
clearDisplay();