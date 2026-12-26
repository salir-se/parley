// The privacy page. Every sentence describes what the code does today: when you change what
// Parley stores or sends, change this text and the date in the same commit.
import type { Localized } from './content';

export const PRIVACY_UPDATED = '2026-12-26';
export const PRIVACY_CONTACT = 'legal@salir.se';

export interface PrivacySection {
  heading: Localized;
  /** One paragraph each. */
  text?: Localized<readonly string[]>;
  points?: Localized<readonly string[]>;
}

export const privacyText = {
  title: ['Privacy in Parley', 'Integritet i Parley', 'Конфиденциальность в Parley'],
  description: [
    'What Parley saves when you play, where it goes and how to get it deleted. No account, no ads.',
    'Vad Parley sparar när du spelar, vart det tar vägen och hur du får det raderat. Inget konto, ingen reklam.',
    'Что Parley сохраняет во время игры, куда это попадает и как это удалить. Без регистрации и рекламы.',
  ],
  summary: [
    'You can play without an account, and we never ask for your name or email. There are no ads. We save your games, so you can watch them again. We also count how the game is played, without knowing who you are.',
    'Du kan spela utan konto, och vi frågar aldrig efter ditt namn eller din e-post. Det finns ingen reklam. Vi sparar dina matcher, så att du kan se dem igen. Vi räknar också hur spelet används, utan att veta vem du är.',
    'Играть можно без регистрации, а имя и почту мы не спрашиваем. Рекламы здесь нет. Ваши игры мы сохраняем, чтобы вы могли их пересмотреть. Ещё мы считаем, как люди играют, но не знаем, кто вы.',
  ],
  updated: ['Last updated', 'Senast uppdaterad', 'Обновлено'],
  yourId: ['Your Parley ID', 'Ditt Parley-ID', 'Ваш Parley ID'],
  noId: [
    'You haven’t played in this browser yet, so there is no ID.',
    'Du har inte spelat i den här webbläsaren än, så det finns inget ID.',
    'В этом браузере вы ещё не играли, поэтому ID нет.',
  ],
  dontCount: [
    'Don’t count me in this browser',
    'Räkna inte med mig i den här webbläsaren',
    'Не считать меня в этом браузере',
  ],
  idWarning: [
    'It works like a key to your saved games. Send it only to the address above.',
    'Det fungerar som en nyckel till dina sparade matcher. Skicka det bara till adressen ovan.',
    'Это ключ к вашим сохранённым играм. Отправляйте его только на адрес выше.',
  ],
} as const satisfies Record<string, Localized>;

export const privacySections: readonly PrivacySection[] = [
  {
    heading: [
      'What we save on our server',
      'Det här sparar vi på vår server',
      'Что мы храним на сервере',
    ],
    points: [
      [
        'Your games: the story, cards, prices and result. They are saved after every turn, also when you play against the computer.',
        'A random ID that your browser makes up. It links you to your games. We don’t know who is behind it.',
        'If you share a score: the nickname you type, your score and, only if you tick the box, a replay others can watch.',
        'Online duels: the game and its room code.',
      ],
      [
        'Dina matcher: berättelsen, korten, priserna och resultatet. De sparas efter varje drag, även när du spelar mot datorn.',
        'Ett slumpat ID som din webbläsare hittar på. Det kopplar ihop dig med dina matcher. Vi vet inte vem som finns bakom det.',
        'Om du delar ett resultat: smeknamnet du skriver, dina poäng och, bara om du kryssar i rutan, en repris som andra kan se.',
        'Onlinedueller: matchen och rummets kod.',
      ],
      [
        'Ваши игры: историю, карты, цены и результат. Они сохраняются после каждого хода, даже в игре с компьютером.',
        'Случайный ID, который придумывает ваш браузер. Он связывает вас с вашими играми. Кто за ним стоит, мы не знаем.',
        'Если вы публикуете результат: ник, который вы ввели, ваши очки и, только если вы поставите галочку, повтор, который смогут смотреть другие.',
        'Игры с другом по сети: саму партию и код комнаты.',
      ],
    ],
  },
  {
    heading: ['What we count', 'Det här räknar vi', 'Что мы считаем'],
    text: [
      [
        'We want to know which stories are fun and where people get stuck. So we count which pages and parts of the game people open, which links they follow, how long they stay and how far down they read. In a match we count the turns and how it ends. We also see the kind of device and browser, and which site you came from.',
        'We can’t tell who you are. This uses no cookies and saves nothing in your browser. We don’t record your screen or anything you type. Your name, nickname, Parley ID, room codes and keys are never sent. If your browser asks sites not to track you, we don’t count you at all.',
      ],
      [
        'Vi vill veta vilka berättelser som är roliga och var folk kör fast. Därför räknar vi vilka sidor och delar av spelet som öppnas, vilka länkar folk följer, hur länge de stannar och hur långt ner de läser. I en match räknar vi dragen och hur den slutar. Vi ser också vilken typ av enhet och webbläsare du har, och vilken sida du kom från.',
        'Vi kan inte se vem du är. Räkningen använder inga kakor och sparar ingenting i din webbläsare. Vi spelar inte in din skärm eller det du skriver. Ditt namn, smeknamn, Parley-ID, rumskoder och nycklar skickas aldrig. Om din webbläsare ber webbplatser att inte spåra dig räknar vi dig inte alls.',
      ],
      [
        'Мы хотим знать, какие истории нравятся и где люди застревают. Поэтому считаем, какие страницы и разделы игры открывают, по каким ссылкам переходят, сколько времени проводят и докуда дочитывают. В партии считаем ходы и то, чем она закончилась. Также мы видим тип устройства и браузера и сайт, с которого вы пришли.',
        'Кто вы, мы не видим. Для подсчёта не нужны cookie, и в вашем браузере ничего не сохраняется. Мы не записываем ни экран, ни то, что вы печатаете. Имя, ник, Parley ID, коды комнат и ключи никогда не отправляются. Если ваш браузер просит сайты не следить за вами, мы вас вообще не считаем.',
      ],
    ],
  },
  {
    heading: ['How long we keep it', 'Så länge sparar vi det', 'Как долго мы это храним'],
    points: [
      [
        'An online room closes after 24 hours.',
        'A code for linking another device works for 10 minutes.',
        'Saved games and shared scores stay until you ask us to delete them. You can remove a shared score or replay yourself in the leaderboard.',
      ],
      [
        'Ett onlinerum stängs efter 24 timmar.',
        'En kod för att länka en annan enhet gäller i 10 minuter.',
        'Sparade matcher och delade resultat finns kvar tills du ber oss radera dem. Ett delat resultat eller en repris kan du själv ta bort i topplistan.',
      ],
      [
        'Комната для игры по сети закрывается через 24 часа.',
        'Код для подключения другого устройства действует 10 минут.',
        'Сохранённые игры и опубликованные результаты хранятся, пока вы не попросите их удалить. Свой результат или повтор можно убрать самостоятельно в рейтинге.',
      ],
    ],
  },
  {
    heading: [
      'What stays in your browser',
      'Det här stannar i din webbläsare',
      'Что остаётся в вашем браузере',
    ],
    text: [
      [
        'Your ID, language, nickname, progress and copies of your games are kept in your browser’s storage. Clearing the site’s data removes them there. It also removes the key to your games on our server, so note your ID first if you want us to delete those.',
        'We set one cookie, and only while two AI models play for you. It protects your AI key and disappears after an hour at most.',
      ],
      [
        'Ditt ID, språk, smeknamn, dina framsteg och kopior av dina matcher ligger i webbläsarens lagring. Rensar du webbplatsens data försvinner de där. Då försvinner också nyckeln till matcherna på vår server, så skriv upp ditt ID först om du vill att vi raderar dem.',
        'Vi använder en enda kaka, och bara medan två AI-modeller spelar åt dig. Den skyddar din AI-nyckel och försvinner efter högst en timme.',
      ],
      [
        'Ваш ID, язык, ник, прогресс и копии игр хранятся в памяти браузера. Если очистить данные сайта, они оттуда исчезнут. Вместе с ними пропадёт и ключ к играм на нашем сервере, поэтому сначала запишите свой ID, если хотите, чтобы мы их удалили.',
        'Мы используем одну cookie, и только пока за вас играют две модели ИИ. Она защищает ваш ключ ИИ и исчезает не позже чем через час.',
      ],
    ],
  },
  {
    heading: ['Who else is involved', 'Vilka andra är inblandade', 'Кто ещё участвует'],
    points: [
      [
        'Cloudflare runs our server and database. It handles your IP address to deliver the page and stop abuse, and keeps technical logs for a few days.',
        'PostHog does the counting for us and keeps the numbers in the EU. It needs your IP address for a moment to receive them, and doesn’t keep it.',
        'OpenAI or OpenRouter, only if you choose to let AI models play. They get the state of the game, never your nickname or ID. Your key passes through our server, and we don’t store it.',
        'YouTube, only if you press play on one of our films. Google then gets your IP address, sees which page you’re on and may save things in your browser.',
        'Links in the footer lead to GitHub and Buy Me a Coffee. They have their own privacy rules.',
      ],
      [
        'Cloudflare driver vår server och databas. De hanterar din IP-adress för att visa sidan och stoppa missbruk, och sparar tekniska loggar i några dagar.',
        'PostHog sköter räkningen åt oss och sparar siffrorna inom EU. De behöver din IP-adress ett ögonblick för att ta emot dem, men sparar den inte.',
        'OpenAI eller OpenRouter, bara om du väljer att låta AI-modeller spela. De får veta läget i spelet, aldrig ditt smeknamn eller ID. Din nyckel passerar vår server, men vi sparar den inte.',
        'YouTube, bara om du startar någon av våra filmer. Då får Google din IP-adress, ser vilken sida du är på och kan spara saker i din webbläsare.',
        'Länkarna längst ner på sidan går till GitHub och Buy Me a Coffee. De har egna regler för integritet.',
      ],
      [
        'Cloudflare обслуживает наш сервер и базу данных. Он обрабатывает ваш IP-адрес, чтобы показать страницу и остановить злоупотребления, и хранит технические журналы несколько дней.',
        'PostHog ведёт подсчёт для нас и хранит цифры в ЕС. IP-адрес нужен ему на мгновение, чтобы принять данные, и не сохраняется.',
        'OpenAI или OpenRouter, только если вы сами выберете игру моделей ИИ. Они видят положение в игре, но не ваш ник и не ID. Ваш ключ проходит через наш сервер, но мы его не храним.',
        'YouTube, только если вы включите один из наших фильмов. Тогда Google получит ваш IP-адрес, увидит, на какой вы странице, и сможет сохранить данные в вашем браузере.',
        'Ссылки внизу страницы ведут на GitHub и Buy Me a Coffee. У них свои правила конфиденциальности.',
      ],
    ],
  },
  {
    heading: ['Why we may do this', 'Därför får vi göra det här', 'На каком основании'],
    text: [
      [
        'We save games to give you what you came for: replays, online duels and a leaderboard. We handle IP addresses because we have a legitimate interest in keeping the site safe, and we count how the game is played because we have a legitimate interest in making it better. We share a score only when you ask for it. We don’t sell anything about you. Some of the companies above may handle data outside the EU.',
      ],
      [
        'Vi sparar matcher för att ge dig det du kom för: repriser, onlinedueller och en topplista. Vi hanterar IP-adresser eftersom vi har ett berättigat intresse av att hålla sidan säker, och räknar hur spelet används eftersom vi har ett berättigat intresse av att göra det bättre. Ett resultat delar vi bara när du ber om det. Vi säljer ingenting om dig. Några av företagen ovan kan hantera uppgifter utanför EU.',
      ],
      [
        'Игры мы сохраняем, чтобы дать вам то, за чем вы пришли: повторы, игру по сети и рейтинг. IP-адреса обрабатываем, потому что у нас есть законный интерес защищать сайт, а считаем, как люди играют, потому что у нас есть законный интерес делать игру лучше. Результат публикуем, только когда вы сами об этом просите. Мы ничего о вас не продаём. Некоторые из этих компаний могут обрабатывать данные за пределами ЕС.',
      ],
    ],
  },
  {
    heading: ['Your rights', 'Dina rättigheter', 'Ваши права'],
    text: [
      [
        `Write to ${PRIVACY_CONTACT} to see, correct or delete what we have, or to object to how we use it. Include your Parley ID from below, because it’s the only way we can find your games. If you’re not happy with our answer, you can complain to your data protection authority. In Sweden that’s IMY, imy.se.`,
      ],
      [
        `Skriv till ${PRIVACY_CONTACT} om du vill se, rätta eller radera det vi har, eller invända mot hur vi använder det. Skicka med ditt Parley-ID härifrån, för utan det hittar vi inte dina matcher. Är du inte nöjd med svaret kan du klaga hos dataskyddsmyndigheten. I Sverige är det IMY, imy.se.`,
      ],
      [
        `Напишите на ${PRIVACY_CONTACT}, если хотите посмотреть, исправить или удалить то, что у нас есть, или возразить против обработки. Приложите свой Parley ID, указанный ниже: только по нему мы найдём ваши игры. Если ответ вас не устроит, можно пожаловаться в орган по защите данных. В Швеции это IMY, imy.se.`,
      ],
    ],
  },
];

export const privacyController: Pick<PrivacySection, 'heading'> & { text: Localized } = {
  heading: ['Who runs Parley', 'Vem som driver Parley', 'Кто отвечает за Parley'],
  text: [
    `ArtfulBits IT AB, org. no. 559197-2392, Nykarlebygatan 92, 164 78 Kista, Sweden. The company behind Salir is responsible for your data in Parley. Contact: ${PRIVACY_CONTACT}`,
    `ArtfulBits IT AB, org.nr 559197-2392, Nykarlebygatan 92, 164 78 Kista. Företaget bakom Salir ansvarar för dina uppgifter i Parley. Kontakt: ${PRIVACY_CONTACT}`,
    `ArtfulBits IT AB, рег. № 559197-2392, Nykarlebygatan 92, 164 78 Kista, Швеция. За ваши данные в Parley отвечает компания, которая создала Salir. Связаться: ${PRIVACY_CONTACT}`,
  ],
};
