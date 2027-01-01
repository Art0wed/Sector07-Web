export type Lang = 'ru' | 'en'
export const text = {
  ru: {
    nav: ['Главная', 'Об игре', 'Карты', 'Новости'],
    tagline: 'Командный шутер от первого лица',
    download: 'Скачать игру',
    install: 'Установка',
    launcher: 'Скачать лаунчер',
    launcherLabel: 'Лаунчер',
    importZip:
      'ZIP содержит базовую версию. Чтобы получить обновления, в настройках лаунчера выбери «Из ZIP» и укажи архив.',
    watch: 'Геймплей',
    close: 'Закрыть',
    language: 'Язык',
    menu: 'Меню',
    top: 'Наверх',
    more: 'Все новости',
    less: 'Свернуть',
    next: 'Следующая карта',
    previous: 'Предыдущая карта',
    pending:
      'Публичная сборка пока не опубликована. Когда появится релиз, здесь будут ссылки на скачивание.',
    local: 'Локальная сборка для проверки на этом компьютере.',
    zip: 'Скачать ZIP',
    archive: 'Архив игры',
    direct: 'Скачать архив',
    setup: 'Как установить',
    version: 'Версия',
    unpack:
      'Распакуй весь архив в отдельную папку. Запусти Sector07.exe и оставь папку Sector07_Data рядом с ним.',
    launch:
      'Запусти лаунчер и нажми «Установить». Для коопа дождитесь обновления игры на обоих ПК. Новогодний фон можно настроить в разделе «Моя ёлка».',
    copied: 'Скопировано',
    copy: 'Скопировать SHA-256',
    checksum: 'Контрольная сумма SHA-256',
    video: 'Смена оружия, перезарядка и подбор M416 на Таможне',
    fallback: 'Открыть MP4',
    gameplay: 'Геймплей',
    error: 'Не удалось загрузить новости.',
    retry: 'Повторить',
    empty: 'Публикаций пока нет.',
    notFound: 'Новость не найдена',
    loading: 'Загрузка…',
    story:
      'Собери команду или сыграй против ботов. Сражайся за «Шторм» или «Бастион» и подбери раскраску для каждой модели оружия.',
    modes: [
      [
        'Командный бой',
        'Выбери комплект при появлении и возвращайся в бой после гибели. Побеждает команда, которая первой достигнет лимита очков или поведёт в счёте к концу матча.',
      ],
      [
        'Закладка бомбы',
        'Одна команда устанавливает заряд на точке A или B, вторая защищает обе точки. В начале каждого раунда потрать кредиты на снаряжение. Возрождение доступно в следующем раунде.',
      ],
    ],
    maps: [
      [
        'Таможня',
        'КПП, кирпичные склады и дворы. Обойди пост через корпуса или встреть соперника у шлагбаума.',
      ],
      [
        'Бункер 07',
        'За тяжёлыми дверями скрываются залы и тесные коридоры. Управляй освещением и меняй маршрут через подземный комплекс.',
      ],
      [
        'Полигон',
        'Открытая местность с перепадами высот. Перемещайся между укрытиями и следи за дальними подступами.',
      ],
    ],
    team: 'Игра с друзьями',
    steps: [
      [
        'Создай комнату',
        'На одной версии игры в общей локальной сети открой «Играть» → «С друзьями» → «Локальная сеть». Нажми «Создать комнату».',
      ],
      [
        'Пригласи друзей',
        'Нажми «Скопировать код» и отправь его лично. Другу нужно вставить код в поле «Код друга», нажать «Войти», выбрать команду и нажать «Готов».',
      ],
      [
        'Начни матч',
        'Лидер выбирает карту, режим и число ботов. Для дуэли выберите разные команды и 0 ботов. Для совместной игры выберите одну сторону и добавьте ботов.',
      ],
    ],
    faq: 'Частые вопросы',
    questions: [
      [
        'Можно играть одному?',
        'Да. Открой «Играть» → «С ботами», выбери режим и карту, задай число ботов и запусти матч.',
      ],
      [
        'Сколько друзей можно пригласить?',
        'Комната вмещает от 2 до 5 игроков вместе с лидером. Передавай локальный код только знакомым, он содержит сетевой адрес компьютера.',
      ],
      [
        'Можно играть через интернет?',
        'В сборке есть вкладка Unity Relay. Доступ через интернет пока не подтверждён. Сетевые тесты проходили между двумя копиями игры на одном ПК.',
      ],
      [
        'Почему не получается войти в комнату?',
        'Сверьте версии игры и тип сети. Если у лидера несколько адресов, выберите адрес общей сети и скопируйте код заново. Адрес 127.0.0.1 работает только на том же компьютере.',
      ],
      [
        'Как сменить скин или передать оружие?',
        'Выбери модель в инвентаре, затем раскраску и «Применить скин». В бою нажми G, чтобы выбросить оружие. Посмотри на него и нажми E, чтобы подобрать.',
      ],
      [
        'Как установить обновление из ZIP?',
        'Закрой игру. Скачай новую сборку и распакуй в отдельную папку. Перед матчем проверь, что у всех участников одна версия.',
      ],
    ],
  },
  en: {
    nav: ['Home', 'About', 'Maps', 'News'],
    tagline: 'Team-based first-person shooter',
    download: 'Download game',
    install: 'Installation',
    launcher: 'Get launcher',
    launcherLabel: 'Launcher',
    importZip:
      'The ZIP contains the base game. For updates, open launcher settings, choose Из ZIP (From ZIP) and select the archive.',
    watch: 'Gameplay',
    close: 'Close',
    language: 'Language',
    menu: 'Menu',
    top: 'Back to top',
    more: 'All news',
    less: 'Show less',
    next: 'Next map',
    previous: 'Previous map',
    pending:
      'The public build is not out yet. Download links will appear here when the game is released.',
    local: 'Local preview build for this computer.',
    zip: 'Download ZIP',
    archive: 'Game archive',
    direct: 'Download archive',
    setup: 'How to install',
    version: 'Version',
    unpack:
      'Extract the entire archive to a separate folder. Run Sector07.exe and keep Sector07_Data next to it.',
    launch:
      'Run the launcher and click Установить (Install). For co-op, update the game on both PCs. Open Моя ёлка (My tree) to decorate your winter background.',
    copied: 'Copied',
    copy: 'Copy SHA-256',
    checksum: 'SHA-256 checksum',
    video: 'Switching, reloading and picking up the M416 on Customs',
    fallback: 'Open MP4',
    gameplay: 'Gameplay',
    error: 'The news feed is unavailable.',
    retry: 'Try again',
    empty: 'No articles yet.',
    notFound: 'Article not found',
    loading: 'Loading…',
    story:
      'Bring your team or face bots. Join Storm or Bastion and choose an individual finish for each weapon.',
    modes: [
      [
        'Team Deathmatch',
        'Choose a loadout at spawn and respawn after each death. Reach the score limit first or take the lead before time runs out.',
      ],
      [
        'Demolition',
        'One team plants at A or B. The other defends both sites. Spend credits on gear at the start of each round. Respawns are only available next round.',
      ],
    ],
    maps: [
      [
        'Customs',
        'A checkpoint, brick warehouses and yards. Flank through the buildings or meet your rivals at the gate.',
      ],
      [
        'Bunker 07',
        'Heavy doors open to industrial halls and narrow corridors. Use the lights and doors to navigate the underground complex.',
      ],
      [
        'Training grounds',
        'Open terrain and elevation changes. Move between cover and watch the distant approaches.',
      ],
    ],
    team: 'Play with friends',
    steps: [
      [
        'Create a room',
        'Use the same game version on one local network. Open Play → With friends → Local network and select Create room.',
      ],
      [
        'Invite friends',
        'Copy the code and share it privately. Your friends enter the code, join the room, pick a team and confirm they are ready.',
      ],
      [
        'Start a match',
        'The host chooses the map, mode and bot count. Pick opposite teams and zero bots for a duel or pick the same side and add bots for co-op.',
      ],
    ],
    faq: 'FAQ',
    questions: [
      [
        'Can I play solo?',
        'Yes. Select Play → With bots, choose a mode and map, set a bot count and start.',
      ],
      [
        'How many friends can join?',
        'Each room holds 2–5 players including the host. Share LAN codes privately as they include a network address.',
      ],
      [
        'Can I play over the internet?',
        'The build includes a Unity Relay option. Internet access has not been verified. Tests used two game instances on a single PC.',
      ],
      [
        'Why can’t I join?',
        'Match your versions and network types. If several addresses are available, choose the shared LAN address and copy the new code. 127.0.0.1 works only on the same computer.',
      ],
      [
        'How do I use skins or share gear?',
        'Select a model and a finish in Inventory, then apply the skin. Press G to drop a weapon. Look at it and press E to pick it up.',
      ],
      [
        'How do I update from a ZIP?',
        'Close the game. Download the new build and extract it to a new folder. Use the same version as your friends.',
      ],
    ],
  },
}
export type Labels = typeof text.ru
