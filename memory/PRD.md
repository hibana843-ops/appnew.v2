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
2. **Зарегистрированный пользователь** - оформление заказов, история заказов
3. **Администратор** - полное управление магазином

## Реализованный функционал

### Frontend ✅
- [x] Главная страница с hero-секцией
- [x] Каталог окон и дверей с фильтрами
- [x] Корзина покупок (CartContext)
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
- [x] Translation: /api/translate, /api/translate/batch
- [x] Admin CRUD для products, categories, orders, users
- [x] Promo codes, banners, reviews management
- [x] Analytics endpoints
- [x] Settings management

## Backlog - Не реализовано

### P0 (Критично для полноценной работы)
- [ ] Страница детального просмотра продукта (/product/:slug)
- [ ] Страница оформления заказа (/checkout)
- [ ] Интеграция платежей (Stripe/PayPal)

### P1 (Важно)
- [ ] Страница аккаунта пользователя
- [ ] История заказов пользователя
- [ ] Поиск продуктов в header
- [ ] Конфигуратор окон/дверей

### P2 (Желательно)
- [ ] Email уведомления о заказах
- [ ] Wishlist (избранное)
- [ ] Сравнение продуктов
- [ ] Отзывы пользователей на страницах продуктов

## Credentials
- Admin: admin@barnsleywindow.co.uk / admin123
- Test user: james@example.com / password123

## Тестирование
- Backend: 94.7% (18/19 тестов)
- Frontend: 95%
- Integration: 100%
