# ReactHomework

Навчальний застосунок на React, TypeScript і Vite. Вихідний код організований за
принципами FSD Lite:

- `src/app` — запуск застосунку, провайдери, layout і глобальні стилі;
- `src/pages` — екрани та композиція сценаріїв;
- `src/features` — дії користувача й інтерактивні сценарії;
- `src/entities` — бізнес-сутності, типи, API та UI;
- `src/shared` — спільні UI-компоненти, API-клієнт і ресурси.

Імпорт `@/*` веде до `src/*`.

## Команди

- `npm run dev` — локальний сервер розробки;
- `npm run build` — перевірка TypeScript і production-збірка;
- `npm run lint` — перевірка Oxlint.
