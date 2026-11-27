# Avalanche dApp — Wallet Connect

dApp sederhana untuk menghubungkan wallet ke jaringan Avalanche Fuji Testnet dan menampilkan alamat wallet, jaringan, serta saldo AVAX.

## Fitur

- Connect Wallet via `window.ethereum` (`eth_requestAccounts`)
- Menampilkan wallet address, network, dan balance AVAX
- Switch ke Avalanche Fuji Testnet (`wallet_switchEthereumChain`, chainId `0xa869`), dengan fallback `wallet_addEthereumChain` jika chain belum ada di wallet
- Disconnect: mereset UI ke status Not Connected
- Listener `accountsChanged` dan `chainChanged` untuk me-refresh status/balance secara otomatis
- Format saldo presisi dengan `BigInt` (4 desimal, tanpa kehilangan presisi)
- Pesan error yang jelas di UI, termasuk saat permintaan ditolak pengguna (error code `4001`)

## Prasyarat

- Browser modern (Chrome / Firefox / Edge)
- Core Wallet (atau wallet EVM lain) terinstal sebagai ekstensi browser
- Jaringan Avalanche Fuji Testnet (chainId `0xa869` / `43113`)
  - RPC: `https://api.avax-test.network/ext/bc/C/rpc`
  - Explorer: `https://testnet.snowtrace.io`
  - Token: AVAX (faucet Fuji untuk test AVAX)

## Cara Run

Proyek ini statis (HTML + CSS + JS), tidak perlu build atau dependensi.

### Opsi 1 — Buka langsung

Buka file `index.html` di browser.

### Opsi 2 — Serve statis (disarankan)

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## Cara Pakai

1. Klik **Connect Wallet** dan setujui koneksi di wallet.
2. Jika belum di Fuji, klik **Switch to Fuji**.
3. Saldo AVAX akan tampil setelah wallet terhubung.
4. Klik **Disconnect** untuk memutus tampilan koneksi di UI.

## Struktur

```text
index.html   # UI: status, alamat, jaringan, saldo, tombol Connect / Switch / Disconnect
script.js    # Logika wallet: connect, switch chain, format saldo, listener, disconnect
style.css    # Gaya dark gradient
```

## Catatan

- Disconnect di sini mereset state di UI dApp; wallet itu sendiri tetap terhubung di level ekstensi browser sampai pengguna memutusnya dari wallet.
- Jangan pernah membagikan seed phrase / private key kepada siapapun.
