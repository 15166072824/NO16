/**
 * 表单验证模块
 * 实现联系表单的验证和提交功能
 */

const FormModule = (function() {
    'use strict';
    
    // DOM元素
    let form;
    let nameInput;
    let emailInput;
    let phoneInput;
    let messageInput;
    let submitBtn;
    
    // 配置
    const config = {
        errorClass: 'error',
        successMessageClass: 'success-message',
        validationRules: {
            name: {
                required: true,
                minLength: 2,
                maxLength: 50,
                messages: {
                    required: '请输入您的姓名',
                    minLength: '姓名至少需要2个字符',
                    maxLength: '姓名不能超过50个字符'
                }
            },
            email: {
                required: true,
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                messages: {
                    required: '请输入您的电子邮箱',
                    pattern: '请输入有效的电子邮箱地址'
                }
            },
            phone: {
                required: false,
                pattern: /^1[3-9]\d{9}$/,
                messages: {
                    pattern: '请输入有效的手机号码'
                }
            },
            message: {
                required: true,
                minLength: 10,
                maxLength: 1000,
                messages: {
                    required: '请输入您的留言内容',
                    minLength: '留言内容至少需要10个字符',
                    maxLength: '留言内容不能超过1000个字符'
                }
            }
        }
    };
    
    /**
     * 初始化模块
     */
    function init() {
        cacheDOM();
        
        if (!form) {
            return;
        }
        
        bindEvents();
    }
    
    /**
     * 缓存DOM元素
     */
    function cacheDOM() {
        form = document.getElementById('contactForm');
        nameInput = document.getElementById('name');
        emailInput = document.getElementById('email');
        phoneInput = document.getElementById('phone');
        messageInput = document.getElementById('message');
        submitBtn = form ? form.querySelector('.submit-btn') : null;
    }
    
    /**
     * 绑定事件
     */
    function bindEvents() {
        form.addEventListener('submit', handleSubmit);
        
        nameInput.addEventListener('blur', () => validateField(nameInput, 'name'));
        emailInput.addEventListener('blur', () => validateField(emailInput, 'email'));
        phoneInput.addEventListener('blur', () => validateField(phoneInput, 'phone'));
        messageInput.addEventListener('blur', () => validateField(messageInput, 'message'));
        
        nameInput.addEventListener('input', () => clearError(nameInput));
        emailInput.addEventListener('input', () => clearError(emailInput));
        phoneInput.addEventListener('input', () => clearError(phoneInput));
        messageInput.addEventListener('input', () => clearError(messageInput));
    }
    
    /**
     * 处理表单提交
     * @param {Event} e - 提交事件
     */
    function handleSubmit(e) {
        e.preventDefault();
        
        const isNameValid = validateField(nameInput, 'name');
        const isEmailValid = validateField(emailInput, 'email');
        const isPhoneValid = validateField(phoneInput, 'phone');
        const isMessageValid = validateField(messageInput, 'message');
        
        if (isNameValid && isEmailValid && isPhoneValid && isMessageValid) {
            submitForm();
        }
    }
    
    /**
     * 验证单个字段
     * @param {HTMLElement} input - 输入元素
     * @param {string} fieldName - 字段名称
     * @returns {boolean} 是否验证通过
     */
    function validateField(input, fieldName) {
        const rules = config.validationRules[fieldName];
        const value = input.value.trim();
        const errorMsg = getErrorElement(input);
        let isValid = true;
        let errorMessage = '';
        
        if (rules.required && !value) {
            isValid = false;
            errorMessage = rules.messages.required;
        } else if (value) {
            if (rules.minLength && value.length < rules.minLength) {
                isValid = false;
                errorMessage = rules.messages.minLength;
            } else if (rules.maxLength && value.length > rules.maxLength) {
                isValid = false;
                errorMessage = rules.messages.maxLength;
            } else if (rules.pattern && !rules.pattern.test(value)) {
                isValid = false;
                errorMessage = rules.messages.pattern;
            }
        }
        
        if (!isValid) {
            showError(input, errorMsg, errorMessage);
        } else {
            clearError(input);
        }
        
        return isValid;
    }
    
    /**
     * 获取错误信息元素
     * @param {HTMLElement} input - 输入元素
     * @returns {HTMLElement} 错误信息元素
     */
    function getErrorElement(input) {
        const formGroup = input.closest('.form-group');
        return formGroup ? formGroup.querySelector('.error-msg') : null;
    }
    
    /**
     * 显示错误信息
     * @param {HTMLElement} input - 输入元素
     * @param {HTMLElement} errorElement - 错误信息元素
     * @param {string} message - 错误信息
     */
    function showError(input, errorElement, message) {
        input.classList.add(config.errorClass);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }
    
    /**
     * 清除错误信息
     * @param {HTMLElement} input - 输入元素
     */
    function clearError(input) {
        const errorElement = getErrorElement(input);
        input.classList.remove(config.errorClass);
        if (errorElement) {
            errorElement.textContent = '';
        }
    }
    
    /**
     * 提交表单
     */
    function submitForm() {
        submitBtn.disabled = true;
        submitBtn.textContent = '提交中...';
        
        const formData = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            message: messageInput.value.trim()
        };
        
        console.log('表单数据:', formData);
        
        setTimeout(() => {
            showSuccessMessage('留言提交成功！我们会尽快与您联系。');
            resetForm();
            submitBtn.disabled = false;
            submitBtn.textContent = '提交留言';
        }, 1000);
    }
    
    /**
     * 显示成功消息
     * @param {string} message - 成功消息
     */
    function showSuccessMessage(message) {
        const existingSuccess = form.querySelector('.' + config.successMessageClass);
        if (existingSuccess) {
            existingSuccess.remove();
        }
        
        const successDiv = document.createElement('div');
        successDiv.className = config.successMessageClass;
        successDiv.textContent = message;
        
        form.insertBefore(successDiv, form.firstChild);
        
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }
    
    /**
     * 重置表单
     */
    function resetForm() {
        form.reset();
        
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.classList.remove(config.errorClass);
        });
        
        const errorMsgs = form.querySelectorAll('.error-msg');
        errorMsgs.forEach(msg => {
            msg.textContent = '';
        });
    }
    
    // 公开API
    return {
        init: init,
        validate: function() {
            return validateField(nameInput, 'name') &&
                   validateField(emailInput, 'email') &&
                   validateField(phoneInput, 'phone') &&
                   validateField(messageInput, 'message');
        },
        reset: resetForm
    };
})();

// 当DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    if (typeof FormModule !== 'undefined') {
        FormModule.init();
    }
});
