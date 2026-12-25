import { d } from '../../i18n';

export const text = {
  archive: d({ en: 'Private archive', sv: 'Privat arkiv', ru: 'Личный архив' }),
  linkDevices: d({ en: 'Link devices', sv: 'Länka enheter', ru: 'Связать устройства' }),
  explain: d({
    en: 'Games save to your private server archive after each turn. Link another device with a one-time code.',
    sv: 'Spelen sparas i ditt privata serverarkiv efter varje drag. Länka en annan enhet med en engångskod.',
    ru: 'После каждого хода игры сохраняются в личном архиве на сервере. Подключите другое устройство одноразовым кодом.',
  }),
  currentMoves: d({ en: 'Current moves', sv: 'Aktuella drag', ru: 'Текущие ходы' }),
  refresh: d({ en: 'Refresh', sv: 'Uppdatera', ru: 'Обновить' }),
  noGames: d({
    en: 'Play a turn to start your first recording.',
    sv: 'Spela ett drag så sparas din första match.',
    ru: 'Сыграйте ход, чтобы начать запись.',
  }),
  pending: d({ en: 'Pending sync', sv: 'Väntar på synkning', ru: 'Ожидают синхронизации' }),
  syncing: d({ en: 'Syncing', sv: 'Synkar', ru: 'Синхронизация' }),
  synced: d({ en: 'Synced', sv: 'Synkat', ru: 'Синхронизировано' }),
  rules: d({ en: 'Rules', sv: 'Regler', ru: 'Правила' }),
  loading: d({ en: 'Loading replay…', sv: 'Hämtar repris…', ru: 'Загружаем повтор…' }),
  lostReplay: d({
    en: 'Replay unavailable. The player may have withdrawn it.',
    sv: 'Reprisen är inte tillgänglig. Spelaren kan ha tagit bort den.',
    ru: 'Повтор недоступен. Возможно, игрок его скрыл.',
  }),
  backToLeaderboard: d({ en: 'Back to leaderboard', sv: 'Till topplistan', ru: 'К рейтингу' }),
};
export const deviceText = {
  intro: d({
    en: 'Use a code only on a device you control. A linked device can read the entire archive and share or remove scores. Your API key and room access are never transferred.',
    sv: 'Använd bara koden på en egen enhet. Den får tillgång till hela arkivet och kan dela eller ta bort resultat. API-nyckel och rumstillgång överförs aldrig.',
    ru: 'Используйте код только на своём устройстве. Оно получит доступ ко всем записям и сможет публиковать или убирать результаты. Ключ API и доступ в комнату не передаются.',
  }),
  linked: d({
    en: 'Linked to another archive',
    sv: 'Länkad till ett annat arkiv',
    ru: 'Подключён другой архив',
  }),
  original: d({
    en: 'On your original device',
    sv: 'På din ursprungliga enhet',
    ru: 'На исходном устройстве',
  }),
  createCode: d({
    en: 'Generate one-time code',
    sv: 'Skapa engångskod',
    ru: 'Создать одноразовый код',
  }),
  privateCode: d({
    en: 'Private · One use · 10 minutes',
    sv: 'Privat · Engångskod · 10 minuter',
    ru: 'Личный код · Один раз · 10 минут',
  }),
  other: d({ en: 'On another device', sv: 'På en annan enhet', ru: 'На другом устройстве' }),
  switches: d({
    en: 'Linking switches archives. This device’s original games stay separate and return when you disconnect. Keep the original browser data to retain access.',
    sv: 'Länkning byter arkiv. Enhetens egna spel hålls åtskilda och visas igen när du kopplar från. Behåll ursprungswebbläsarens data för fortsatt tillgång.',
    ru: 'При подключении меняется архив. Игры этого устройства останутся отдельно и вернутся после отключения. Сохраните данные исходного браузера для доступа.',
  }),
  disconnect: d({ en: 'Disconnect device', sv: 'Koppla från enheten', ru: 'Отключить устройство' }),
  revoke: d({
    en: 'Revoke linked devices',
    sv: 'Koppla från länkade enheter',
    ru: 'Отозвать доступ устройств',
  }),
  revoked: d({
    en: 'Linked devices and pending codes revoked.',
    sv: 'Länkade enheter och aktiva koder har kopplats från.',
    ru: 'Доступ устройств и коды отозваны.',
  }),
  freshCode: d({
    en: 'Use a fresh code from the original device.',
    sv: 'Använd en ny kod från ursprungsenheten.',
    ru: 'Создайте новый код на исходном устройстве.',
  }),
};
