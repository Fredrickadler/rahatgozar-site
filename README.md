# راحت‌گذر – سایت + پنل مدیریت

- سایت: `index.html` محتوای خود را از `content.json` می‌خواند.
- پنل مدیریت: `/admin/` — با توکن Fine-grained گیت‌هاب (Contents: Read and write، فقط همین مخزن) وارد شوید.

## پلن‌ها (خودکار)
- `plans.json` هر ۵ دقیقه با GitHub Actions (`.github/workflows/plans.yml`) از API پنل فروشنده Connectix (`GET /externel/v1/plans`) ساخته می‌شود.
- فقط پلن‌هایی که `is_displayed_in_robot = true` و `is_archived = false` دارند نمایش داده می‌شوند. قیمت مشتری = `sell_price` اگر بیشتر از صفر باشد، وگرنه `price`.
- لازم است: در Settings → Secrets and variables → Actions یک secret به نام `CONNECTIX_TOKEN` بسازید.
- اگر `plans.json` در دسترس نباشد، سایت پلن‌های `content.json` را نشان می‌دهد.
