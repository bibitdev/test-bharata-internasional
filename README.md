# Stock Dashboard App

A simple stock management dashboard built with Next.js, Prisma, PostgreSQL, and Socket.io.

## Features

- Login (Admin & Operator)
- CRUD Barang
- CRUD User (Admin only)
- Transaksi masuk & keluar
- Realtime stock update (Socket.io)
- Low stock indicator (< 10)
- Concurrency-safe stock update (Prisma transaction)

## Tech Stack

- Next.js (App Router)
- TypeScript
- Prisma ORM
- PostgreSQL
- Socket.io
- Tailwind CSS

## Setup

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
