import { LocalNotifications } from "@capacitor/local-notifications";

export const requestNotificationPermission = async () => {
  const status = await LocalNotifications.checkPermissions();
  if (status.display === "granted") return true;

  const request = await LocalNotifications.requestPermissions();
  return request.display === "granted";
};

export const scheduleTaskReminder = async (task) => {
  if (!task.remindAt) return;

  try {
    const scheduleDate = new Date(task.remindAt);
    if (scheduleDate <= new Date()) return;

    await LocalNotifications.schedule({
      notifications: [
        {
          title: "Momento de Enfocarte 🎯",
          body: `Es hora de: ${task.text}`,
          id: task.id % 2147483647, // Ensure it fits in integer
          schedule: { at: scheduleDate },
          sound: null,
          attachments: null,
          actionTypeId: "",
          extra: null,
        },
      ],
    });
  } catch (error) {
    console.error("Error scheduling notification:", error);
  }
};

export const scheduleDailyReminder = async (enabled) => {
  // Cancel existing first
  await LocalNotifications.cancel({ notifications: [{ id: 999 }] });

  if (!enabled) return;

  try {
    const now = new Date();
    const scheduleDate = new Date();
    scheduleDate.setHours(9, 0, 0, 0);

    // If it's already past 9am, schedule for tomorrow
    if (now > scheduleDate) {
      scheduleDate.setDate(scheduleDate.getDate() + 1);
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          title: "¡Buen día! ☀️",
          body: "¿Cómo está tu batería hoy para organizar tus tareas?",
          id: 999,
          schedule: {
            at: scheduleDate,
            repeats: true,
            every: "day",
          },
        },
      ],
    });
  } catch (error) {
    console.error("Error scheduling daily reminder:", error);
  }
};
export const scheduleRechargeNotification = async (isComplete = false) => {
  try {
    const id = 1001;

    if (isComplete) {
      // First cancel the ongoing charging notification
      await LocalNotifications.cancel({ notifications: [{ id }] });
      
      // Then show the final completion notification
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title: "¡Energía recuperada! 🔋",
            body: "Estás listo para volver al flujo.",
            ongoing: false,
            importance: "high",
          },
        ],
      });
      return;
    }

    // Show a static persistent notification during the recharge process
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: "Recargando energías con ZenPulse...",
          body: "Zenny está cuidando tu descanso. Te avisaremos cuando tu batería esté al 100%.",
          ongoing: true,
          importance: "high",
          silent: true,
        },
      ],
    });
  } catch (error) {
    console.error("Error with recharge notification:", error);
  }
};

export const clearRechargeNotification = async () => {
  await LocalNotifications.cancel({ notifications: [{ id: 1001 }] });
};

export const showFocusNotification = async () => {
  try {
    const id = 1002;
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: "Modo Enfoque Activado 🎯",
          body: "Zenny está cuidando tu concentración.",
          ongoing: true,
          importance: 'high',
        },
      ],
    });
  } catch (error) {
    console.error("Error with focus notification:", error);
  }
};

export const clearFocusNotification = async () => {
  await LocalNotifications.cancel({ notifications: [{ id: 1002 }] });
};
