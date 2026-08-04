/**
 * ntfy Sender - JavaScript Application
 * 
 * A clean, modular implementation following Clean Code principles.
 * Separates concerns between:
 * - Notification Service (API communication)
 * - UI Controller (DOM manipulation and event handling)
 */

'use strict';

/* ========================================
   Configuration Constants
   ======================================== */

const CONFIG = Object.freeze({
  NTFY_BASE_URL: 'https://ntfy.sh',
  TOAST_DURATION: 4000,
  ANIMATION_DELAY: 150,
});

/* ========================================
   Notification Service
   Handles all ntfy API communication
   ======================================== */

const NotificationService = {
  /**
   * Sends a push notification via the ntfy API.
   * 
   * @param {Object} notificationData - The notification payload
   * @param {string} notificationData.topic - The topic/channel to publish to (required)
   * @param {string} notificationData.message - The message body (required)
   * @param {string} [notificationData.title] - Optional notification title
   * @param {string} [notificationData.priority] - Optional priority level
   * @param {string} [notificationData.tags] - Optional comma-separated tags
   * @param {string} [notificationData.clickUrl] - Optional click-through URL
   * @returns {Promise<Response>} The fetch response
   * @throws {Error} When the request fails or returns non-2xx status
   */
  async sendNotification({ topic, message, title, priority, tags, clickUrl }) {
    const url = `${CONFIG.NTFY_BASE_URL}/${encodeURIComponent(topic)}`;
    const headers = this._buildHeaders({ title, priority, tags, clickUrl });

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: message,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed with status ${response.status}`);
    }

    return response;
  },

  /**
   * Builds the HTTP headers object for the ntfy request.
   * Only includes headers for non-empty optional values.
   * 
   * @param {Object} options - The optional header values
   * @returns {Object} Headers object for fetch
   * @private
   */
  _buildHeaders({ title, priority, tags, clickUrl }) {
    const headers = {
      'Content-Type': 'text/plain; charset=utf-8',
    };

    if (title?.trim()) {
      headers['Title'] = title.trim();
    }

    if (priority?.trim() && priority !== 'default') {
      headers['Priority'] = priority.trim();
    }

    if (tags?.trim()) {
      headers['Tags'] = tags.trim();
    }

    if (clickUrl?.trim()) {
      headers['Click'] = clickUrl.trim();
    }

    return headers;
  },
};

/* ========================================
   UI Controller
   Handles all DOM interactions and events
   ======================================== */

const UIController = {
  // DOM element references (cached for performance)
  elements: {},

  /**
   * Initializes the UI controller.
   * Caches DOM references and sets up event listeners.
   */
  init() {
    this._cacheElements();
    this._initializeMaterializeComponents();
    this._bindEventListeners();
  },

  /**
   * Caches references to DOM elements for efficient access.
   * @private
   */
  _cacheElements() {
    this.elements = {
      form: document.getElementById('notification-form'),
      topicInput: document.getElementById('topic'),
      messageInput: document.getElementById('message'),
      titleInput: document.getElementById('title'),
      prioritySelect: document.getElementById('priority'),
      tagsInput: document.getElementById('tags'),
      clickUrlInput: document.getElementById('click-url'),
      submitBtn: document.getElementById('submit-btn'),
      loadingSpinner: document.getElementById('loading-spinner'),
      advancedToggle: document.getElementById('advanced-toggle'),
      advancedOptions: document.getElementById('advanced-options'),
    };
  },

  /**
   * Initializes Materialize CSS components.
   * @private
   */
  _initializeMaterializeComponents() {
    // Initialize select dropdowns
    const selects = document.querySelectorAll('select');
    M.FormSelect.init(selects);

    // Initialize textareas for auto-resize
    const textareas = document.querySelectorAll('.materialize-textarea');
    M.CharacterCounter.init(textareas);
  },

  /**
   * Binds all event listeners.
   * @private
   */
  _bindEventListeners() {
    // Form submission
    this.elements.form.addEventListener('submit', (event) => this._handleFormSubmit(event));

    // Advanced options toggle
    this.elements.advancedToggle.addEventListener('click', () => this._toggleAdvancedOptions());

    // Real-time validation for required fields
    this.elements.topicInput.addEventListener('blur', () => this._validateField(this.elements.topicInput));
    this.elements.messageInput.addEventListener('blur', () => this._validateField(this.elements.messageInput));

    // URL validation for click URL field
    this.elements.clickUrlInput.addEventListener('blur', () => this._validateUrlField());
  },

  /**
   * Handles the form submission event.
   * @param {Event} event - The submit event
   * @private
   */
  async _handleFormSubmit(event) {
    event.preventDefault();

    if (!this._validateForm()) {
      return;
    }

    const formData = this._collectFormData();

    this._setLoadingState(true);

    try {
      await NotificationService.sendNotification(formData);
      this._showSuccessToast('Notification sent successfully!');
      this._resetForm();
    } catch (error) {
      console.error('Failed to send notification:', error);
      this._showErrorToast(this._formatErrorMessage(error));
    } finally {
      this._setLoadingState(false);
    }
  },

  /**
   * Toggles the visibility of advanced options.
   * @private
   */
  _toggleAdvancedOptions() {
    const { advancedToggle, advancedOptions } = this.elements;
    const isExpanded = advancedOptions.classList.contains('visible');

    if (isExpanded) {
      advancedOptions.classList.remove('visible');
      advancedToggle.classList.remove('expanded');
      advancedToggle.setAttribute('aria-expanded', 'false');
    } else {
      advancedOptions.classList.add('visible');
      advancedToggle.classList.add('expanded');
      advancedToggle.setAttribute('aria-expanded', 'true');
    }
  },

  /**
   * Validates the entire form.
   * @returns {boolean} True if form is valid
   * @private
   */
  _validateForm() {
    const { topicInput, messageInput } = this.elements;
    let isValid = true;

    if (!this._validateField(topicInput)) {
      isValid = false;
    }

    if (!this._validateField(messageInput)) {
      isValid = false;
    }

    if (!this._validateUrlField()) {
      isValid = false;
    }

    return isValid;
  },

  /**
   * Validates a single required field.
   * @param {HTMLInputElement|HTMLTextAreaElement} field - The field to validate
   * @returns {boolean} True if field is valid
   * @private
   */
  _validateField(field) {
    const value = field.value.trim();
    const isValid = value.length > 0;

    if (isValid) {
      field.classList.remove('invalid');
      field.classList.add('valid');
    } else if (field.required) {
      field.classList.add('invalid');
      field.classList.remove('valid');
    }

    return isValid || !field.required;
  },

  /**
   * Validates the click URL field format.
   * @returns {boolean} True if URL is valid or empty
   * @private
   */
  _validateUrlField() {
    const { clickUrlInput } = this.elements;
    const value = clickUrlInput.value.trim();

    // Empty is valid (field is optional)
    if (!value) {
      clickUrlInput.classList.remove('invalid', 'valid');
      return true;
    }

    // Validate URL format
    try {
      new URL(value);
      clickUrlInput.classList.remove('invalid');
      clickUrlInput.classList.add('valid');
      return true;
    } catch {
      clickUrlInput.classList.add('invalid');
      clickUrlInput.classList.remove('valid');
      return false;
    }
  },

  /**
   * Collects form data into a notification object.
   * @returns {Object} The notification data
   * @private
   */
  _collectFormData() {
    const { topicInput, messageInput, titleInput, prioritySelect, tagsInput, clickUrlInput } = this.elements;

    return {
      topic: topicInput.value.trim(),
      message: messageInput.value.trim(),
      title: titleInput.value.trim(),
      priority: prioritySelect.value,
      tags: tagsInput.value.trim(),
      clickUrl: clickUrlInput.value.trim(),
    };
  },

  /**
   * Sets the loading state of the submit button.
   * @param {boolean} isLoading - Whether to show loading state
   * @private
   */
  _setLoadingState(isLoading) {
    const { submitBtn, loadingSpinner } = this.elements;

    if (isLoading) {
      submitBtn.classList.add('loading', 'disabled');
      submitBtn.disabled = true;
      loadingSpinner.style.display = 'block';
    } else {
      submitBtn.classList.remove('loading', 'disabled');
      submitBtn.disabled = false;
      loadingSpinner.style.display = 'none';
    }
  },

  /**
   * Resets the form to its initial state.
   * Preserves the topic value to facilitate sending multiple messages.
   * @private
   */
  _resetForm() {
    const { form, topicInput, messageInput, titleInput, prioritySelect, tagsInput, clickUrlInput } = this.elements;

    // Preserve topic value before reset
    const preservedTopic = topicInput.value;

    // Reset form fields
    form.reset();

    // Restore topic value
    topicInput.value = preservedTopic;

    // Remove validation classes (except topic which remains valid)
    [messageInput, titleInput, tagsInput, clickUrlInput].forEach((field) => {
      field.classList.remove('valid', 'invalid');
    });

    // Re-initialize select to update its display
    M.FormSelect.init(prioritySelect);

    // Update Materialize labels (handles the floating label state)
    M.updateTextFields();
  },

  /**
   * Displays a success toast notification.
   * @param {string} message - The success message
   * @private
   */
  _showSuccessToast(message) {
    M.toast({
      html: `<i class="material-icons left">check_circle</i>${message}`,
      classes: 'success',
      displayLength: CONFIG.TOAST_DURATION,
    });
  },

  /**
   * Displays an error toast notification.
   * @param {string} message - The error message
   * @private
   */
  _showErrorToast(message) {
    M.toast({
      html: `<i class="material-icons left">error</i>${message}`,
      classes: 'error',
      displayLength: CONFIG.TOAST_DURATION,
    });
  },

  /**
   * Formats an error into a user-friendly message.
   * @param {Error} error - The error object
   * @returns {string} Formatted error message
   * @private
   */
  _formatErrorMessage(error) {
    if (error.message.includes('Failed to fetch')) {
      return 'Network error. Please check your connection.';
    }

    if (error.message.includes('404')) {
      return 'Topic not found. Please check the topic name.';
    }

    return error.message || 'An unexpected error occurred.';
  },
};

/* ========================================
   Application Initialization
   ======================================== */

/**
 * Initializes the application when DOM is ready.
 */
function initializeApp() {
  UIController.init();
}

// Wait for DOM to be fully loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  // DOM already loaded
  initializeApp();
}
