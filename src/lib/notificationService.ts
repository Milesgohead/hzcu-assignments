interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
}

class NotificationService {
  private permission: NotificationPermission = 'default';
  private static instance: NotificationService;
  private hasRequested = false;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  getPermission(): NotificationPermission {
    return this.permission;
  }

  hasPermission(): boolean {
    return this.permission === 'granted';
  }

  isDenied(): boolean {
    return this.permission === 'denied';
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('浏览器不支持通知功能');
      return false;
    }

    if (this.hasRequested && this.permission !== 'default') {
      return this.permission === 'granted';
    }

    try {
      this.permission = await Notification.requestPermission();
      this.hasRequested = true;
      return this.permission === 'granted';
    } catch (err) {
      console.error('请求通知权限失败:', err);
      return false;
    }
  }

  async send(payload: NotificationPayload): Promise<boolean> {
    if (!this.hasPermission()) {
      return false;
    }

    try {
      const notification = new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/favicon.ico',
        tag: payload.tag || 'assignment-notification',
        requireInteraction: true,
        badge: '/favicon.ico',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // 3秒后自动关闭
      setTimeout(() => notification.close(), 8000);
      return true;
    } catch (err) {
      console.error('发送通知失败:', err);
      return false;
    }
  }

  async sendAssignmentAlert(course: string, title: string, deadline: string): Promise<boolean> {
    return this.send({
      title: `📝 新作业提醒：${course}`,
      body: `${title}\n截止：${deadline}`,
      tag: `assignment-${course}-${title}`,
    });
  }

  async sendDeadlineWarning(course: string, title: string, hoursLeft: number): Promise<boolean> {
    return this.send({
      title: `⏰ 作业即将截止：${course}`,
      body: `${title}\n还剩 ${Math.floor(hoursLeft)} 小时！`,
      tag: `deadline-${course}-${title}`,
    });
  }
}

export const notificationService = NotificationService.getInstance();
export default notificationService;
