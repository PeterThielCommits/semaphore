import type { ArmSide } from '../recognition/errorTypes'

export const strings = {
  app: {
    eyebrow: 'SEMAPHORE',
    title: 'Ваше тело — это клавиатура.',
    intro: 'Превратите движения тела в команды с помощью камеры. Видео остаётся на этом устройстве.',
    cameraNote: 'Только камера. Ничего устанавливать не нужно.',
    alphabetNotice: 'Демонстрационный алфавит направлений · 6 готовых пар · не полная историческая таблица',
    startCamera: 'Включить камеру',
    startMission: 'Начать миссию',
    quickPractice: 'Быстрая практика',
    back: 'Назад',
  },
  audio: {
    mute: 'Выключить звук',
    unmute: 'Включить звук',
  },
  tutorial: {
    eyebrow: 'КРАТКОЕ ОБУЧЕНИЕ',
    title: 'Три правила чёткого сигнала',
    intro: 'Мы распознаём точки тела, а не записываем видео. Поза-призрак показывает точное направление для каждой буквы.',
    steps: [
      { title: 'Повторите подсвеченную позу.', detail: 'Совместите обе руки с направлениями позы-призрака.' },
      { title: 'Не двигайтесь.', detail: 'Сигнал фиксируется, когда тело замирает.' },
      { title: 'Исправьте указанную ошибку и повторите.', detail: 'Достаточно выполнить одну конкретную подсказку.' },
    ],
    start: 'Начать миссию',
    skip: 'Пропустить обучение',
  },
  calibration: {
    eyebrow: 'КАЛИБРОВКА · 5–10 СЕКУНД',
    title: 'Сначала покажите, как будете играть',
    intro: 'Встаньте лицом к камере, отойдите так, чтобы верхняя часть тела помещалась в кадре, и поднимите обе руки. Не двигайтесь, пока мы проверяем кадр.',
    continue: 'Перейти к обучению',
  },
  mission: {
    selectTitle: 'Выберите сигнальную миссию',
    target: 'Цель',
    message: 'Сообщение',
    emptyMessage: 'Ждём первый сигнал',
    sendPrompt: 'Слово готово. Поднимите обе руки и замрите, чтобы отправить.',
    activePrompt: 'Повторите оба направления и удерживайте позу.',
    actionLabel: 'ТЕКУЩЕЕ ДЕЙСТВИЕ',
    howToLabel: 'КАК ПРАВИЛЬНО',
    howTo: 'Совместите обе руки с подсвеченными направлениями и удерживайте позу.',
    nextAction: (symbol: string) => `Следующее движение: покажите «${symbol}».`,
    accepted: (symbol: string) => `Сигнал «${symbol}» выполнен.`,
    deletePrompt: 'Взмахните обеими поднятыми руками, чтобы удалить последний символ.',
    status: 'Статус распознавания',
    resultTitle: 'СООБЩЕНИЕ ОТПРАВЛЕНО',
    attempts: 'Действия',
    errors: 'Ошибки',
    corrections: 'Исправления',
    time: 'Время',
    score: 'Очки',
    accuracy: 'Точность',
    bestStreak: 'Лучшая серия',
    newBest: 'НОВЫЙ РЕКОРД',
    newMission: 'Новая миссия',
    chooseAgain: 'Выбрать другую миссию',
    progress: (value: string) => `Прогресс миссии: ${value}`,
    counters: 'Текущие показатели миссии',
    mission: 'МИССИЯ',
    actionsShort: 'ДЕЙСТВИЯ',
    errorsShort: 'ОШИБКИ',
    state: 'СТАТУС',
    currentTarget: 'Текущая цель миссии',
    nextSignal: 'СЛЕДУЮЩИЙ СИГНАЛ',
    targetLabel: (target: string) => `Цель: ${target}`,
    transmission: 'СООБЩЕНИЕ',
    transmissionComplete: 'ПЕРЕДАЧА ЗАВЕРШЕНА',
    difficulty: { easy: 'лёгкая', medium: 'средняя' },
    phases: {
      IDLE: 'ОЖИДАНИЕ', CALIBRATING: 'КАЛИБРОВКА', READY: 'ГОТОВО', CANDIDATE: 'СИГНАЛ НАЙДЕН',
      VALIDATING: 'ПРОВЕРКА', SUCCESS: 'УСПЕХ', ACTION: 'ДЕЙСТВИЕ', COOLDOWN: 'ПАУЗА',
      ERROR: 'ИСПРАВЛЕНИЕ', PAUSED: 'НЕТ ПОЗЫ', COMPLETE: 'ЗАВЕРШЕНО',
    },
  },
  practice: {
    title: 'БЫСТРАЯ ПРАКТИКА',
    intro: 'Тренируйте направления по одному на том же движке распознавания.',
    target: (angle: number) => `Покажите ${angle}° левой рукой`,
    next: 'Следующее направление',
    complete: 'Практика завершена',
    accepted: 'Направление удержано. Можно перейти к следующему.',
    back: 'Вернуться в начало',
    currentTarget: 'Текущая цель практики',
    targetAngle: 'ЦЕЛЕВОЙ УГОЛ',
  },
  camera: {
    title: 'Изображение с камеры',
    privacy: 'Видео обрабатывается на устройстве, не записывается и никуда не загружается.',
    retry: 'Повторить запуск камеры',
    states: {
      idle: 'Камера готова к запуску.',
      requesting: 'Ожидаем разрешение на камеру…',
      ready: 'Камера готова.',
      denied:
      'Доступ к камере заблокирован. Разрешите его в настройках сайта браузера и повторите попытку.',
      busy:
      'Камера занята или недоступна. Закройте другие приложения и вкладки с камерой, затем повторите попытку.',
      missing: 'Камера не найдена. Подключите камеру или выберите её в настройках браузера, затем повторите попытку.',
      unsupported:
      'Этот браузер не может получить доступ к камере. Откройте сайт в актуальном браузере через HTTPS или localhost и повторите попытку.',
      error: 'Не удалось запустить камеру. Проверьте подключение устройства и настройки браузера, затем повторите попытку.',
    },
  },
  pose: {
    retry: 'Повторить запуск модели позы',
    states: {
      loading: 'Загружаем локальную модель позы…',
      ready: 'Отслеживание позы активно.',
      error: 'Не удалось загрузить локальную модель позы. Проверьте файлы модели и повторите попытку.',
    },
    fps: (fps: number, delegate: string) => `Отслеживание: ${fps.toFixed(0)} FPS · режим ${delegate}`,
  },
  attempt: {
    correctThis: 'ИСПРАВЬТЕ ПОЗУ',
    reasonLabel: 'ЧТО НЕ ТАК',
    actionLabel: 'ЧТО СДЕЛАТЬ',
    retry: 'ПОПРОБУЙТЕ СНОВА',
    locked: 'ПРИНЯТО',
    lockedDetail: 'Поза удержана. Сигнал принят.',
    ready: 'Повторите направление-призрак и удерживайте позу.',
    holdProgress: 'Прогресс удержания цели',
    actions: {
      SEARCHING: 'ПОИСК',
      CORRECT_THIS: 'ИСПРАВЬТЕ ПОЗУ',
      HOLD: 'НЕ ДВИГАЙТЕСЬ',
      LOCKED: 'ПРИНЯТО',
    },
    success: 'УСПЕХ',
  },
  sandbox: {
    label: 'Камера режима ошибок',
    target: 'Диагностическая цель',
    live: 'Анализ в реальном времени · реальные точки тела',
  },
  debug: {
    label: 'Техническая панель отладки',
    title: 'ОТЛАДКА',
    model: 'модель',
    delegate: 'режим',
    visibility: 'видимость П/Л/К',
    hips: 'бёдра',
    orientation: 'ориентация',
    ratio: 'отношение',
    torso: 'корпус',
    leftArm: 'левая рука',
    rightArm: 'правая рука',
    elbow: 'локоть',
    visibilityShort: 'вид',
    left: 'левая',
    right: 'правая',
    error: 'ошибка',
    none: 'нет',
    elbowThreshold: 'порог локтя',
    hold: 'удержание',
    recordingVisibility: 'Запись видимости: 10 с…',
    recordVisibility: 'Записать видимость: 10 с',
    recordingJitter: 'Запись дрожания: 10 с…',
    recordJitter: 'Записать дрожание: 10 с',
    lock: ' ПРИНЯТО',
  },
} as const

function sideNominative(side: ArmSide): string {
  return side === 'left' ? 'Левая' : 'Правая'
}

function sideAccusative(side: ArmSide): string {
  return side === 'left' ? 'левую' : 'правую'
}

function sideInstrumental(side: ArmSide): string {
  return side === 'left' ? 'левой' : 'правой'
}

function rotationLong(deltaDeg: number): string {
  return deltaDeg > 0 ? 'по часовой стрелке' : 'против часовой стрелки'
}

function rotationShort(deltaDeg: number): string {
  return deltaDeg > 0 ? 'по часовой' : 'против часовой'
}

function approxAmount(deltaDeg: number): string {
  return `примерно на ${Math.max(5, Math.round(Math.abs(deltaDeg) / 5) * 5)}°`
}

/** Corrective hint texts (MASTER §8); numbers always come from measurements. */
export const hintMessages = {
  visibility: (side: ArmSide, measured: number, min: number) => ({
      message: `${sideNominative(side)} рука видна только на ${Math.round(measured * 100)}%.`,
      correctiveAction: `Отойди на шаг назад: видимость должна быть не меньше ${Math.round(min * 100)}%.`,
  }),
  orientation: (measured: number, min: number) => ({
      message: `Плечи видны недостаточно: ${Math.round(measured * 100)}%.`,
      correctiveAction: `Повернись грудью к камере: плечи должны быть видны не меньше ${Math.round(min * 100)}%.`,
  }),
  torsoTilt: (measuredDeg: number, maxDeg: number) => ({
      message: `Корпус наклонён на ${Math.round(Math.abs(measuredDeg))}°.`,
      correctiveAction: `Выпрями корпус: наклон не больше ${maxDeg}°.`,
  }),
  handSide: (expectedSide: ArmSide) => ({
      message: 'Поза показана не той рукой.',
      correctiveAction: `Покажи её ${sideInstrumental(expectedSide)} рукой.`,
  }),
  elbow: (side: ArmSide, measuredDeg: number, minDeg: number) => ({
      message: `${sideNominative(side)} рука согнута в локте на ${Math.round(180 - measuredDeg)}°.`,
      correctiveAction: `Выпрями ${sideAccusative(side)} руку: угол не меньше ${minDeg}°.`,
  }),
  armAngle: (side: ArmSide, measuredDeg: number, targetDeg: number, deltaDeg: number) => ({
      message: `${sideNominative(side)} рука отклонена на ${Math.round(Math.abs(deltaDeg))}° от цели ${Math.round(targetDeg)}°.`,
      correctiveAction: `Поверни ${sideAccusative(side)} руку ${rotationLong(deltaDeg)} ${approxAmount(deltaDeg)}.`,
  }),
  sectorAmbiguity: (side: ArmSide, distanceDeg: number, boundaryDeg: number, targetDeg: number, deltaDeg: number) => ({
      message: `${sideNominative(side)} рука на границе двух направлений: запас ${Math.round(distanceDeg)}° из ${boundaryDeg}°.`,
      correctiveAction: `Сдвинь ${sideAccusative(side)} руку ${rotationShort(deltaDeg)} ${approxAmount(deltaDeg)} к ${Math.round(targetDeg)}°.`,
  }),
  unstable: (speedDegPerSec: number, maxDegPerSec: number) => ({
      message: `Рука движется слишком быстро: ${Math.round(speedDegPerSec)}°/с.`,
      correctiveAction: `Замри на полсекунды: скорость не больше ${Math.round(maxDegPerSec)}°/с.`,
  }),
  rearm: (symbol: string) => ({
      message: `Сигнал «${symbol}» уже принят.`,
      correctiveAction: 'Опусти руки в нейтральную позицию и снова подними их.',
  }),
} as const
