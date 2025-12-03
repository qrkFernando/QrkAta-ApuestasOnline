// Simple toast notification utility
// In a production app, you might want to use a library like react-hot-toast or react-toastify

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  duration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

class ToastManager {
  private container: HTMLElement | null = null;
  private toasts: Map<string, HTMLElement> = new Map();

  constructor() {
    this.createContainer();
  }

  private createContainer(): void {
    if (typeof window === 'undefined') return;

    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    this.container.className = 'fixed top-4 right-4 z-50 space-y-2';
    document.body.appendChild(this.container);
  }

  private createToast(message: string, type: ToastType, options: ToastOptions = {}): string {
    const { duration = 4000 } = options;
    const toastId = Date.now().toString() + Math.random().toString(36).substr(2, 9);

    if (!this.container) {
      this.createContainer();
    }

    const toast = document.createElement('div');
    toast.id = toastId;
    
    // Base classes
    let classes = 'flex items-center p-4 rounded-lg shadow-lg min-w-64 max-w-md transform transition-all duration-300 ease-in-out';
    
    // Type-specific styling
    switch (type) {
      case 'success':
        classes += ' bg-green-500 text-white';
        break;
      case 'error':
        classes += ' bg-red-500 text-white';
        break;
      case 'warning':
        classes += ' bg-yellow-500 text-white';
        break;
      case 'info':
      default:
        classes += ' bg-blue-500 text-white';
        break;
    }

    toast.className = classes;

    // Icon based on type
    let icon = '';
    switch (type) {
      case 'success':
        icon = '✅';
        break;
      case 'error':
        icon = '❌';
        break;
      case 'warning':
        icon = '⚠️';
        break;
      case 'info':
      default:
        icon = 'ℹ️';
        break;
    }

    toast.innerHTML = `
      <div class="flex-shrink-0 mr-3">
        <span class="text-lg">${icon}</span>
      </div>
      <div class="flex-1 text-sm font-medium">
        ${message}
      </div>
      <button class="flex-shrink-0 ml-3 hover:opacity-70 transition-opacity" onclick="this.parentElement.remove()">
        <span class="text-lg">×</span>
      </button>
    `;

    // Add animation classes
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';

    this.container?.appendChild(toast);
    this.toasts.set(toastId, toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });

    // Auto remove
    setTimeout(() => {
      this.removeToast(toastId);
    }, duration);

    return toastId;
  }

  private removeToast(toastId: string): void {
    const toast = this.toasts.get(toastId);
    if (toast) {
      // Animate out
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      
      setTimeout(() => {
        if (toast.parentElement) {
          toast.parentElement.removeChild(toast);
        }
        this.toasts.delete(toastId);
      }, 300);
    }
  }

  success(message: string, options?: ToastOptions): string {
    return this.createToast(message, 'success', options);
  }

  error(message: string, options?: ToastOptions): string {
    return this.createToast(message, 'error', options);
  }

  warning(message: string, options?: ToastOptions): string {
    return this.createToast(message, 'warning', options);
  }

  info(message: string, options?: ToastOptions): string {
    return this.createToast(message, 'info', options);
  }

  remove(toastId: string): void {
    this.removeToast(toastId);
  }

  clear(): void {
    this.toasts.forEach((_, toastId) => {
      this.removeToast(toastId);
    });
  }
}

export const toast = new ToastManager();
export default toast;