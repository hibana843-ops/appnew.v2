# Barnsley Window - PRD

## Дата последнего обновления: 2026-03-17

## Описание проекта
Интернет-магазин премиальных окон и дверей "Barnsley Window" с админ-панелью, мультиязычностью и корзиной покупок.

## Техстек
- **Frontend:** React 19, Tailwind CSS, Radix UI, React Router
- **Backend:** FastAPI, Motor (MongoDB async), JWT auth, bcrypt
- **Database:** MongoDB
- **Особенности:** Мультиязычность (7 языков), мультивалютность, GPT-перевод

## Пользовательские роли
1. **Гость** - просмотр каталога, добавление в корзину
2. **Зарегистрированный пользователь** - оформление заказов, история заказов, профиль
3. **Администратор** - полное управление магазином

## Реализованный функционал

### Frontend ✅
- [x] Главная страница с hero-секцией
- [x] Каталог окон и дверей с фильтрами
- [x] **Страница продукта (ProductDetail)** - NEW
- [x] Корзина покупок (CartContext)
- [x] **Страница оформления заказа (Checkout)** - NEW
- [x] **Страница профиля (Account)** - NEW
- [x] Авторизация/регистрация
- [x] Переключение языков (LanguageContext)
- [x] Переключение валют (CurrencyContext)
- [x] Header и Footer
- [x] Страницы About, Contact

### Backend API ✅
- [x] Auth: /api/auth/register, /api/auth/login, /api/auth/me
- [x] Products: /api/products, /api/products/{id}
- [x] Languages: /api/languages
- [x] Exchange rates: /api/exchange-rates
- [x] **Translation: /api/translate (исправлен timeout)** - FIXED
- [x] Admin CRUD для products, categories, orders, users
- [x] Promo codes, banners, reviews management
- [x] Analytics endpoints
- [x] Settings management

## Backlog - Не реализовано

### P0 (Критично)
- [ ] Интеграция платежей (Stripe/PayPal) - демо-заказы работают
- [ ] Сохранение корзины в localStorage/DB

### P1 (Важно)
- [ ] История заказов пользователя (API есть, UI частично)
- [ ] Поиск продуктов в header
- [ ] Конфигуратор окон/дверей
- [ ] Email уведомления о заказах

### P2 (Желательно)
- [ ] Wishlist (избранное)
- [ ] Сравнение продуктов
- [ ] Отзывы пользователей на страницах продуктов

## Credentials
- Admin: admin@barnsleywindow.co.uk / admin123
- Test user: james@example.com / password123

## Тестирование
- Backend: 100% (19/19 тестов)
- Frontend: 95%
- Integration: 100%

## История изменений
- 2026-03-17: Добавлены страницы ProductDetail, Checkout, Account. Исправлен API перевода.

## История изменений (продолжение)
- 2026-03-17: Исправлена система перевода. Добавлен файл статических переводов translations.js с 150+ переводами для 6 языков. Обновлён Catalog.js для перевода фильтров, названий продуктов и бейджей.

## История изменений (продолжение)
- 2026-03-17: Добавлены статические переводы 300+ для 6 языков. Обновлён логотип на прозрачный PNG. Добавлены иконки в навигацию и страницу Login.
