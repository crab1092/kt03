# КТ 3. REST API блога

Вариант с SQLite разрешён в задании. Команды для cmd из папки работы:

```cmd
npm ci
copy .env.example .env
npm run db:generate
npm run db:migrate
npm run db:seed
npm start
```

API находится на http://127.0.0.1:3000. Пользователи и посты поддерживают GET списка и записи, POST, PATCH и DELETE. Удаление автора каскадно удаляет его посты. GET /api/users/:id включает посты в обратном хронологическом порядке.

POST /api/posts принимает, например, {"title":"Первый пост","content":"Привет","authorId":1,"published":true,"tags":["node","express"]}. Prisma переиспользует теги через connectOrCreate. GET /api/posts принимает search, published, authorId, page и limit и возвращает data и meta. Поиск регистронезависим и для кириллицы.

`npm test` запускает проверку на отдельной временной SQLite БД.
