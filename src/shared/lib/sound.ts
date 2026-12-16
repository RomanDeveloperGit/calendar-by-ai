let audioContext: AudioContext | null = null;

const getAudioContext = () => {
  if (typeof AudioContext === 'undefined') {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  return audioContext;
};

/**
 * Разблокировать звук: браузеры разрешают AudioContext только после
 * пользовательского жеста (клик, нажатие клавиши). Вызывается на первом
 * взаимодействии со страницей, чтобы сигнал напоминания сработал без него.
 */
export const unlockNotificationSound = () => {
  try {
    const context = getAudioContext();

    if (context && context.state === 'suspended') {
      void context.resume();
    }
  } catch {
    // Звук недоступен — уведомление всё равно показывается.
  }
};

/**
 * Короткий мягкий сигнал уведомления на Web Audio API: без файлов и без сети.
 * Браузер может заблокировать звук, пока пользователь не взаимодействовал
 * со страницей, — это нормально, ошибка проглатывается.
 */
export const playNotificationSound = () => {
  try {
    const context = getAudioContext();

    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      void context.resume();
    }

    const startAt = context.currentTime;
    const notes = [
      { frequency: 880, at: startAt, duration: 0.18 },
      { frequency: 1174.66, at: startAt + 0.16, duration: 0.24 },
    ];

    const gain = context.createGain();

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.02);
    gain.gain.setValueAtTime(0.16, startAt + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.46);
    gain.connect(context.destination);

    for (const note of notes) {
      const oscillator = context.createOscillator();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(note.frequency, note.at);
      oscillator.connect(gain);

      oscillator.start(note.at);
      oscillator.stop(note.at + note.duration);
    }
  } catch {
    // Звук недоступен — уведомление всё равно показывается.
  }
};
