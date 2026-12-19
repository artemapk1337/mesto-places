# Mesto

Карточки, профиль, аватар и лайки синхронизируются с учебным API. Открыть [сайт](https://artemapk1337.github.io/mesto-places/).

Скопируйте .env.example в .env.local и укажите в VITE_MESTO_TOKEN свой учебный токен для группы apf-cohort-203. Используйте только учебный токен, поскольку Vite включает его в доступный браузеру код.

- npm ci устанавливает зависимости.
- npm run dev запускает проект.
- npm run build создаёт dist. Для проверки используйте npm run preview.
- Для автоматической публикации задайте секрет репозитория VITE_MESTO_TOKEN и выберите GitHub Actions в Settings → Pages. Запустите Build and publish Mesto.
- Альтернативный вариант публикации через ветку gh-pages доступен по команде npm run deploy с настроенным .env.local и доступом к репозиторию.
