// Avalanche dApp — Wallet Connect (Fuji Testnet)
// Menggunakan window.ethereum (Core Wallet / wallet EVM lain).

const FUJI_CHAIN_ID_HEX = "0xa869";
const FUJI_CHAIN_ID_DEC = 43113;

const statusEl = document.getElementById("status");
const walletAddressEl = document.getElementById("walletAddress");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");
const connectBtn = document.getElementById("connectBtn");
const switchBtn = document.getElementById("switchBtn");
const disconnectBtn = document.getElementById("disconnectBtn");

let currentAccount = null;

function setStatus(message) {
  statusEl.textContent = message;
}

function getNetworkName(chainIdHex) {
  if (chainIdHex === FUJI_CHAIN_ID_HEX) return "Avalanche Fuji Testnet";
  if (chainIdHex === "0xa86a") return "Avalanche C-Chain";
  return "Chain " + chainIdHex;
}

/**
 * Format saldo AVAX dari wei (hex string) tanpa kehilangan presisi.
 * Menggunakan BigInt: pisahkan bagian integer dan fraksi (4 desimal).
 * Contoh: "0x..." wei -> "1.2345"
 */
function formatAvaxBalance(balanceWei) {
  const wei = BigInt(balanceWei);
  const divisor = 10n ** 18n;
  const integerPart = wei / divisor;
  const remainder = wei % divisor;
  // 4 desimal: (remainder * 10000) / 1e18
  const fraction = (remainder * 10000n) / divisor;
  const fractionStr = fraction.toString().padStart(4, "0");
  return integerPart.toString() + "." + fractionStr;
}

async function refreshBalance() {
  if (!currentAccount || !window.ethereum) return;
  const balanceWei = await window.ethereum.request({
    method: "eth_getBalance",
    params: [currentAccount, "latest"],
  });
  balanceEl.textContent = formatAvaxBalance(balanceWei);
}

async function refreshNetwork() {
  if (!window.ethereum) return;
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  networkEl.textContent = getNetworkName(chainId);
  return chainId;
}

async function refreshAccountState() {
  if (!currentAccount) return;
  walletAddressEl.textContent = currentAccount;
  await refreshNetwork();
  await refreshBalance();
  setStatus("Connected");
  connectBtn.disabled = true;
  disconnectBtn.disabled = false;
}

async function connectWallet() {
  if (!window.ethereum) {
    setStatus("Wallet tidak ditemukan. Silakan instal Core Wallet.");
    return;
  }
  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    if (!accounts || accounts.length === 0) {
      setStatus("Tidak ada akun yang dipilih.");
      return;
    }
    currentAccount = accounts[0];
    await refreshAccountState();
  } catch (error) {
    if (error && error.code === 4001) {
      setStatus("Permintaan ditolak oleh pengguna.");
    } else {
      setStatus("Gagal menghubungkan wallet. Silakan coba lagi.");
    }
  }
}

async function switchToFuji() {
  if (!window.ethereum) {
    setStatus("Wallet tidak ditemukan. Silakan instal Core Wallet.");
    return;
  }
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: FUJI_CHAIN_ID_HEX }],
    });
    await refreshNetwork();
    if (currentAccount) {
      await refreshBalance();
      setStatus("Connected — Avalanche Fuji Testnet");
    } else {
      setStatus("Berhasil beralih ke Avalanche Fuji Testnet. Silakan hubungkan wallet.");
    }
  } catch (error) {
    // 4902: chain belum ditambahkan di wallet — tambahkan Fuji.
    if (error && error.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: FUJI_CHAIN_ID_HEX,
              chainName: "Avalanche Fuji Testnet",
              rpcUrls: ["https://api.avax-test.network/ext/bc/C/rpc"],
              nativeCurrency: {
                name: "Avalanche",
                symbol: "AVAX",
                decimals: 18,
              },
              blockExplorerUrls: ["https://testnet.snowtrace.io"],
            },
          ],
        });
        await refreshNetwork();
        if (currentAccount) {
          await refreshBalance();
          setStatus("Connected — Avalanche Fuji Testnet");
        } else {
          setStatus("Avalanche Fuji Testnet ditambahkan. Silakan hubungkan wallet.");
        }
      } catch (addError) {
        if (addError && addError.code === 4001) {
          setStatus("Permintaan ditolak oleh pengguna.");
        } else {
          setStatus("Gagal menambahkan jaringan Fuji Testnet.");
        }
      }
    } else if (error && error.code === 4001) {
      setStatus("Permintaan ditolak oleh pengguna.");
    } else {
      setStatus("Gagal beralih ke Fuji Testnet. Silakan coba lagi.");
    }
  }
}

function disconnectWallet() {
  currentAccount = null;
  walletAddressEl.textContent = "-";
  networkEl.textContent = "-";
  balanceEl.textContent = "-";
  setStatus("Not Connected");
  connectBtn.disabled = false;
  disconnectBtn.disabled = true;
}

connectBtn.addEventListener("click", connectWallet);
switchBtn.addEventListener("click", switchToFuji);
disconnectBtn.addEventListener("click", disconnectWallet);

if (window.ethereum) {
  window.ethereum.on("accountsChanged", async (accounts) => {
    if (!accounts || accounts.length === 0) {
      disconnectWallet();
    } else {
      currentAccount = accounts[0];
      await refreshAccountState();
    }
  });

  window.ethereum.on("chainChanged", async () => {
    await refreshNetwork();
    if (currentAccount) {
      await refreshBalance();
    }
  });
}
