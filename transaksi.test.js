import http from "k6/http";
import { check, sleep } from "k6";

// Load test configuration.
// This runs 50 concurrent virtual users for 1 minute.
export const options = {
  vus: 50,
  duration: "1m",
};

// Change these values before running the test.
const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const TOKEN = __ENV.TOKEN || "PASTE_BEARER_TOKEN_HERE";
const BARANG_ID = __ENV.BARANG_ID || "PASTE_BARANG_ID_HERE";

export default function () {
  // Alternate between incoming and outgoing stock movements.
  // Keep jumlah small so the test can run longer without instantly exhausting stock.
  const tipeTransaksi = __ITER % 2 === 0 ? "masuk" : "keluar";

  // Request body must match the Next.js API validation contract.
  const payload = JSON.stringify({
    idBarang: BARANG_ID,
    tipeTransaksi,
    jumlah: 1,
  });

  // Authorization header uses a placeholder token.
  // Replace TOKEN with a valid JWT from /api/auth/login before running.
  const params = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TOKEN}`,
    },
  };

  const res = http.post(`${BASE_URL}/api/transaksi`, payload, params);

  // API currently returns 201 for successful transaction creation.
  // 200 is also accepted here in case the endpoint response code is adjusted later.
  check(res, {
    "transaction created": (r) => r.status === 200 || r.status === 201,
  });

  // Small pause so traffic stays realistic and readable.
  sleep(1);
}
