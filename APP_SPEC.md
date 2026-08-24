# NISKALA VAULT - Asset Lending App (Minimalist Studio Style)

## Design System
- Framework: Tailwind CSS
- Theme: Minimalist Black & White (Tailwind UI Studio style)
- Fonts: Sans-serif (Inter / Geist)
- Cards: bg-white border border-neutral-200 rounded-2xl p-4
- Buttons: Primary (bg-neutral-900 text-white rounded-full), Secondary (bg-neutral-100 text-neutral-800 rounded-full)

## Core Entities
1. Asset (id, name, asset_code, category, status: 'available'|'borrowed', image_url, condition)
2. Loan (id, user_id, asset_id, borrow_date, return_date, status: 'active'|'returned'|'overdue')
