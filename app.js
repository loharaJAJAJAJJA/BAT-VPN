const splash = document.getElementById('splash');
const app = document.getElementById('app');
const loadingBar = document.getElementById('loadingBar');
const connectBtn = document.getElementById('connectBtn');
const statusText = document.getElementById('statusText');
const selectedServerText = document.getElementById('selectedServer');
const trialInfo = document.getElementById('trialInfo');
const startTrialBtn = document.getElementById('startTrialBtn');

const TRIAL_DAYS = 5;
const STORAGE_KEYS = {
  trialStart: 'batvpn_trial_start',
  planEnd: 'batvpn_plan_end',
  planName: 'batvpn_plan_name'
};

const planDays = {
  '1m': 30,
  '6m': 180,
  '12m': 365
};

let connected = false;

function now() {
  return new Date().getTime();
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('ru-RU');
}

function getTrialEnd() {
  const start = Number(localStorage.getItem(STORAGE_KEYS.trialStart));
  if (!start) return null;
  return start + TRIAL_DAYS * 24 * 60 * 60 * 1000;
}

function hasActiveSubscription() {
  const planEnd = Number(localStorage.getItem(STORAGE_KEYS.planEnd));
  return planEnd && planEnd > now();
}

function hasActiveTrial() {
  const trialEnd = getTrialEnd();
  return trialEnd && trialEnd > now();
}

function canUseVpn() {
  return hasActiveTrial() || hasActiveSubscription();
}

function updateAccessUI() {
  const trialEnd = getTrialEnd();
  const planEnd = Number(localStorage.getItem(STORAGE_KEYS.planEnd));
  const planName = localStorage.getItem(STORAGE_KEYS.planName);

  if (hasActiveTrial()) {
    trialInfo.textContent = `Пробный режим активен до ${formatDate(trialEnd)}.`;
  } else if (trialEnd) {
    trialInfo.textContent = 'Пробный режим закончился. Для доступа нужен тариф.';
  } else {
    trialInfo.textContent = 'Пробный режим не активирован.';
  }

  if (hasActiveSubscription()) {
    statusText.textContent = `Статус: активна подписка (${planName}) до ${formatDate(planEnd)}`;
  } else if (!hasActiveTrial()) {
    statusText.textContent = 'Статус: доступ заблокирован (нет активного тарифа)';
  }

  connectBtn.disabled = !canUseVpn();
}

function connectToggle() {
  if (!canUseVpn()) {
    alert('Доступ к VPN закрыт. Оформите подписку.');
    return;
  }

  connected = !connected;
  statusText.textContent = connected ? 'Статус: подключено ✅' : 'Статус: отключено';
  connectBtn.textContent = connected ? 'Отключить ⏹️' : 'Подключить ▶️';
}

function startTrial() {
  const hasStartedTrial = localStorage.getItem(STORAGE_KEYS.trialStart);
  if (hasStartedTrial) {
    alert('Пробный режим уже был активирован ранее.');
    return;
  }
  localStorage.setItem(STORAGE_KEYS.trialStart, String(now()));
  updateAccessUI();
}

function buyPlan(code) {
  const days = planDays[code];
  localStorage.setItem(STORAGE_KEYS.planEnd, String(now() + days * 24 * 60 * 60 * 1000));
  localStorage.setItem(STORAGE_KEYS.planName, code === '1m' ? '1 месяц' : code === '6m' ? '6 месяцев' : '1 год');
  alert('Тариф активирован (демо). Для реальной оплаты подключите Telegram Payments/ЮKassa на backend.');
  updateAccessUI();
}

function setupServerSelect() {
  document.querySelectorAll('input[name="server"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      selectedServerText.textContent = `Текущий сервер: ${radio.value}`;
    });
  });
}

function runSplashAnimation() {
  let progress = 0;
  const timer = setInterval(() => {
    progress += 8;
    loadingBar.style.width = `${Math.min(progress, 100)}%`;
    if (progress >= 100) {
      clearInterval(timer);
      splash.classList.add('hidden');
      app.classList.remove('hidden');
    }
  }, 120);
}

window.addEventListener('DOMContentLoaded', () => {
  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.expand();
    window.Telegram.WebApp.ready();
  }

  connectBtn.addEventListener('click', connectToggle);
  startTrialBtn.addEventListener('click', startTrial);
  document.querySelectorAll('.plan-btn').forEach((button) => {
    button.addEventListener('click', () => buyPlan(button.dataset.plan));
  });

  setupServerSelect();
  updateAccessUI();
  runSplashAnimation();
});
